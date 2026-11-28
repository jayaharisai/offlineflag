import type { SideMenuWorkspace } from "@/components/ui/side-menu-bar";

/** Cookie that remembers the account and project chosen in the sidebar, so server pages can read it. */
export const SELECTION_COOKIE = "offlineflag-selected-project";

export type WorkspaceSelection = { workspaceId: string; projectId: string };

const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const cookiePattern = new RegExp(`^(${uuid}):(${uuid})?$`, "u");

export function serializeSelection({ workspaceId, projectId }: WorkspaceSelection) {
  return `${workspaceId}:${projectId}`;
}

/**
 * Turns the cookie value into a selection that exists. The cookie is user-controlled, so anything
 * malformed, deleted or mismatched falls back to the first account and its first project, which
 * is also what the sidebar shows without a cookie.
 */
export function resolveSelection(
  workspaces: SideMenuWorkspace[],
  cookieValue: string | undefined,
): WorkspaceSelection {
  const match = cookieValue ? cookiePattern.exec(cookieValue) : null;
  const workspace =
    workspaces.find((candidate) => candidate.id === match?.[1]) ?? workspaces[0];
  const project =
    workspace?.projects.find((candidate) => candidate.value === match?.[2]) ?? workspace?.projects[0];
  return { workspaceId: workspace?.id ?? "", projectId: project?.value ?? "" };
}
