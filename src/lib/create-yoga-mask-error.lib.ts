import type { IKitGraphQLErrorOptions, TKitYogaMaskError } from "../interfaces";
import { isGraphQLErrorLike, unwrapOriginalError } from "../utils";
import { toGraphQLErrorExtensions } from "./graphql-error-formatter.lib";

/** The options object `GraphQLError` takes in graphql 16 and 17. */
type TGraphQLErrorConstructor = new (
  // eslint-disable-next-line no-unused-vars
  message: string,
  // eslint-disable-next-line no-unused-vars
  options: Record<string, unknown>,
) => Error;

/**
 * Creates GraphQL Yoga's `maskedErrors.maskError` for `http-error-kit`. Kit
 * errors reach the client with their message, `code`, `statusCode` and
 * `kitError` body instead of Yoga's "Unexpected error.". Other resolver errors
 * are masked (unless `maskUnknownErrors` is `false`). GraphQL's own errors are
 * left to Yoga.
 *
 * The error keeps its path and locations. It is built with the constructor of
 * the `GraphQLError` Yoga passed in, so no second copy of `graphql` is loaded.
 *
 * @param {IKitGraphQLErrorOptions} [options] - Optional configuration.
 * @returns {TKitYogaMaskError} The `maskError` function.
 *
 * @example
 * ```typescript
 * const yoga = createYoga({
 *   schema,
 *   maskedErrors: { maskError: createYogaMaskError() },
 * });
 * ```
 */
export function createYogaMaskError(
  options?: IKitGraphQLErrorOptions,
): TKitYogaMaskError {
  return (error: unknown): Error => {
    const result = toGraphQLErrorExtensions(error, options);
    if (!result) {
      return error instanceof Error ? error : new Error(String(error));
    }
    if (isGraphQLErrorLike(error)) {
      const { nodes, source, positions, path } = error as unknown as Record<
        string,
        unknown
      >;
      const GraphQLError = error.constructor as TGraphQLErrorConstructor;
      return new GraphQLError(result.message, {
        nodes,
        source,
        positions,
        path,
        originalError: unwrapOriginalError(error),
        extensions: result.extensions,
      });
    }
    // Outside execution (in the context factory, for example) Yoga wraps the
    // returned error in a GraphQLError and takes over its extensions.
    return Object.assign(new Error(result.message), {
      extensions: result.extensions,
    });
  };
}
