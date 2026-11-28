"use client";

import type { AvatarId } from "../avatar";
import { DropDown, type DropDownOption } from "../drop-down";
import { Menu, type MenuItem } from "../menu";
import { Typography } from "../typography";
import { UserCard } from "../user-card";
import styles from "./SideMenuBar.module.css";

export type SideMenuBarProps = {
  activeMenuItemId?: string;
  expandedMenuItemIds?: string[];
  onExpandedMenuItemsChange?: (expandedItemIds: string[]) => void;
  /** The chosen account and project (the project is empty when the account has none). */
  selection: SideMenuSelection;
  /** Called when the user picks another account or project. */
  onSelectionChange: (selection: SideMenuSelection) => void;
  /** Signed-in user shown in the card at the bottom. */
  user: { name: string; role: string; avatar?: AvatarId };
  workspaces: SideMenuWorkspace[];
};

export type SideMenuSelection = { workspaceId: string; projectId: string };

export type SideMenuWorkspace = {
  id: string;
  label: string;
  projects: DropDownOption[];
};

const menuItems: MenuItem[] = [
  {
    id: "sdk-integration",
    label: "SDK & Integration",
    icon: "/icons/sdk.svg",
    href: "/dashboard/sdk-integration",
  },
  {
    id: "feature-management",
    label: "Feature management",
    icon: "/icons/flag.svg",
    children: [
      {
        id: "flags",
        label: "Flags",
        icon: "/icons/flag.svg",
        href: "/dashboard/flags",
      },
    ],
  },
];

export function SideMenuBar({
  activeMenuItemId,
  expandedMenuItemIds,
  onExpandedMenuItemsChange,
  onSelectionChange,
  selection,
  user,
  workspaces,
}: SideMenuBarProps) {
  const selectedWorkspace =
    workspaces.find((workspace) => workspace.id === selection.workspaceId) ?? workspaces[0];
  const projectOptions = (selectedWorkspace?.projects ?? []).map((project) => ({
    ...project,
    icon: project.icon ?? "/icons/projects.svg",
  }));
  const projectId = projectOptions.some((project) => project.value === selection.projectId)
    ? selection.projectId
    : (projectOptions[0]?.value ?? "");

  return (
    <aside aria-label="Workspace navigation" className={`of-dark ${styles.sidebar}`}>
      <div className={styles.brand}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          aria-hidden="true"
          className={styles.logo}
          src="/logo/logo.svg"
        />
        <Typography as="span" variant="logoText">
          Offlineflag
        </Typography>
      </div>

      <div className={styles.workspacePicker}>
        <DropDown
          hideLabel
          label="Workspace"
          name="workspace"
          onChange={(nextWorkspaceId) => {
            const nextWorkspace = workspaces.find((workspace) => workspace.id === nextWorkspaceId);
            onSelectionChange({
              workspaceId: nextWorkspaceId,
              projectId: nextWorkspace?.projects[0]?.value ?? "",
            });
          }}
          options={workspaces.map((workspace) => ({
            value: workspace.id,
            label: workspace.label,
            icon: "/icons/folders.svg",
          }))}
          value={selectedWorkspace?.id ?? ""}
        />
      </div>

      <div className={styles.projectPicker}>
        <DropDown
          hideLabel
          label="Project"
          name="project"
          onChange={(nextProjectId) => {
            if (selectedWorkspace) {
              onSelectionChange({ workspaceId: selectedWorkspace.id, projectId: nextProjectId });
            }
          }}
          options={projectOptions}
          value={projectId}
        />
      </div>

      <div className={styles.menuSection}>
        <Menu
          activeItemId={activeMenuItemId}
          defaultExpandedItemIds={expandedMenuItemIds}
          items={menuItems}
          onExpandedChange={onExpandedMenuItemsChange}
        />
      </div>

      <div className={styles.userCard}>
        <UserCard avatar={user.avatar} currentPageId={activeMenuItemId} name={user.name} role={user.role} />
      </div>
    </aside>
  );
}
