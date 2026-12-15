import {
  isKitError,
  serializeKitError,
  type ISerializedKitError,
} from "http-error-kit";
import { STATUS_TO_GRAPHQL_CODE } from "../constants";
import type {
  IKitGraphQLErrorOptions,
  IKitGraphQLErrorResult,
} from "../interfaces";

/** How many wrapping errors are unwrapped, so a cyclic chain can't loop. */
const MAX_UNWRAP_DEPTH = 10;

/**
 * Maps an HTTP status code to a standard GraphQL error extension code.
 *
 * @param {number} statusCode - HTTP status code (e.g., `404`).
 * @returns {string} The code: from `STATUS_TO_GRAPHQL_CODE`, otherwise
 *   `"BAD_USER_INPUT"` for 4xx and `"INTERNAL_SERVER_ERROR"` for the rest.
 *
 * @example
 * ```typescript
 * httpStatusToGraphQLCode(401); // "UNAUTHENTICATED"
 * ```
 */
export function httpStatusToGraphQLCode(statusCode: number): string {
  if (
    Object.prototype.hasOwnProperty.call(STATUS_TO_GRAPHQL_CODE, statusCode)
  ) {
    return STATUS_TO_GRAPHQL_CODE[statusCode];
  }
  if (statusCode >= 400 && statusCode < 500) {
    return "BAD_USER_INPUT";
  }
  return "INTERNAL_SERVER_ERROR";
}

/**
 * Checks whether a value is a `GraphQLError` from any copy of `graphql`,
 * without importing it.
 *
 * @param {unknown} value - The value to check.
 * @returns {boolean} `true` for a `GraphQLError` or a subclass.
 */
export function isGraphQLErrorLike(value: unknown): value is Error & {
  originalError?: unknown;
  extensions?: Record<string, unknown>;
} {
  return (
    value instanceof Error &&
    Object.prototype.toString.call(value) === "[object GraphQLError]"
  );
}

/**
 * Returns the error a resolver threw: unwraps `GraphQLError`s through their
 * `originalError` (graphql 16 and 17) or `cause` (Apollo Server 6).
 *
 * @param {unknown} error - The error the server passed to the formatter.
 * @returns {unknown} The innermost wrapped error, or `error` itself.
 */
export function unwrapOriginalError(error: unknown): unknown {
  let current = error;
  for (let depth = 0; depth < MAX_UNWRAP_DEPTH; depth++) {
    if (!isGraphQLErrorLike(current)) return current;
    const inner =
      current.originalError ?? (current as { cause?: unknown }).cause;
    if (inner === undefined || inner === null) return current;
    current = inner;
  }
  return current;
}

/**
 * Logs an error as the `log` option asks: with `console.error` for `true`, with
 * the given function for a function, and not at all otherwise.
 *
 * @param {unknown} error - The unwrapped error.
 * @param {IKitGraphQLErrorOptions["log"]} log - The `log` option.
 * @returns {void} Does not return a value.
 */
export function logGraphQLError(
  error: unknown,
  log: IKitGraphQLErrorOptions["log"],
): void {
  if (typeof log === "function") {
    log(error);
  } else if (log) {
    console.error(error);
  }
}

/**
 * Picks the client-facing message: a kit error's own message, otherwise the
 * one the serialized body carries (the exposed message of a 4xx, or the
 * status phrase).
 *
 * @param {unknown} error - The unwrapped error.
 * @param {ISerializedKitError} out - Its serialized form.
 * @returns {string} The message.
 */
function messageOf(error: unknown, out: ISerializedKitError): string {
  if (isKitError(error) && (error as Error).message) {
    return (error as Error).message;
  }
  const body = (out.body ?? {}) as Record<string, unknown>;
  for (const key of ["detail", "message", "title"]) {
    if (typeof body[key] === "string" && body[key]) return body[key] as string;
  }
  return "Internal Server Error";
}

/**
 * Builds the GraphQL message and extensions for an unwrapped error, or returns
 * `null` when the error should be left as the server formatted it: GraphQL's
 * own errors, and unknown errors when `maskUnknownErrors` is `false`.
 *
 * @param {unknown} error - The unwrapped error.
 * @param {IKitGraphQLErrorOptions} options - The options.
 * @returns {IKitGraphQLErrorResult | null} The result, or `null`.
 */
export function buildGraphQLErrorResult(
  error: unknown,
  { maskUnknownErrors = true, http = false }: IKitGraphQLErrorOptions,
): IKitGraphQLErrorResult | null {
  if (isGraphQLErrorLike(error)) return null;
  const out = serializeKitError(error, {
    handleUnknownErrors: maskUnknownErrors,
  });
  if (!out) return null;
  const code = httpStatusToGraphQLCode(out.status);
  const extensions: Record<string, unknown> = {
    code,
    statusCode: out.status,
  };
  if (isKitError(error)) extensions.kitError = out.body;
  if (http) {
    extensions.http =
      Object.keys(out.headers).length > 0
        ? { status: out.status, headers: out.headers }
        : { status: out.status };
  }
  return {
    message: messageOf(error, out),
    statusCode: out.status,
    code,
    extensions,
  };
}
