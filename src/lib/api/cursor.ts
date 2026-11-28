import { ApiError } from "./errors";

/** Cursors are opaque to callers: a small JSON value in URL-safe base64. */
export function encodeCursor(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

export function decodeCursor<Value>(cursor: string | null, check: (value: unknown) => value is Value): Value | null {
  if (!cursor) return null;
  try {
    const value: unknown = JSON.parse(Buffer.from(cursor, "base64url").toString("utf8"));
    if (check(value)) return value;
  } catch {
    // fall through to the error below
  }
  throw new ApiError(400, "invalid_request", "The cursor is not valid. Start again without it.");
}

/** Reads `limit` from the query string: a whole number from 1 to `max`. */
export function readLimit(url: URL, fallback: number, max: number): number {
  const raw = url.searchParams.get("limit");
  if (raw === null) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > max) {
    throw new ApiError(400, "invalid_request", `limit must be a whole number from 1 to ${max}.`);
  }
  return value;
}
