import { deleteByIdAndName, query } from "@/lib/db/postgres";
import { MAX_ACCESS_KEYS_PER_PROJECT, type AccessKeyRecord, type AccessKeyScope } from "./access-key-types";

const columns = `id, project_id as "projectId", name, description, key_prefix as prefix,
  to_char(created_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "createdAt",
  to_char(last_used_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as "lastUsedAt", scopes`;

/** The access keys of one project, newest first. */
export async function listAccessKeysForProject(projectId: string): Promise<AccessKeyRecord[]> {
  return query<AccessKeyRecord>(
    `select ${columns} from access_keys where project_id = $1 order by created_at desc limit 100`,
    [projectId],
  );
}

/** Returns the new key's id, or null when the project already has the maximum number of keys. */
export async function insertAccessKey(input: {
  projectId: string;
  name: string;
  prefix: string;
  hash: string;
}): Promise<string | null> {
  const [row] = await query<{ id: string }>(
    `insert into access_keys (project_id, name, key_prefix, key_hash)
     select $1, $2, $3, $4
      where (select count(*) from access_keys where project_id = $1) < ${MAX_ACCESS_KEYS_PER_PROJECT}
     returning id`,
    [input.projectId, input.name, input.prefix, input.hash],
  );
  return row?.id ?? null;
}

/** Returns false when the key no longer exists. */
export async function updateAccessKeyDetails(
  id: string,
  details: { name: string; description: string; scopes?: AccessKeyScope[] },
): Promise<boolean> {
  const rows = await query<{ id: string }>(
    "update access_keys set name = $2, description = $3, scopes = coalesce($4::text[], scopes) where id = $1 returning id",
    [id, details.name, details.description, details.scopes ?? null],
  );
  return rows.length > 0;
}

/** Deletes (revokes) a key only when its name was typed exactly. */
export const deleteAccessKeyById = (id: string, confirmName: string) =>
  deleteByIdAndName("access_keys", id, confirmName);
