import { randomUUID } from "node:crypto";
import { authenticateApiKey, markAccessKeyUsed, readBearerKey, type ApiKeyContext } from "@/features/access-keys/access-key-auth";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";
import { ApiError, NotModified, type ApiErrorCode } from "./errors";

export type ApiScope = "flags:read" | "logs:read";

export type ApiContext<Params> = {
  request: Request;
  url: URL;
  params: Params;
  auth: ApiKeyContext;
  requestId: string;
  /** Throws a 304 when the caller already has this version. Call it before doing any real work. */
  revalidate: (etag: string) => void;
};

/** What an endpoint returns: the finished JSON text (so it can be cached) and, optionally, an ETag. */
export type ApiResult = { body: string; etag?: string; cache?: "revalidate" | "none" };

/** Wraps data in the standard envelope. */
export const envelope = (data: unknown, meta?: Record<string, unknown>) => JSON.stringify(meta ? { data, meta } : { data });

// Overload protection: past this many requests being worked on at once, a server says "try again"
// instead of queueing without end, so one burst cannot take it down. Tune with API_MAX_IN_FLIGHT.
const MAX_IN_FLIGHT = Number(process.env.API_MAX_IN_FLIGHT) || 10_000;
let inFlight = 0;

const baseHeaders = (requestId: string): Record<string, string> => ({
  "Content-Type": "application/json; charset=utf-8",
  "X-Request-Id": requestId,
  "X-Content-Type-Options": "nosniff",
});

function errorResponse(requestId: string, status: number, code: ApiErrorCode, message: string, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify({ error: { code, message, request_id: requestId } }), {
    status,
    headers: { ...baseHeaders(requestId), "Cache-Control": "no-store", ...extra },
  });
}

/**
 * Builds a route handler for one public API endpoint. It reads the Bearer token, finds the key's
 * project, applies the rate limit, checks the scope, and turns errors into the standard JSON error.
 * `scope` is what the key must be allowed to read, or null for endpoints any valid key may call.
 */
export function endpoint<Params extends Record<string, string> = Record<string, never>>(
  scope: ApiScope | null,
  handler: (context: ApiContext<Params>) => Promise<ApiResult>,
) {
  return async (request: Request, routeContext?: { params: Promise<Params> }): Promise<Response> => {
    const requestId = randomUUID();
    if (inFlight >= MAX_IN_FLIGHT) {
      return errorResponse(requestId, 503, "overloaded", "The server is busy. Try again shortly.", { "Retry-After": "1" });
    }
    inFlight += 1;
    try {
      const token = readBearerKey(request.headers.get("authorization"));
      if (!token) {
        throw new ApiError(401, "unauthorized", "Send your access key as: Authorization: Bearer <access key>.", {
          "WWW-Authenticate": 'Bearer realm="offlineflag"',
        });
      }
      const auth = await authenticateApiKey(token);
      if (!auth) {
        throw new ApiError(401, "unauthorized", "That access key is not valid.", { "WWW-Authenticate": 'Bearer realm="offlineflag", error="invalid_token"' });
      }

      const limit = await rateLimit("api", auth.id);
      const limitHeaders = {
        "X-RateLimit-Limit": String(limit.limit),
        "X-RateLimit-Remaining": String(limit.remaining),
        "X-RateLimit-Reset": String(limit.resetSeconds),
      };
      if (!limit.allowed) {
        return errorResponse(requestId, 429, "rate_limited", "Too many requests. Slow down and retry.", {
          ...limitHeaders,
          "Retry-After": String(limit.retryAfterSeconds),
        });
      }
      if (scope && !auth.scopes.includes(scope)) {
        throw new ApiError(403, "forbidden", `This access key cannot read ${scope.split(":")[0]}. Give it the "${scope}" permission in Settings.`);
      }

      const url = new URL(request.url);
      const ifNoneMatch = request.headers.get("if-none-match");
      const result = await handler({
        request,
        url,
        auth,
        requestId,
        params: (await routeContext?.params) ?? ({} as Params),
        revalidate: (etag) => {
          if (ifNoneMatch && ifNoneMatch.split(",").some((candidate) => candidate.trim().replace(/^W\//u, "") === etag.replace(/^W\//u, ""))) {
            throw new NotModified(etag);
          }
        },
      });
      markAccessKeyUsed(auth.id);

      const headers: Record<string, string> = { ...baseHeaders(requestId), ...limitHeaders };
      if (result.etag && result.cache !== "none") {
        headers.ETag = result.etag;
        headers["Cache-Control"] = "private, no-cache";
      } else {
        headers["Cache-Control"] = "no-store";
      }
      return new Response(result.body, { status: 200, headers });
    } catch (error) {
      if (error instanceof NotModified) {
        return new Response(null, { status: 304, headers: { ETag: error.etag, "X-Request-Id": requestId, "Cache-Control": "private, no-cache" } });
      }
      if (error instanceof ApiError) {
        return errorResponse(requestId, error.status, error.code, error.message, error.headers);
      }
      logger.error("api request failed", error, { requestId, path: new URL(request.url).pathname });
      return errorResponse(requestId, 500, "server_error", "Something went wrong on our side. Try again.");
    } finally {
      inFlight -= 1;
    }
  };
}
