import { query } from "@/lib/db/postgres";

/**
 * The environment columns a user added to the flags table for one project, in order.
 * Environment ids that no longer exist (deleted or from another project) are dropped on both
 * read and write, so a stale layout can never break the table.
 */
export async function getFlagTableLayout(userKey: string, projectId: string): Promise<string[]> {
  const rows = await query<{ id: string }>(
    `select e.id
       from flag_table_layouts l
       cross join unnest(l.environment_ids) with ordinality as saved(id, position)
       join environments e on e.id = saved.id and e.project_id = l.project_id
      where l.user_key = $1 and l.project_id = $2
      order by saved.position`,
    [userKey, projectId],
  );
  return rows.map((row) => row.id);
}

/** Saves the layout. Returns false when the project does not exist. */
export async function saveFlagTableLayout(
  userKey: string,
  projectId: string,
  environmentIds: string[],
): Promise<boolean> {
  const [project] = await query<{ id: string }>("select id from projects where id = $1", [projectId]);
  if (!project) return false;

  // Keep only this project's environments, in the order the user chose.
  const valid = await query<{ id: string }>(
    `select e.id
       from unnest($2::uuid[]) with ordinality as chosen(id, position)
       join environments e on e.id = chosen.id and e.project_id = $1
      order by chosen.position`,
    [projectId, environmentIds],
  );
  await query(
    `insert into flag_table_layouts (user_key, project_id, environment_ids, updated_at)
     values ($1, $2, $3::uuid[], now())
     on conflict (user_key, project_id)
     do update set environment_ids = excluded.environment_ids, updated_at = now()`,
    [userKey, projectId, valid.map((row) => row.id)],
  );
  return true;
}
