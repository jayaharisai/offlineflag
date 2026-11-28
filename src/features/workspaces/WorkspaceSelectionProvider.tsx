"use client";

import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useState, useTransition, type ReactNode } from "react";
import type { SideMenuSelection, SideMenuWorkspace } from "@/components/ui/side-menu-bar";
import { writeCookie } from "@/lib/browser-cookie";
import { SELECTION_COOKIE, serializeSelection } from "./selection";

type WorkspaceSelectionValue = {
  workspaces: SideMenuWorkspace[];
  /** The account and project in use; the sidebar and Settings both show and change this. */
  selection: SideMenuSelection;
  changeSelection: (next: SideMenuSelection) => void;
};

const WorkspaceSelectionContext = createContext<WorkspaceSelectionValue | null>(null);

/**
 * Holds the selected account and project for the whole dashboard. A change shows at once, is
 * remembered in a cookie (server pages read it) and re-renders the page with that project's data.
 */
export function WorkspaceSelectionProvider({
  children,
  serverSelection,
  workspaces,
}: {
  children: ReactNode;
  /** The selection resolved on the server for this request. */
  serverSelection: SideMenuSelection;
  workspaces: SideMenuWorkspace[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, startTransition] = useTransition();
  const serverKey = serializeSelection(serverSelection);
  const [lastServerKey, setLastServerKey] = useState(serverKey);
  const [selection, setSelection] = useState(serverSelection);

  // When the server sends a different selection (after a refresh), follow it.
  if (serverKey !== lastServerKey) {
    setLastServerKey(serverKey);
    setSelection(serverSelection);
  }

  const changeSelection = (next: SideMenuSelection) => {
    setSelection(next);
    writeCookie(SELECTION_COOKIE, serializeSelection(next));
    startTransition(() => {
      // A flag belongs to one project, so leave its page when the project changes.
      if (pathname.startsWith("/dashboard/flags/")) router.push("/dashboard/flags");
      else router.refresh();
    });
  };

  return (
    <WorkspaceSelectionContext value={{ workspaces, selection, changeSelection }}>
      {children}
    </WorkspaceSelectionContext>
  );
}

export function useWorkspaceSelection(): WorkspaceSelectionValue {
  const context = useContext(WorkspaceSelectionContext);
  if (!context) throw new Error("useWorkspaceSelection must be used inside WorkspaceSelectionProvider.");
  return context;
}
