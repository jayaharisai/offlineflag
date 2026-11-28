import { listEnvironments, answerCache, getProjectVersion, makeEtag } from "@/features/api/api-data";
import { endpoint, envelope } from "@/lib/api/handler";

export const dynamic = "force-dynamic";

/** `GET /api/v1/environments`: the environments of the token's project. */
export const GET = endpoint("flags:read", async ({ auth, url, revalidate }) => {
  const version = await getProjectVersion(auth.project.id);
  const etag = makeEtag(auth.project.id, version, url);
  revalidate(etag);
  const body = await answerCache.load(`${auth.project.id}:${etag}`, async () => envelope(await listEnvironments(auth.project.id)));
  return { body, etag };
});
