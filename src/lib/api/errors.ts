/** An error the API turns into a clean JSON answer. Anything else becomes a plain 500. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
    readonly headers: Record<string, string> = {},
  ) {
    super(message);
  }
}

export type ApiErrorCode =
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "invalid_request"
  | "rate_limited"
  | "overloaded"
  | "server_error";

/** Thrown by an endpoint when the caller already has the current version (becomes 304). */
export class NotModified extends Error {
  constructor(readonly etag: string) {
    super("not modified");
  }
}
