/**
 * Minimal GraphQL formatted error shape compatible with Apollo Server and GraphQL Yoga.
 *
 * @example
 * ```typescript
 * import type { IKitGraphQLFormattedError } from "@wthek/graphql-error-formatter";
 *
 * const err: IKitGraphQLFormattedError = { message: "Not Found", extensions: { code: "NOT_FOUND" } };
 * ```
 */
export interface IKitGraphQLFormattedError {
  /** Human-readable error message. */
  message: string;
  /** Source query locations where the error occurred. */
  locations?: readonly { line: number; column: number }[];
  /** GraphQL response path for the failing field. */
  path?: readonly (string | number)[];
  /** Structured GraphQL extensions object. */
  extensions?: Record<string, unknown>;
}

/**
 * Configuration options for `formatGraphQLError` and `toGraphQLErrorExtensions`.
 *
 * @example
 * ```typescript
 * import type { IKitGraphQLErrorOptions } from "@wthek/graphql-error-formatter";
 *
 * const options: IKitGraphQLErrorOptions = {
 *   log: true,
 *   maskUnknownErrors: true,
 * };
 * ```
 */
export interface IKitGraphQLErrorOptions {
  /**
   * Logs every error the formatter receives: with `console.error` for `true`,
   * or with your function.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown) => void);

  /**
   * Masks resolver errors that aren't kit errors: an error with a 4xx `status`
   * or `statusCode` keeps it (and its message when it has `expose: true`);
   * everything else becomes "Internal Server Error" with the code
   * `INTERNAL_SERVER_ERROR`, without its message or stack trace. GraphQL's own
   * errors (syntax, validation, `GraphQLError`s you throw) are never masked.
   *
   * When `false`, those errors are left as the server formatted them.
   *
   * @default true
   */
  maskUnknownErrors?: boolean;

  /**
   * Adds `extensions.http` with the error's status and headers, which
   * GraphQL Yoga uses for the status and headers of the HTTP response. Off by
   * default: one failing field would set the status of the whole response,
   * partial data included. Apollo Server reads `extensions.http` before
   * `formatError` runs, so `formatGraphQLError` never adds it.
   *
   * @default false
   */
  http?: boolean;
}

/**
 * GraphQL Yoga's `maskedErrors.maskError` function, as returned by
 * `createYogaMaskError`.
 */
export type TKitYogaMaskError = (
  // eslint-disable-next-line no-unused-vars
  error: unknown,
  // eslint-disable-next-line no-unused-vars
  message: string,
  // eslint-disable-next-line no-unused-vars
  isDev?: boolean,
) => Error;

/**
 * Structured GraphQL extension payload returned by `toGraphQLErrorExtensions`.
 */
export interface IKitGraphQLErrorResult {
  /** Resolved error message. */
  message: string;
  /** HTTP status code. */
  statusCode: number;
  /** GraphQL extension error code (e.g. `"NOT_FOUND"`, `"UNAUTHENTICATED"`). */
  code: string;
  /**
   * Extensions: `code`, `statusCode`, `kitError` (the kit error's JSON body,
   * Problem Details when it's on) and, with the `http` option, `http`.
   */
  extensions: Record<string, unknown>;
}
