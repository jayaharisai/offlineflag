import { getFlag, getProjectVersion, requireEnvironment } from "@/features/api/api-data";
import { ApiError } from "@/lib/api/errors";
import { evaluateFlag } from "@/lib/api/evaluate";
import { endpoint, envelope } from "@/lib/api/handler";
import { readEnvironmentKey, readFlagKey, readText } from "@/lib/api/params";

export const dynamic = "force-dynamic";

const MAX_ATTRIBUTES = 30;
const ATTRIBUTE_NAME = /^[A-Za-z0-9_.-]{1,64}$/u;

/**
 * `GET /api/v1/flags/{key}/evaluate?environment=production&user_id=u_1&attr.country=IN`: the value
 * one user gets, decided by the server with the same rules as the language guides. Never cached.
 */
export const GET = endpoint<{ key: string }>("flags:read", async ({ auth, url, params }) => {
  const key = readFlagKey(params.key);
  const environment = readEnvironmentKey(url);
  if (!environment) throw new ApiError(400, "invalid_request", "environment is required, for example environment=production.");
  const userId = readText(url, "user_id", 256);

  const attributes: Record<string, string> = {};
  for (const [name, value] of url.searchParams) {
    if (!name.startsWith("attr.")) continue;
    const attribute = name.slice(5);
    if (!ATTRIBUTE_NAME.test(attribute)) throw new ApiError(400, "invalid_request", `"${name}" is not a valid attribute name.`);
    if (Object.keys(attributes).length >= MAX_ATTRIBUTES) throw new ApiError(400, "invalid_request", `Send at most ${MAX_ATTRIBUTES} attributes.`);
    if (value.length > 256) throw new ApiError(400, "invalid_request", `"${name}" is longer than 256 characters.`);
    attributes[attribute] = value;
  }

  const version = await getProjectVersion(auth.project.id);
  await requireEnvironment(auth.project.id, version, environment);
  const flag = await getFlag(auth.project.id, version, key);
  if (!flag) throw new ApiError(404, "not_found", `No flag with the key "${key}" in this project.`);

  const evaluation = evaluateFlag(flag, environment, userId, attributes);
  return { body: envelope({ key: flag.key, environment, ...evaluation }), cache: "none" };
});
