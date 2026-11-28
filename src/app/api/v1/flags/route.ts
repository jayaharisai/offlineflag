import { answerCache, getProjectVersion, listFlags, makeEtag, requireEnvironment } from "@/features/api/api-data";
import { decodeCursor, encodeCursor, readLimit } from "@/lib/api/cursor";
import { endpoint, envelope } from "@/lib/api/handler";
import { readEnvironmentKey, readText, readTime } from "@/lib/api/params";

export const dynamic = "force-dynamic";

const isKeyCursor = (value: unknown): value is { after: string } =>
  typeof value === "object" && value !== null && "after" in value && typeof value.after === "string" && value.after.length <= 64;

/**
 * `GET /api/v1/flags`: the flags of the token's project with their state in every environment.
 * Filters: environment, tag, q, updated_since. Paging: limit (up to 500) and cursor.
 */
export const GET = endpoint("flags:read", async ({ auth, url, revalidate }) => {
  const projectId = auth.project.id;
  const environment = readEnvironmentKey(url);
  const limit = readLimit(url, 100, 500);
  const cursor = decodeCursor(url.searchParams.get("cursor"), isKeyCursor);
  const filters = {
    environment,
    tag: readText(url, "tag", 30),
    search: readText(url, "q", 100),
    updatedSince: readTime(url, "updated_since"),
    after: cursor?.after ?? null,
    limit,
  };

  const version = await getProjectVersion(projectId);
  const etag = makeEtag(projectId, version, url);
  revalidate(etag);

  const body = await answerCache.load(`${projectId}:${etag}`, async () => {
    if (environment) await requireEnvironment(projectId, version, environment);
    const { flags, hasMore } = await listFlags(projectId, filters);
    const last = flags.at(-1);
    return envelope(flags, { count: flags.length, next_cursor: hasMore && last ? encodeCursor({ after: last.key }) : null, version });
  });
  return { body, etag };
});
