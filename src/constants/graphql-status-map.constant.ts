/**
 * Mapping from HTTP status codes to standard Apollo / GraphQL error extension codes.
 *
 * @example
 * ```typescript
 * import { STATUS_TO_GRAPHQL_CODE } from "@wthek/graphql-error-formatter";
 *
 * const code = STATUS_TO_GRAPHQL_CODE[404]; // "NOT_FOUND"
 * ```
 */
export const STATUS_TO_GRAPHQL_CODE: Record<number, string> = {
  400: "BAD_USER_INPUT",
  401: "UNAUTHENTICATED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "BAD_USER_INPUT",
  429: "TOO_MANY_REQUESTS",
  500: "INTERNAL_SERVER_ERROR",
  501: "NOT_IMPLEMENTED",
  503: "SERVICE_UNAVAILABLE",
};

