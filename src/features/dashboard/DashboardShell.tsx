"use client";

import type { AvatarId } from "@/components/ui/avatar";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { SideMenuBar, type SideMenuSelection, type SideMenuWorkspace } from "@/components/ui/side-menu-bar";
import {
  useWorkspaceSelection,
  WorkspaceSelectionProvider,
} from "@/features/workspaces/WorkspaceSelectionProvider";
import { writeCookie } from "@/lib/browser-cookie";
import { SessionExpiryGuard } from "@/features/dashboard/SessionExpiryGuard";
import { DashboardPageTransition } from "@/features/dashboard/DashboardPageTransition";
import styles from "./DashboardShell.module.css";

export type DashboardShellProps = {
  children: ReactNode;
  user: { name: string; role: string; avatar?: AvatarId };
  workspaces: SideMenuWorkspace[];
  /** The account and project shown in the sidebar, as resolved on the server. */
  selection: SideMenuSelection;
  /** When the signed-in session ends (ms since epoch); the tab signs out then. */
  sessionExpiresAt: number;
  /** Expanded menu groups remembered from the last visit; undefined on a first visit. */
  initialExpandedMenuItemIds?: string[];
};

const EXPANDED_COOKIE = "offlineflag-menu-expanded";

function rememberExpandedMenuItems(ids: string[]) {
  writeCookie(EXPANDED_COOKIE, ids.join(","));
}

/** The sidebar, wired to the selection shared with the rest of the dashboard. */
function Sidebar({
  activeMenuItemId,
  expandedMenuItemIds,
  user,
}: {
  activeMenuItemId: string;
  expandedMenuItemIds: string[];
  user: { name: string; role: string; avatar?: AvatarId };
}) {
  const { changeSelection, selection, workspaces } = useWorkspaceSelection();

  return (
    <SideMenuBar
      activeMenuItemId={activeMenuItemId}
      expandedMenuItemIds={expandedMenuItemIds}
      onExpandedMenuItemsChange={rememberExpandedMenuItems}
      onSelectionChange={changeSelection}
      selection={selection}
      user={user}
      workspaces={workspaces}
    />
  );
}

export function DashboardShell({
  children,
  initialExpandedMenuItemIds,
  selection,
  sessionExpiresAt,
  user,
  workspaces,
}: DashboardShellProps) {
  const pathname = usePathname();
  const activeMenuItemId = pathname.endsWith("/sdk-integration")
    ? "sdk-integration"
    : pathname.endsWith("/settings")
      ? "settings"
      : pathname.endsWith("/help")
        ? "help"
        : "flags";
  // Use the remembered state when there is one; otherwise open the group of the active page.
  const expandedMenuItemIds =
    initialExpandedMenuItemIds ??
    (activeMenuItemId === "flags" ? ["feature-management"] : []);

  return (
    <WorkspaceSelectionProvider serverSelection={selection} workspaces={workspaces}>
      <div className={styles.dashboard}>
        <SessionExpiryGuard expiresAt={sessionExpiresAt} />
        <Sidebar
          activeMenuItemId={activeMenuItemId}
          expandedMenuItemIds={expandedMenuItemIds}
          user={user}
        />
        <main className={styles.content}>
          <DashboardPageTransition routeKey={pathname}>{children}</DashboardPageTransition>
        </main>
      </div>
    </WorkspaceSelectionProvider>
  );
}
