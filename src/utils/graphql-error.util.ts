import {
  INTERNAL_SERVER_ERROR,
  getStatusDescription,
} from "http-response-status-code";
import { STATUS_TO_GRAPHQL_CODE } from "../constants";
import type {
  IKitGraphQLErrorOptions,
  IKitGraphQLErrorResult,
} from "../interfaces";

/**
 * Maps an HTTP status code to a standard GraphQL error extension code.
 *
 * @param {number} statusCode HTTP status code (e.g., `404`).
 * @returns {string} GraphQL extension error code (defaults to `"BAD_USER_INPUT"` for 4xx, `"INTERNAL_SERVER_ERROR"` for 5xx).
 *
 * @example
 * ```typescript
 * import { httpStatusToGraphQLCode } from "@wthek/graphql-error-formatter";
 *
 * const code = httpStatusToGraphQLCode(401); // "UNAUTHENTICATED"
 * ```
 */
export function httpStatusToGraphQLCode(statusCode: number): string {
  if (STATUS_TO_GRAPHQL_CODE[statusCode]) {
    return STATUS_TO_GRAPHQL_CODE[statusCode];
  }
  if (statusCode >= 400 && statusCode < 500) {
    return "BAD_USER_INPUT";
  }
  return "INTERNAL_SERVER_ERROR";
}

/**
 * Unwraps `GraphQLError.originalError` when present.
 *
 * @param {unknown} error Caught GraphQL or resolver error.
 * @returns {unknown} The underlying `originalError` if present, otherwise `error`.
 */
export function unwrapOriginalError(error: unknown): unknown {
  if (
    typeof error === "object" &&
    error !== null &&
    "originalError" in error &&
    (error as { originalError?: unknown }).originalError !== undefined
  ) {
    return (error as { originalError: unknown }).originalError;
  }
  return error;
}

/**
 * Logs an unwrapped GraphQL error using `console.error` or a custom logger callback.
 *
 * @param {unknown} error Unwrapped error value.
 * @param {IKitGraphQLErrorOptions["log"]} log Logger configuration.
 */
export function logGraphQLError(
  error: unknown,
  log: IKitGraphQLErrorOptions["log"],
): void {
  if (!log) return;
  if (typeof log === "function") {
    log(error);
  } else {
    console.error(error);
  }
}

/**
 * Extracts GraphQL extensions from a `KitHttpError` or `KitGeneralError`.
 *
 * @param {object} error A `KitHttpError` or `KitGeneralError` instance.
 * @returns {IKitGraphQLErrorResult} Structured GraphQL error result.
 */
export function extractGraphQLKitError(error: {
  message: string;
  getInputs: () => { statusCode?: unknown } | null | undefined;
  toJSON?: () => unknown;
}): IKitGraphQLErrorResult {
  const statusCode =
    (error.getInputs()?.statusCode as number | undefined) ??
    INTERNAL_SERVER_ERROR;
  const payload =
    typeof error.toJSON === "function"
      ? (error.toJSON() as Record<string, unknown>)
      : { message: error.message, statusCode };
  const code = httpStatusToGraphQLCode(statusCode);
  const message =
    (typeof payload.message === "string" && payload.message) ||
    (typeof payload.title === "string" && payload.title) ||
    error.message;

  return {
    message,
    statusCode,
    code,
    extensions: {
      code,
      statusCode,
      http: { status: statusCode },
      kitError: payload,
    },
  };
}

/**
 * Builds a masked 500 `INTERNAL_SERVER_ERROR` GraphQL result for unknown errors.
 *
 * @returns {IKitGraphQLErrorResult} Masked GraphQL error result.
 */
export function buildUnknownGraphQLError(): IKitGraphQLErrorResult {
  const message = getStatusDescription(INTERNAL_SERVER_ERROR);
  return {
    message,
    statusCode: INTERNAL_SERVER_ERROR,
    code: "INTERNAL_SERVER_ERROR",
    extensions: {
      code: "INTERNAL_SERVER_ERROR",
      statusCode: INTERNAL_SERVER_ERROR,
      http: { status: INTERNAL_SERVER_ERROR },
    },
  };
}
