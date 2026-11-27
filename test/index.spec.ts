import {
  KitHttpError,
  KitGeneralError,
  KitHttpErrorConfig,
  problemDetailsFormatter,
} from "http-error-kit";
import {
  formatGraphQLError,
  toGraphQLErrorExtensions,
  httpStatusToGraphQLCode,
  STATUS_TO_GRAPHQL_CODE,
  unwrapOriginalError,
} from "../src";
import {
  logGraphQLError,
  extractGraphQLKitError,
  buildUnknownGraphQLError,
} from "../src/utils";

describe("@wthek/graphql-error-formatter", () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    KitHttpErrorConfig.configureFormatter(null as any);
  });

  it("maps HTTP status codes to GraphQL extension codes including fallbacks", () => {
    expect(httpStatusToGraphQLCode(400)).toBe("BAD_USER_INPUT");
    expect(httpStatusToGraphQLCode(401)).toBe("UNAUTHENTICATED");
    expect(httpStatusToGraphQLCode(403)).toBe("FORBIDDEN");
    expect(httpStatusToGraphQLCode(404)).toBe("NOT_FOUND");
    expect(httpStatusToGraphQLCode(418)).toBe("BAD_USER_INPUT");
    expect(httpStatusToGraphQLCode(422)).toBe("BAD_USER_INPUT");
    expect(httpStatusToGraphQLCode(503)).toBe("SERVICE_UNAVAILABLE");
    expect(httpStatusToGraphQLCode(599)).toBe("INTERNAL_SERVER_ERROR");
    expect(STATUS_TO_GRAPHQL_CODE[404]).toBe("NOT_FOUND");
    expect(typeof unwrapOriginalError).toBe("function");
    expect(typeof logGraphQLError).toBe("function");
    expect(typeof extractGraphQLKitError).toBe("function");
    expect(typeof buildUnknownGraphQLError).toBe("function");
  });

  it("formats KitHttpError wrapped in GraphQLError.originalError", () => {
    const formatted = formatGraphQLError(
      { message: "Original", path: ["user"] },
      { originalError: new KitHttpError(404, "User not found") },
    );

    expect(formatted.message).toBe("User not found");
    expect(formatted.path).toEqual(["user"]);
    expect(formatted.extensions?.code).toBe("NOT_FOUND");
    expect(formatted.extensions?.statusCode).toBe(404);
    expect(formatted.extensions?.http).toEqual({ status: 404 });
    expect((formatted.extensions?.kitError as any).message).toBe("User not found");
  });

  it("formats Problem Details title and handles missing getInputs/toJSON", () => {
    KitHttpErrorConfig.configureFormatter(problemDetailsFormatter);
    const pdExt = toGraphQLErrorExtensions(new KitHttpError(400, "Bad input"));
    expect(pdExt?.message).toBeTruthy();

    const fallbackErr = new KitGeneralError(401, "No auth");
    (fallbackErr as any).getInputs = () => undefined;
    (fallbackErr as any).toJSON = () => ({});
    const fallbackExt = toGraphQLErrorExtensions(fallbackErr);
    expect(fallbackExt?.statusCode).toBe(500);
    expect(fallbackExt?.message).toBe("No auth");

    const noToJsonErr = new KitGeneralError(401, "No toJSON");
    (noToJsonErr as any).toJSON = undefined;
    const noToJsonExt = toGraphQLErrorExtensions(noToJsonErr);
    expect(noToJsonExt?.message).toBe("No toJSON");
  });

  it("formats KitGeneralError directly", () => {
    const formatted = formatGraphQLError(
      { message: "General" },
      new KitGeneralError(401, "Unauthorized"),
    );

    expect(formatted.extensions?.code).toBe("UNAUTHENTICATED");
    expect(formatted.extensions?.statusCode).toBe(401);
  });

  it("preserves unknown errors when maskUnknownErrors is false", () => {
    const input = {
      message: "Syntax error",
      extensions: { code: "GRAPHQL_PARSE_FAILED" },
    };
    const formatted = formatGraphQLError(input, new Error("boom"));
    expect(formatted).toEqual(input);
  });

  it("masks unknown errors when maskUnknownErrors is true and invokes logger (fn & boolean)", () => {
    const logSpy = jest.fn();
    const formatted = formatGraphQLError(
      { message: "DB password leaked" },
      new Error("DB password leaked"),
      { log: logSpy, maskUnknownErrors: true },
    );

    expect(logSpy).toHaveBeenCalledTimes(1);
    expect(formatted.extensions?.code).toBe("INTERNAL_SERVER_ERROR");
    expect(formatted.extensions?.statusCode).toBe(500);
    expect(formatted.message).not.toBe("DB password leaked");

    toGraphQLErrorExtensions(new Error("Logged"), { log: true });
    expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
  });

  it("returns extensions directly from toGraphQLErrorExtensions", () => {
    const ext = toGraphQLErrorExtensions(new KitHttpError(400, "Invalid arg"));
    expect(ext?.code).toBe("BAD_USER_INPUT");
    expect(ext?.statusCode).toBe(400);

    const unauth = toGraphQLErrorExtensions(new KitHttpError(401, "No token"));
    expect(unauth?.code).toBe("UNAUTHENTICATED");
  });
});
