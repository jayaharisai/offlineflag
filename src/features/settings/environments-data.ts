import type { EnvironmentRecord } from "@/features/environments/environment-store";
import type { EnvironmentOption } from "@/features/environments/environment-types";

export type EnvironmentRow = EnvironmentOption & {
  /** Unique within its project; never changes. */
  key: string;
  description: string;
  flags: number;
};

/** Every flag of a project exists in each of its environments, so each row shows the project's flag count. */
export function getEnvironmentRows(
  environments: EnvironmentRecord[],
  projectId: string,
  flagCount: number,
): EnvironmentRow[] {
  return environments
    .filter((environment) => environment.projectId === projectId)
    .map((environment) => ({
      id: environment.id,
      label: environment.name,
      color: environment.color,
      key: environment.key,
      description: environment.description,
      flags: flagCount,
    }));
}
