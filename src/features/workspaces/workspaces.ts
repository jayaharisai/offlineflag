import { cache } from "react";
import { cookies } from "next/headers";
import type { SideMenuWorkspace } from "@/components/ui/side-menu-bar";
import { listAccounts } from "@/features/accounts/account-store";
import { listProjects } from "@/features/projects/project-store";
import { resolveSelection, SELECTION_COOKIE, type WorkspaceSelection } from "./selection";

/** Accounts and their projects. Cached per request so the layout and the page share one query. */
export const getWorkspaces = cache(async (): Promise<SideMenuWorkspace[]> => {
  try {
    const [accounts, projects] = await Promise.all([listAccounts(), listProjects()]);
    return accounts.map((account) => ({
      id: account.id,
      label: account.name,
      projects: projects
        .filter((project) => project.accountId === account.id)
        .map((project) => ({ value: project.id, label: project.name })),
    }));
  } catch {
    // The database is not running; show the app without accounts instead of failing.
    return [];
  }
});

/** Why flags cannot be created yet, or null when a project is selected in the sidebar. */
export async function getCreateFlagBlocker(): Promise<string | null> {
  const workspaces = await getWorkspaces();
  if (workspaces.length === 0) return "Create an account and a project to create flags.";
  const { projectId } = await getWorkspaceSelection();
  if (!projectId) return "Create a project in the selected account to create flags.";
  return null;
}

/** The account and project chosen in the sidebar (first ones when nothing valid is remembered). */
export async function getWorkspaceSelection(): Promise<WorkspaceSelection> {
  const workspaces = await getWorkspaces();
  const remembered = (await cookies()).get(SELECTION_COOKIE)?.value;
  return resolveSelection(workspaces, remembered);
}
