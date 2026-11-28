import { createHash } from "node:crypto";
import { query } from "@/lib/db/postgres";
import { TtlCache } from "@/lib/cache";
import { ApiError } from "@/lib/api/errors";
import type { EvalFlag } from "@/lib/api/evaluate";

/** A flag as the public API shows it. */
export type ApiFlag = EvalFlag & {
  name: string;
  description: string;
  tags: string[];
  maintainer: string;
  created_at: string;
  updated_at: string;
};

export type ApiEnvironment = { key: string; name: string; description: string; color: string; created_at: string };

// ---- Versions and ETags -----------------------------------------------------------------------

// A project's version goes up on every change (database triggers, migration 0007). It is read at most
// about once a second per server, however many requests arrive; concurrent reads share one query.
const versionCache = new TtlCache<number>(20_000, 1_000);

export function getProjectVersion(projectId: string): Promise<number> {
  return versionCache.load(projectId, async () => {
    const [row] = await query<{ version: string }>("select version from project_versions where project_id = $1", [projectId]);
    return row ? Number(row.version) : 0;
  });
}

/** An ETag for a project's data at one version, for one request shape (path and sorted query). */
export function makeEtag(projectId: string, version: number, url: URL): string {
  const params = [...url.searchParams.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const shape = createHash("sha1").update(url.pathname + JSON.stringify(params)).digest("hex").slice(0, 12);
  return `W/"${version.toString(36)}-${shape}"`;
}

// Finished answers are kept per ETag, so a version bump makes the old ones unreachable on its own.
export const answerCache = new TtlCache<string>(2_000, 60_000);
const flagCache = new TtlCache<ApiFlag | null>(10_000, 60_000);
const environmentKeysCache = new TtlCache<string[]>(5_000, 60_000);

// ---- Flags ------------------------------------------------------------------------------------

const flagSelect = (environmentFilter: string) => `
  select f.key, f.name, f.description, f.variant, f.variations, f.enabled, f.tags, f.maintainer,
         f.created_at, f.updated_at,
         coalesce(
           (select jsonb_object_agg(e.key, jsonb_build_object('enabled', s.enabled, 'percentage', s.percentage, 'rules', s.rules))
              from flag_environment_states s join environments e on e.id = s.environment_id
             where s.flag_id = f.id ${environmentFilter}),
           '{}'::jsonb
         ) as environments
    from flags f`;

export type FlagFilters = {
  environment: string | null;
  tag: string | null;
  search: string | null;
  updatedSince: string | null;
  after: string | null;
  limit: number;
};

/** One page of flags, ordered by key. Returns one extra row's worth of information in `hasMore`. */
export async function listFlags(projectId: string, filters: FlagFilters): Promise<{ flags: ApiFlag[]; hasMore: boolean }> {
  const values: unknown[] = [projectId];
  const where = ["f.project_id = $1"];
  const add = (sql: string, value: unknown) => {
    values.push(value);
    where.push(sql.replace("?", `$${values.length}`));
  };
  let environmentFilter = "";
  if (filters.environment) {
    values.push(filters.environment);
    environmentFilter = `and e.key = $${values.length}`;
  }
  if (filters.tag) add("? = any(f.tags)", filters.tag);
  if (filters.search) {
    const pattern = `%${filters.search.replace(/[\\%_]/gu, "\\$&")}%`;
    values.push(pattern);
    where.push(`(f.name ilike $${values.length} or f.key ilike $${values.length} or f.description ilike $${values.length})`);
  }
  if (filters.updatedSince) add("f.updated_at >= ?::timestamptz", filters.updatedSince);
  if (filters.after) add("f.key > ?", filters.after);
  values.push(filters.limit + 1);

  const rows = await query<ApiFlag>(
    `${flagSelect(environmentFilter)} where ${where.join(" and ")} order by f.key limit $${values.length}`,
    values,
  );
  return { flags: rows.slice(0, filters.limit), hasMore: rows.length > filters.limit };
}

/** One flag by key (case-insensitive), cached by project version. Null when it does not exist. */
export function getFlag(projectId: string, version: number, key: string): Promise<ApiFlag | null> {
  return flagCache.load(`${projectId}:${version}:${key.toLowerCase()}`, async () => {
    const [row] = await query<ApiFlag>(`${flagSelect("")} where f.project_id = $1 and lower(f.key) = lower($2)`, [projectId, key]);
    return row ?? null;
  });
}

/** The internal id of a flag (for log lookups), or null when the project has no such flag. */
export async function getFlagId(projectId: string, key: string): Promise<string | null> {
  const [row] = await query<{ id: string }>("select id from flags where project_id = $1 and lower(key) = lower($2)", [projectId, key]);
  return row?.id ?? null;
}

/** Rejects an environment key that does not exist in the project, with a helpful message. */
export async function requireEnvironment(projectId: string, version: number, key: string): Promise<void> {
  const keys = await environmentKeysCache.load(`${projectId}:${version}`, async () =>
    (await query<{ key: string }>("select key from environments where project_id = $1", [projectId])).map((row) => row.key),
  );
  if (!keys.includes(key)) {
    throw new ApiError(400, "invalid_request", `Unknown environment "${key}". This project has: ${keys.join(", ") || "no environments yet"}.`);
  }
}

export async function listEnvironments(projectId: string): Promise<ApiEnvironment[]> {
  return query<ApiEnvironment>(
    "select key, name, description, color, created_at from environments where project_id = $1 order by created_at, key",
    [projectId],
  );
}

// ---- Logs -------------------------------------------------------------------------------------

export type ApiLogEvent = {
  id: string;
  at: string;
  actor: string;
  action: string;
  target: { type: string; id: string };
  flag_key: string | null;
  details: Record<string, unknown>;
};

export type LogFilters = {
  flagId: string | null;
  action: string | null;
  since: string | null;
  until: string | null;
  beforeId: string | null;
  limit: number;
};

/** One page of a project's audit log, newest first. */
export async function listLogs(projectId: string, filters: LogFilters): Promise<{ events: ApiLogEvent[]; hasMore: boolean }> {
  const values: unknown[] = [projectId];
  const where = ["e.project_id = $1"];
  const add = (sql: string, value: unknown) => {
    values.push(value);
    where.push(sql.replace("?", `$${values.length}`));
  };
  if (filters.flagId) add("e.flag_id = ?::uuid", filters.flagId);
  if (filters.action) {
    if (filters.action.endsWith(".*")) add("e.action like ?", `${filters.action.slice(0, -1).replace(/[\\%_]/gu, "\\$&")}%`);
    else add("e.action = ?", filters.action);
  }
  if (filters.since) add("e.at >= ?::timestamptz", filters.since);
  if (filters.until) add("e.at < ?::timestamptz", filters.until);
  if (filters.beforeId) add("e.id < ?::bigint", filters.beforeId);
  values.push(filters.limit + 1);

  const rows = await query<{
    id: string; at: string; actor: string; action: string; targetType: string; targetId: string; flagKey: string | null; details: Record<string, unknown>;
  }>(
    `select e.id::text as id, e.at, e.actor, e.action, e.target_type as "targetType", e.target_id as "targetId",
            f.key as "flagKey", e.details
       from audit_events e left join flags f on f.id = e.flag_id
      where ${where.join(" and ")}
      order by e.id desc limit $${values.length}`,
    values,
  );
  const page = rows.slice(0, filters.limit);
  return {
    hasMore: rows.length > filters.limit,
    events: page.map((row) => ({
      id: row.id,
      at: row.at,
      actor: row.actor,
      action: row.action,
      target: { type: row.targetType, id: row.targetId },
      flag_key: row.flagKey,
      details: row.details,
    })),
  };
}
