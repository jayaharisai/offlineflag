import { deleteByIdAndName, isUniqueViolation, query } from "@/lib/db/postgres";

export type ProjectRecord = {
  id: string;
  accountId: string;
  key: string;
  name: string;
  tags: string[];
  /** What the project holds; all three must be deleted before the project can be. */
  environments: number;
  accessKeys: number;
  flags: number;
};

const columns = "id, account_id as \"accountId\", key, name, tags";

const countColumns = `${columns},
  (select count(*)::int from environments e where e.project_id = projects.id) as environments,
  (select count(*)::int from access_keys k where k.project_id = projects.id) as "accessKeys",
  (select count(*)::int from flags f where f.project_id = projects.id) as flags`;

/** All projects with their counts, or only those of one account. */
export async function listProjects(accountId?: string): Promise<ProjectRecord[]> {
  return query<ProjectRecord>(
    `select ${countColumns} from projects ${accountId ? "where account_id = $1" : ""} order by created_at desc limit 500`,
    accountId ? [accountId] : [],
  );
}

/** Returns the new project, or null when the account already has a project with this key. */
export async function insertProject(input: {
  accountId: string;
  key: string;
  name: string;
  tags: string[];
}): Promise<ProjectRecord | null> {
  try {
    const [row] = await query<ProjectRecord>(
      `insert into projects (account_id, key, name, tags) values ($1, $2, $3, $4)
       returning ${columns}, 0 as environments, 0 as "accessKeys", 0 as flags`,
      [input.accountId, input.key, input.name, input.tags],
    );
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}

/** The key and account never change. Returns null when the project does not exist. */
export async function updateProjectById(
  id: string,
  input: { name: string; tags: string[] },
): Promise<ProjectRecord | null> {
  const [row] = await query<ProjectRecord>(
    `update projects set name = $2, tags = $3 where id = $1 returning ${countColumns}`,
    [id, input.name, input.tags],
  );
  return row ?? null;
}

/** Deletes a project only when its name was typed exactly and it has no environments, access keys or flags. */
export const deleteProjectById = (id: string, confirmName: string) =>
  deleteByIdAndName(
    "projects",
    id,
    confirmName,
    `exists (select 1 from environments e where e.project_id = t.id)
       or exists (select 1 from access_keys k where k.project_id = t.id)
       or exists (select 1 from flags f where f.project_id = t.id)`,
  );
