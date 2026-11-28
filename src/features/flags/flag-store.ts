import { deleteByIdAndName, isUniqueViolation, query, transaction } from "@/lib/db/postgres";
import type { TargetingChange } from "@/lib/security/targeting-input-security";
import type { FlagRow } from "./flags-data";

const columns = `f.id, f.project_id as "projectId", f.key, f.name, f.description, f.tags, f.variant, f.variations,
  f.enabled, f.maintainer, f.created_by as "createdBy",
  to_char(f.created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "createdAt",
  coalesce(
    (select jsonb_object_agg(s.environment_id, jsonb_build_object('enabled', s.enabled, 'percentage', s.percentage, 'rules', s.rules))
       from flag_environment_states s where s.flag_id = f.id),
    '{}'::jsonb
  ) as environments`;

export const FLAGS_PAGE_SIZE = 25;

export type FlagPage = {
  flags: FlagRow[];
  /** How many flags match in all, across every page. */
  total: number;
  /** The page actually returned (a page past the end is moved back to the last one). */
  page: number;
};

/** Words typed in the search box; each is matched as plain text, so `%` and `_` mean themselves. */
function toSearchWords(search: string): string[] {
  return search
    .trim()
    .split(/\s+/u)
    .filter(Boolean)
    .slice(0, 10)
    .map((word) => word.slice(0, 100).replace(/[\\%_]/gu, "\\$&"));
}

/**
 * One page of a project's flags, newest first. Every search word must appear in the flag's name,
 * key, description or maintainer (ignoring case); the matching and paging happen in the database.
 */
export async function listFlags(
  projectId: string,
  { search = "", page = 1 }: { search?: string; page?: number } = {},
): Promise<FlagPage> {
  const where = `f.project_id = $1 and not exists (
    select 1 from unnest($2::text[]) as w(word)
     where not (
       f.name ilike '%' || w.word || '%' escape '\\'
       or f.key ilike '%' || w.word || '%' escape '\\'
       or f.description ilike '%' || w.word || '%' escape '\\'
       or f.maintainer ilike '%' || w.word || '%' escape '\\'
       or array_to_string(f.tags, ' ') ilike '%' || w.word || '%' escape '\\'
     )
  )`;
  const words = toSearchWords(search);

  const [{ total }] = await query<{ total: number }>(
    `select count(*)::int as total from flags f where ${where}`,
    [projectId, words],
  );
  const pageCount = Math.max(1, Math.ceil(total / FLAGS_PAGE_SIZE));
  const safePage = Math.min(Math.max(1, Math.trunc(page) || 1), pageCount);

  const flags = await query<FlagRow>(
    `select ${columns} from flags f where ${where}
      order by f.created_at desc, f.id limit ${FLAGS_PAGE_SIZE} offset $3`,
    [projectId, words, (safePage - 1) * FLAGS_PAGE_SIZE],
  );
  return { flags, total, page: safePage };
}

export async function getFlagByKey(projectId: string, key: string): Promise<FlagRow | undefined> {
  const [flag] = await query<FlagRow>(
    `select ${columns} from flags f where f.project_id = $1 and lower(f.key) = lower($2)`,
    [projectId, key],
  );
  return flag;
}

/** The few facts about a flag that checks need, or undefined when it does not exist. */
export async function getFlagBasics(
  id: string,
): Promise<{ id: string; name: string; variant: string; variations: string[] } | undefined> {
  const [flag] = await query<{ id: string; name: string; variant: string; variations: string[] }>(
    "select id, name, variant, variations from flags where id = $1",
    [id],
  );
  return flag;
}

/** Returns the new flag's id, or null when the project already has a flag with this key (any case). */
export async function insertFlag(input: {
  projectId: string;
  key: string;
  name: string;
  description: string;
  variant: string;
  variations: string[];
  maintainer: string;
  createdBy: string;
}): Promise<string | null> {
  try {
    const [row] = await query<{ id: string }>(
      `insert into flags (project_id, key, name, description, variant, variations, maintainer, created_by)
       values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8) returning id`,
      [
        input.projectId,
        input.key,
        input.name,
        input.description,
        input.variant,
        JSON.stringify(input.variations),
        input.maintainer,
        input.createdBy,
      ],
    );
    return row.id;
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}

/** Saves a flag's editable details (its key never changes). Returns false when the flag does not exist. */
export async function updateFlagDetails(
  id: string,
  details: { name: string; description: string; tags: string[]; maintainer: string },
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    `update flags set name = $2, description = $3, tags = $4, maintainer = $5 where id = $1 returning id`,
    [id, details.name, details.description, details.tags, details.maintainer],
  );
  return rows.length > 0;
}

/** Switches a flag on or off. Returns false when the flag does not exist. */
export async function setFlagEnabled(id: string, enabled: boolean): Promise<boolean> {
  const rows = await query<{ id: string }>("update flags set enabled = $2 where id = $1 returning id", [id, enabled]);
  return rows.length > 0;
}

/**
 * Saves how a flag is served in several environments of its own project, all together or not at
 * all. Returns false when the flag does not exist or an environment belongs to another project.
 */
export async function saveFlagTargeting(flagId: string, changes: TargetingChange[]): Promise<boolean> {
  try {
    await transaction(async (run) => {
      for (const change of changes) {
        const saved = await run(
          `insert into flag_environment_states (flag_id, environment_id, enabled, percentage, rules)
           select f.id, e.id, $3, $4, $5::jsonb
             from flags f join environments e on e.project_id = f.project_id
            where f.id = $1 and e.id = $2
           on conflict (flag_id, environment_id)
           do update set enabled = excluded.enabled, percentage = excluded.percentage, rules = excluded.rules
           returning flag_id`,
          [flagId, change.environmentId, change.enabled, change.percentage, JSON.stringify(change.rules)],
        );
        if (saved.length === 0) throw new NotFoundInTransaction();
      }
    });
    return true;
  } catch (error) {
    if (error instanceof NotFoundInTransaction) return false;
    throw error;
  }
}

class NotFoundInTransaction extends Error {}

/** Deletes a flag only when its name was typed exactly. */
export const deleteFlagById = (id: string, confirmName: string) => deleteByIdAndName("flags", id, confirmName);
