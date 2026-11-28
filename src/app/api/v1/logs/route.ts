import { listLogs } from "@/features/api/api-data";
import { decodeCursor, encodeCursor, readLimit } from "@/lib/api/cursor";
import { endpoint, envelope } from "@/lib/api/handler";
import { readAction, readTime } from "@/lib/api/params";

export const dynamic = "force-dynamic";

const isIdCursor = (value: unknown): value is { before: string } =>
  typeof value === "object" && value !== null && "before" in value && typeof value.before === "string" && /^\d{1,19}$/u.test(value.before);

/** `GET /api/v1/logs`: the audit log of the token's project, newest first. Needs the `logs:read` permission. */
export const GET = endpoint("logs:read", async ({ auth, url }) => {
  const limit = readLimit(url, 50, 100);
  const cursor = decodeCursor(url.searchParams.get("cursor"), isIdCursor);
  const { events, hasMore } = await listLogs(auth.project.id, {
    flagId: null,
    action: readAction(url),
    since: readTime(url, "since"),
    until: readTime(url, "until"),
    beforeId: cursor?.before ?? null,
    limit,
  });
  const last = events.at(-1);
  return { body: envelope(events, { count: events.length, next_cursor: hasMore && last ? encodeCursor({ before: last.id }) : null }) };
});
