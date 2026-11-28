import type { ProjectRecord } from "@/features/projects/project-store";
import type { AccountRow } from "./accounts-data";

export type ProjectRow = {
  id: string;
  /** Unique within its account; never changes. */
  key: string;
  name: string;
  tags: string[];
  accountId: string;
  account: string;
  environments: number;
  accessKeys: number;
  flags: number;
};

export function getProjectRows(projects: ProjectRecord[], accounts: AccountRow[]): ProjectRow[] {
  return projects.flatMap((project) => {
    const account = accounts.find((candidate) => candidate.id === project.accountId);
    if (!account) return [];
    return {
      id: project.id,
      key: project.key,
      name: project.name,
      tags: project.tags,
      accountId: account.id,
      account: account.name,
      environments: project.environments,
      accessKeys: project.accessKeys,
      flags: project.flags,
    };
  });
}
