import { getFlagId, listLogs } from "@/features/api/api-data";
import { ApiError } from "@/lib/api/errors";
import { decodeCursor, encodeCursor, readLimit } from "@/lib/api/cursor";
import { endpoint, envelope } from "@/lib/api/handler";
import { readAction, readFlagKey, readTime } from "@/lib/api/params";

export const dynamic = "force-dynamic";

const isIdCursor = (value: unknown): value is { before: string } =>
  typeof value === "object" && value !== null && "before" in value && typeof value.before === "string" && /^\d{1,19}$/u.test(value.before);

/** `GET /api/v1/flags/{key}/logs`: the change history of one flag, newest first. Needs the `logs:read` permission. */
export const GET = endpoint<{ key: string }>("logs:read", async ({ auth, url, params }) => {
  const key = readFlagKey(params.key);
  const limit = readLimit(url, 50, 100);
  const cursor = decodeCursor(url.searchParams.get("cursor"), isIdCursor);
  const flagId = await getFlagId(auth.project.id, key);
  if (!flagId) throw new ApiError(404, "not_found", `No flag with the key "${key}" in this project.`);

  const { events, hasMore } = await listLogs(auth.project.id, {
    flagId,
    action: readAction(url),
    since: readTime(url, "since"),
    until: readTime(url, "until"),
    beforeId: cursor?.before ?? null,
    limit,
  });
  const last = events.at(-1);
  return { body: envelope(events, { count: events.length, next_cursor: hasMore && last ? encodeCursor({ before: last.id }) : null }) };
});
