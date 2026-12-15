import { ApolloServer } from "@apollo/server";
import { GraphQLError } from "graphql";
import { createSchema, createYoga } from "graphql-yoga";
import {
  KitHttpErrorConfig,
  NotFoundError,
  UnauthorizedError,
} from "http-error-kit";
import {
  STATUS_TO_GRAPHQL_CODE,
  createYogaMaskError,
  formatGraphQLError,
  httpStatusToGraphQLCode,
  toGraphQLErrorExtensions,
  unwrapOriginalError,
  type IKitGraphQLErrorOptions,
} from "../src";

const typeDefs = /* GraphQL */ `
  type Query {
    ok: String
    kit: String
    hdr: String
    err: String
    forbidden: String
    gql: String
  }
`;

const statusError = (status: number, message: string, expose?: boolean) =>
  Object.assign(new Error(message), { status, expose });

const resolvers = {
  Query: {
    ok: () => "fine",
    kit: () => {
      throw new NotFoundError("User 42 not found", { userId: "42" });
    },
    hdr: () => {
      throw new UnauthorizedError("Token expired").setHeader(
        "WWW-Authenticate",
        "Bearer",
      );
    },
    err: () => {
      throw new Error("SECRET");
    },
    forbidden: () => {
      throw statusError(403, "No access", true);
    },
    gql: () => {
      throw new GraphQLError("Custom", { extensions: { code: "CUSTOM" } });
    },
  },
};

type TError = {
  message: string;
  path?: string[];
  extensions?: Record<string, any>;
};

afterEach(() => {
  KitHttpErrorConfig.resetFormatter();
  jest.restoreAllMocks();
});

describe("formatGraphQLError on Apollo Server", () => {
  const run = async (query: string, options?: IKitGraphQLErrorOptions) => {
    const server = new ApolloServer({
      typeDefs,
      resolvers,
      formatError: (formattedError, error) =>
        formatGraphQLError(formattedError, error, options),
    });
    const res = await server.executeOperation({ query });
    await server.stop();
    if (res.body.kind !== "single") throw new Error("not single");
    return {
      status: res.http.status ?? 200,
      data: res.body.singleResult.data,
      errors: (res.body.singleResult.errors ?? []) as TError[],
    };
  };

  it("gives a kit error its message, code, statusCode and body", async () => {
    const { status, data, errors } = await run("{ ok kit }");
    expect(status).toBe(200);
    expect(data).toEqual({ ok: "fine", kit: null });
    expect(errors[0].message).toBe("User 42 not found");
    expect(errors[0].path).toEqual(["kit"]);
    expect(errors[0].extensions).toMatchObject({
      code: "NOT_FOUND",
      statusCode: 404,
      kitError: {
        statusCode: 404,
        message: "User 42 not found",
        details: { userId: "42" },
      },
    });
    expect(errors[0].extensions).not.toHaveProperty("http");
  });

  it("puts the Problem Details body in kitError when that is on", async () => {
    KitHttpErrorConfig.useProblemDetails();
    const { errors } = await run("{ kit }");
    expect(errors[0].message).toBe("User 42 not found");
    expect(errors[0].extensions?.kitError).toMatchObject({
      title: "Not Found",
      status: 404,
      detail: "User 42 not found",
      userId: "42",
    });
  });

  it("never adds the http extension, even when asked", async () => {
    const { status, errors } = await run("{ hdr }", { http: true });
    expect(status).toBe(200);
    expect(errors[0].extensions?.code).toBe("UNAUTHENTICATED");
    expect(errors[0].extensions).not.toHaveProperty("http");
  });

  it("masks unknown errors by default, without the stack trace", async () => {
    const { errors } = await run("{ err }");
    expect(errors[0]).toEqual({
      message: "Internal Server Error",
      locations: [{ line: 1, column: 3 }],
      path: ["err"],
      extensions: { code: "INTERNAL_SERVER_ERROR", statusCode: 500 },
    });
    expect(JSON.stringify(errors)).not.toContain("SECRET");
  });

  it("keeps the status and exposed message of a 4xx error", async () => {
    const { errors } = await run("{ forbidden }");
    expect(errors[0].message).toBe("No access");
    expect(errors[0].extensions).toEqual({
      code: "FORBIDDEN",
      statusCode: 403,
    });
  });

  it("leaves unknown errors to Apollo with maskUnknownErrors: false", async () => {
    const { errors } = await run("{ err }", { maskUnknownErrors: false });
    expect(errors[0].message).toBe("SECRET");
  });

  it("leaves GraphQLErrors thrown in resolvers alone", async () => {
    const { errors } = await run("{ gql }");
    expect(errors[0].message).toBe("Custom");
    expect(errors[0].extensions?.code).toBe("CUSTOM");
  });

  it("leaves validation errors alone", async () => {
    const { errors } = await run("{ nope }");
    expect(errors[0].extensions?.code).toBe("GRAPHQL_VALIDATION_FAILED");
    expect(errors[0].message).toContain("nope");
  });

  it("logs the resolver's error", async () => {
    const log = jest.fn();
    await run("{ err }", { log });
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({ message: "SECRET" }),
    );
  });
});

describe("createYogaMaskError on GraphQL Yoga", () => {
  const run = async (
    query: string,
    options?: IKitGraphQLErrorOptions,
    context?: () => unknown,
  ) => {
    const yoga = createYoga({
      schema: createSchema({ typeDefs, resolvers }),
      maskedErrors: { maskError: createYogaMaskError(options) },
      context,
      logging: false,
    });
    const res = await yoga.fetch("http://localhost/graphql", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const body = (await res.json()) as { data?: unknown; errors?: TError[] };
    return { res, data: body.data, errors: body.errors ?? [] };
  };

  it("gives a kit error its message, code, statusCode, body and path", async () => {
    const { res, data, errors } = await run("{ ok kit }");
    expect(res.status).toBe(200);
    expect(data).toEqual({ ok: "fine", kit: null });
    expect(errors[0]).toMatchObject({
      message: "User 42 not found",
      path: ["kit"],
      extensions: {
        code: "NOT_FOUND",
        statusCode: 404,
        kitError: { statusCode: 404, message: "User 42 not found" },
      },
    });
  });

  it("keeps the response at 200 by default, so partial data survives", async () => {
    const { res } = await run("{ ok hdr }");
    expect(res.status).toBe(200);
    expect(res.headers.get("www-authenticate")).toBeNull();
  });

  it("sets the HTTP status and headers with the http option", async () => {
    const { res, errors } = await run("{ hdr }", { http: true });
    expect(res.status).toBe(401);
    expect(res.headers.get("www-authenticate")).toBe("Bearer");
    expect(errors[0].extensions).not.toHaveProperty("http");
  });

  it("masks unknown errors as Internal Server Error", async () => {
    const { errors } = await run("{ err }");
    expect(errors[0]).toMatchObject({
      message: "Internal Server Error",
      path: ["err"],
      extensions: { code: "INTERNAL_SERVER_ERROR", statusCode: 500 },
    });
    expect(JSON.stringify(errors)).not.toContain("SECRET");
  });

  it("leaves GraphQLErrors thrown in resolvers to Yoga", async () => {
    const { errors } = await run("{ gql }");
    expect(errors[0]).toMatchObject({
      message: "Custom",
      extensions: { code: "CUSTOM" },
    });
  });

  it("leaves syntax errors to Yoga", async () => {
    const { errors } = await run("{ ok");
    expect(errors[0].message).toContain("Syntax Error");
    expect(errors[0].extensions?.code).toBe("GRAPHQL_PARSE_FAILED");
  });

  it("answers a kit error thrown in the context factory", async () => {
    const { errors } = await run("{ ok }", undefined, () => {
      throw new UnauthorizedError("Token required");
    });
    expect(errors[0]).toMatchObject({
      message: "Token required",
      extensions: { code: "UNAUTHENTICATED", statusCode: 401 },
    });
  });

  it("hands unknown errors to Yoga unmasked with maskUnknownErrors: false", async () => {
    const { errors } = await run("{ err }", { maskUnknownErrors: false });
    expect(errors[0].message).toBe("SECRET");
  });
});

describe("toGraphQLErrorExtensions", () => {
  it("answers a kit error that isn't wrapped", () => {
    expect(toGraphQLErrorExtensions(new NotFoundError("Missing"))).toEqual({
      message: "Missing",
      statusCode: 404,
      code: "NOT_FOUND",
      extensions: {
        code: "NOT_FOUND",
        statusCode: 404,
        kitError: { statusCode: 404, message: "Missing" },
      },
    });
  });

  it("adds http without headers when the error has none", () => {
    expect(
      toGraphQLErrorExtensions(new NotFoundError("Missing"), { http: true })
        ?.extensions.http,
    ).toEqual({ status: 404 });
  });

  it("returns null for a GraphQLError", () => {
    expect(toGraphQLErrorExtensions(new GraphQLError("x"))).toBeNull();
  });

  it("masks thrown values that aren't errors", () => {
    expect(toGraphQLErrorExtensions("SECRET")?.message).toBe(
      "Internal Server Error",
    );
  });

  it("uses the Problem Details title of a masked error", () => {
    KitHttpErrorConfig.useProblemDetails();
    expect(toGraphQLErrorExtensions(new Error("SECRET"))?.message).toBe(
      "Internal Server Error",
    );
  });

  it.each([
    ["a body without a message", () => ({ error: "x" })],
    ["no body", () => null],
  ])("falls back to the status phrase for %s", (_name, format) => {
    KitHttpErrorConfig.configureFormatter(format as never);
    expect(toGraphQLErrorExtensions(new Error("SECRET"))?.message).toBe(
      "Internal Server Error",
    );
  });

  it("logs with console.error when log is true", () => {
    const spy = jest.spyOn(console, "error").mockImplementation(() => {});
    const error = new NotFoundError("Missing");
    toGraphQLErrorExtensions(error, { log: true });
    expect(spy).toHaveBeenCalledWith(error);
  });
});

describe("unwrapOriginalError", () => {
  it("follows originalError and cause through GraphQLErrors", () => {
    const kit = new NotFoundError("x");
    const inner = new GraphQLError("inner", { originalError: kit });
    const outer = Object.assign(new GraphQLError("outer"), { cause: inner });
    expect(unwrapOriginalError(outer)).toBe(kit);
  });

  it("stops on a cyclic chain", () => {
    const a = new GraphQLError("a");
    const b = new GraphQLError("b", { originalError: a });
    Object.defineProperty(a, "originalError", { value: b });
    expect(unwrapOriginalError(a)).toBeInstanceOf(GraphQLError);
  });

  it("returns other values unchanged", () => {
    expect(unwrapOriginalError("x")).toBe("x");
  });
});

describe("createYogaMaskError", () => {
  it("wraps a value that isn't an Error when it leaves it alone", () => {
    const masked = createYogaMaskError({ maskUnknownErrors: false })(
      "boom",
      "Unexpected error.",
    );
    expect(masked).toBeInstanceOf(Error);
    expect(masked.message).toBe("boom");
  });
});

describe("httpStatusToGraphQLCode", () => {
  it.each([
    [401, "UNAUTHENTICATED"],
    [418, "BAD_USER_INPUT"],
    [502, "INTERNAL_SERVER_ERROR"],
    [Number("NaN"), "INTERNAL_SERVER_ERROR"],
  ])("maps %p to %p", (status, code) => {
    expect(httpStatusToGraphQLCode(status)).toBe(code);
  });

  it("keeps the exported map", () => {
    expect(STATUS_TO_GRAPHQL_CODE[404]).toBe("NOT_FOUND");
  });
});
