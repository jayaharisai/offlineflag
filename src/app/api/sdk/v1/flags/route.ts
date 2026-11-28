import { NextResponse } from "next/server";
import { authenticateAccessKey, readBearerKey, touchAccessKey } from "@/features/access-keys/access-key-auth";
import { listFlagsForSdk } from "@/features/flags/sdk-flags";
import { logger } from "@/lib/logger";
import { rateLimit } from "@/lib/security/rate-limit";

// Answers are about live data and a specific caller, so they are never cached or prerendered.
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };

/**
 * `GET /api/sdk/v1/flags` with `Authorization: Bearer <access key>`: the flags of the key's
 * project. Server to server; it uses no cookies and no browser session.
 */
export async function GET(request: Request) {
  const key = readBearerKey(request.headers.get("authorization"));
  if (!key) {
    return NextResponse.json(
      { error: "missing_or_malformed_access_key" },
      { status: 401, headers: { ...noStore, "WWW-Authenticate": "Bearer" } },
    );
  }

  try {
    const authenticated = await authenticateAccessKey(key);
    if (!authenticated) {
      return NextResponse.json(
        { error: "invalid_access_key" },
        { status: 401, headers: { ...noStore, "WWW-Authenticate": "Bearer" } },
      );
    }

    const limit = await rateLimit("sdk", authenticated.id);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "rate_limited" },
        { status: 429, headers: { ...noStore, "Retry-After": String(limit.retryAfterSeconds) } },
      );
    }

    const [flags] = await Promise.all([listFlagsForSdk(authenticated.projectId), touchAccessKey(authenticated.id)]);
    return NextResponse.json({ flags }, { headers: noStore });
  } catch (error) {
    logger.error("sdk flags request failed", error);
    return NextResponse.json({ error: "server_error" }, { status: 500, headers: noStore });
  }
}
