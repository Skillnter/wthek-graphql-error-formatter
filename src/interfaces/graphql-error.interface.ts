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
   * Optional logger callback or boolean flag.
   * When `true`, logs via `console.error`.
   *
   * @default false
   */
  // eslint-disable-next-line no-unused-vars
  log?: boolean | ((error: unknown) => void);

  /**
   * If `true`, masks non-Kit errors with a generic 500 `INTERNAL_SERVER_ERROR` message.
   *
   * @default false
   */
  maskUnknownErrors?: boolean;
}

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
  /** Extensions dictionary (`code`, `statusCode`, `http`, `kitError`). */
  extensions: Record<string, unknown>;
}

