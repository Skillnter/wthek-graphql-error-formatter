import { isKitHttpError, isKitGeneralError } from "http-error-kit";
import type {
  IKitGraphQLFormattedError,
  IKitGraphQLErrorOptions,
  IKitGraphQLErrorResult,
} from "../interfaces";
import {
  unwrapOriginalError,
  logGraphQLError,
  extractGraphQLKitError,
  buildUnknownGraphQLError,
} from "../utils";

/**
 * Converts a `KitHttpError` or `KitGeneralError` into GraphQL-ready extensions.
 *
 * @param {unknown} error The thrown or unwrapped original error.
 * @param {IKitGraphQLErrorOptions} [options] Optional configuration.
 * @returns {IKitGraphQLErrorResult | null} Formatted payload and extensions, or `null` if not a Kit error and `maskUnknownErrors` is `false`.
 *
 * @example
 * ```typescript
 * import { KitHttpError } from "http-error-kit";
 * import { toGraphQLErrorExtensions } from "@wthek/graphql-error-formatter";
 *
 * const result = toGraphQLErrorExtensions(new KitHttpError(404, "Missing"));
 * ```
 */
export function toGraphQLErrorExtensions(
  error: unknown,
  options?: IKitGraphQLErrorOptions,
): IKitGraphQLErrorResult | null {
  const { log = false, maskUnknownErrors = false } = options ?? {};
  const unwrapped = unwrapOriginalError(error);

  logGraphQLError(unwrapped, log);

  if (isKitHttpError(unwrapped) || isKitGeneralError(unwrapped)) {
    return extractGraphQLKitError(unwrapped);
  }

  return maskUnknownErrors ? buildUnknownGraphQLError() : null;
}

/**
 * Apollo Server `formatError` compatible formatter for `http-error-kit`.
 *
 * @param {IKitGraphQLFormattedError} formattedError Default GraphQL formatted error.
 * @param {unknown} error Original thrown error (or `GraphQLError` wrapping `originalError`).
 * @param {IKitGraphQLErrorOptions} [options] Optional configuration.
 * @returns {IKitGraphQLFormattedError} Formatted GraphQL error with `extensions`.
 *
 * @example
 * ```typescript
 * import { ApolloServer } from "@apollo/server";
 * import { formatGraphQLError } from "@wthek/graphql-error-formatter";
 *
 * const server = new ApolloServer({
 *   typeDefs,
 *   resolvers,
 *   formatError: (formattedError, error) =>
 *     formatGraphQLError(formattedError, error, { maskUnknownErrors: true }),
 * });
 * ```
 */
export function formatGraphQLError(
  formattedError: IKitGraphQLFormattedError,
  error: unknown,
  options?: IKitGraphQLErrorOptions,
): IKitGraphQLFormattedError {
  const result = toGraphQLErrorExtensions(error, options);
  if (!result) {
    return formattedError;
  }

  return {
    ...formattedError,
    message: result.message,
    extensions: {
      ...formattedError.extensions,
      ...result.extensions,
    },
  };
}
