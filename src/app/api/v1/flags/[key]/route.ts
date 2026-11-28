import { getFlag, getProjectVersion, makeEtag } from "@/features/api/api-data";
import { ApiError } from "@/lib/api/errors";
import { endpoint, envelope } from "@/lib/api/handler";
import { readFlagKey } from "@/lib/api/params";

export const dynamic = "force-dynamic";

/** `GET /api/v1/flags/{key}`: everything about one flag, including its state and rules in every environment. */
export const GET = endpoint<{ key: string }>("flags:read", async ({ auth, url, params, revalidate }) => {
  const key = readFlagKey(params.key);
  const version = await getProjectVersion(auth.project.id);
  const etag = makeEtag(auth.project.id, version, url);
  revalidate(etag);
  const flag = await getFlag(auth.project.id, version, key);
  if (!flag) throw new ApiError(404, "not_found", `No flag with the key "${key}" in this project.`);
  return { body: envelope(flag), etag };
});
