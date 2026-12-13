import { isKitError } from "http-error-kit";
import type {
  IKitGraphQLFormattedError,
  IKitGraphQLErrorOptions,
  IKitGraphQLErrorResult,
} from "../interfaces";
import {
  buildGraphQLErrorResult,
  logGraphQLError,
  unwrapOriginalError,
} from "../utils";

/**
 * Turns an error into a GraphQL message and extensions: kit errors keep their
 * status (as `statusCode` and a GraphQL `code`) and body (`kitError`); other
 * resolver errors are masked unless `maskUnknownErrors` is `false`.
 *
 * @param {unknown} error - The error, or a `GraphQLError` wrapping it.
 * @param {IKitGraphQLErrorOptions} [options] - Optional configuration.
 * @returns {IKitGraphQLErrorResult | null} The result, or `null` for
 *   GraphQL's own errors and for unknown errors that aren't masked.
 *
 * @example
 * ```typescript
 * const result = toGraphQLErrorExtensions(new NotFoundError("Missing"));
 * // { message: "Missing", statusCode: 404, code: "NOT_FOUND", extensions: { ... } }
 * ```
 */
export function toGraphQLErrorExtensions(
  error: unknown,
  options?: IKitGraphQLErrorOptions,
): IKitGraphQLErrorResult | null {
  const original = unwrapOriginalError(error);
  logGraphQLError(original, options?.log);
  return buildGraphQLErrorResult(original, options ?? {});
}

/**
 * Apollo Server `formatError` for `http-error-kit`. Kit errors get their
 * message, `code`, `statusCode` and `kitError` body. Other resolver errors are
 * masked (unless `maskUnknownErrors` is `false`), without their stack trace.
 * GraphQL's own errors are returned as Apollo formatted them.
 *
 * @param {IKitGraphQLFormattedError} formattedError - Apollo's formatted error.
 * @param {unknown} error - The original error.
 * @param {IKitGraphQLErrorOptions} [options] - Optional configuration. `http`
 *   is ignored: Apollo reads `extensions.http` before `formatError` runs.
 * @returns {IKitGraphQLFormattedError} The error to send.
 *
 * @example
 * ```typescript
 * const server = new ApolloServer({
 *   typeDefs,
 *   resolvers,
 *   formatError: (formattedError, error) =>
 *     formatGraphQLError(formattedError, error),
 * });
 * ```
 */
export function formatGraphQLError(
  formattedError: IKitGraphQLFormattedError,
  error: unknown,
  options?: IKitGraphQLErrorOptions,
): IKitGraphQLFormattedError {
  const result = toGraphQLErrorExtensions(error, { ...options, http: false });
  if (!result) return formattedError;
  const kept = isKitError(unwrapOriginalError(error))
    ? formattedError.extensions
    : undefined;
  return {
    ...formattedError,
    message: result.message,
    extensions: { ...kept, ...result.extensions },
  };
}
