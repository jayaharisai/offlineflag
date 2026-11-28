import { deleteByIdAndName, isUniqueViolation, query } from "@/lib/db/postgres";
import { environmentColorPalette } from "./environment-types";

export type EnvironmentRecord = {
  id: string;
  projectId: string;
  key: string;
  name: string;
  description: string;
  color: string;
};

const columns = "id, project_id as \"projectId\", key, name, description, color";

/** The environments of one project, oldest first. */
export async function listEnvironmentsForProject(projectId: string): Promise<EnvironmentRecord[]> {
  return query<EnvironmentRecord>(
    `select ${columns} from environments where project_id = $1 order by created_at asc limit 200`,
    [projectId],
  );
}

/** Returns the new environment, or null when the project already has one with this key. */
export async function insertEnvironment(input: {
  projectId: string;
  key: string;
  name: string;
  description: string;
}): Promise<EnvironmentRecord | null> {
  const [{ count }] = await query<{ count: number }>(
    "select count(*)::int as count from environments where project_id = $1",
    [input.projectId],
  );
  try {
    const [row] = await query<EnvironmentRecord>(
      `insert into environments (project_id, key, name, description, color)
       values ($1, $2, $3, $4, $5) returning ${columns}`,
      [input.projectId, input.key, input.name, input.description, environmentColorPalette[count % environmentColorPalette.length]],
    );
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) return null;
    throw error;
  }
}

export type UpdateEnvironmentResult = EnvironmentRecord | "not-found" | "duplicate-name";

/** Renames an environment and changes its description. Its key never changes; names stay unique within a project. */
export async function updateEnvironmentById(
  id: string,
  input: { name: string; description: string },
): Promise<UpdateEnvironmentResult> {
  const [row] = await query<EnvironmentRecord>(
    `update environments e set name = $2, description = $3
      where e.id = $1
        and not exists (
          select 1 from environments other
           where other.project_id = e.project_id and lower(other.name) = lower($2) and other.id <> e.id
        )
      returning ${columns}`,
    [id, input.name, input.description],
  );
  if (row) return row;
  const [exists] = await query<{ id: string }>("select id from environments where id = $1", [id]);
  return exists ? "duplicate-name" : "not-found";
}

/** Deletes an environment only when its name was typed exactly. */
export const deleteEnvironmentById = (id: string, confirmName: string) =>
  deleteByIdAndName("environments", id, confirmName);
