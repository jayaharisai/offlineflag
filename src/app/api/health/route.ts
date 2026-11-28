import { NextResponse } from "next/server";
import { query } from "@/lib/db/postgres";
import { pingRedis } from "@/lib/security/rate-limit";

// Always checked live, never cached.
export const dynamic = "force-dynamic";

/**
 * Health check for load balancers and monitors: 200 when the database answers, 503 when it does
 * not. Redis only counts as down when it is configured and failing. Nothing secret is returned.
 */
export async function GET() {
  const database = await query("select 1").then(
    () => "ok" as const,
    () => "down" as const,
  );
  const redis = await pingRedis();
  const redisStatus = redis === null ? "not configured" : redis ? "ok" : "down";
  const healthy = database === "ok" && redisStatus !== "down";

  return NextResponse.json(
    { status: healthy ? "ok" : "degraded", checks: { database, redis: redisStatus } },
    { status: database === "ok" ? 200 : 503, headers: { "Cache-Control": "no-store" } },
  );
}
