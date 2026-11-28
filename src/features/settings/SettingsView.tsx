"use client";

import type { ReactNode } from "react";
import { DropDown } from "@/components/ui/drop-down";
import { TabPanel, Tabs } from "@/components/ui/tabs";
import { Typography } from "@/components/ui/typography";
import { useQueryTab } from "@/hooks/useQueryTab";
import { AccessKeysTable } from "./AccessKeysTable";
import { AccountsTable } from "./AccountsTable";
import { AuditLogTable } from "./AuditLogTable";
import type { AuditRow } from "./audit-data";
import { EnvironmentsTable } from "./EnvironmentsTable";
import { ProfileForm } from "./ProfileForm";
import { ProjectsTable } from "./ProjectsTable";
import { useWorkspaceSelection } from "@/features/workspaces/WorkspaceSelectionProvider";
import type { AccountRow } from "./accounts-data";
import type { AccessKeyRecord } from "@/features/access-keys/access-key-types";
import type { EnvironmentRecord } from "@/features/environments/environment-store";
import type { ProjectRecord } from "@/features/projects/project-store";
import type { Profile } from "@/features/profile/profile-store";
import { getProjectRows } from "./projects-data";
import styles from "./SettingsView.module.css";

const settingsTabIds = [
  "profile",
  "accounts",
  "projects",
  "environments",
  "access-keys",
  "audit-log",
] as const;

const settingsTabs = [
  { id: "profile", label: "Profile" },
  { id: "accounts", label: "Accounts" },
  { id: "projects", label: "Projects" },
  { id: "environments", label: "Environments" },
  { id: "access-keys", label: "Access keys" },
  { id: "audit-log", label: "Audit log" },
];

export function SettingsView({
  profileActions,
  initialTab,
  email,
  initialProfile,
  accounts,
  projects,
  environments,
  accessKeys,
  auditRows,
}: {
  profileActions?: ReactNode;
  initialTab?: string;
  email: string;
  initialProfile: Profile;
  /** Every account. */
  accounts: AccountRow[];
  /** The projects of the selected account. */
  projects: ProjectRecord[];
  /** The environments of the selected project. */
  environments: EnvironmentRecord[];
  /** The access keys of the selected project. */
  accessKeys: AccessKeyRecord[];
  /** Recent audit events; null until the page has reloaded with the Audit log tab open. */
  auditRows: AuditRow[] | null;
}) {
  const [activeTab, setActiveTab] = useQueryTab(settingsTabIds, initialTab, "profile");
  // The account and project are the same ones the sidebar shows; changing either here changes both.
  const { changeSelection, selection, workspaces } = useWorkspaceSelection();
  const accountId = selection.workspaceId;
  const projectId = selection.projectId;
  const accountOptions = workspaces.map((workspace) => ({
    value: workspace.id,
    label: workspace.label,
    icon: "/icons/folders.svg",
  }));
  const projectOptions = (workspaces.find((workspace) => workspace.id === accountId)?.projects ?? []).map(
    (project) => ({ ...project, icon: project.icon ?? "/icons/projects.svg" }),
  );

  const changeAccount = (nextAccountId: string) => {
    const nextWorkspace = workspaces.find((workspace) => workspace.id === nextAccountId);
    changeSelection({ workspaceId: nextAccountId, projectId: nextWorkspace?.projects[0]?.value ?? "" });
  };

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <Typography as="h1" variant="title">Settings</Typography>
        {activeTab === "projects" || activeTab === "environments" || activeTab === "access-keys" ? (
          <>
            <Typography as="span" className={styles.separator} variant="title">/</Typography>
            <DropDown
              hideLabel
              label="Account"
              onChange={changeAccount}
              options={accountOptions}
              value={accountId}
              width="15rem"
            />
            <Typography as="span" className={styles.separator} variant="title">/</Typography>
            {activeTab === "environments" || activeTab === "access-keys" ? (
              <>
                <DropDown
                  hideLabel
                  label="Project"
                  onChange={(nextProjectId) => changeSelection({ workspaceId: accountId, projectId: nextProjectId })}
                  options={projectOptions}
                  value={projectId}
                  width="15rem"
                />
                <Typography as="span" className={styles.separator} variant="title">/</Typography>
                <Typography as="span" variant="title">
                  {activeTab === "access-keys" ? "All access keys" : "All environments"}
                </Typography>
              </>
            ) : (
              <Typography as="span" variant="title">All projects</Typography>
            )}
          </>
        ) : null}
      </div>

      <Tabs
        activeId={activeTab}
        aria-label="Settings sections"
        idPrefix="settings"
        items={settingsTabs}
        onChange={(id) => setActiveTab(id as (typeof settingsTabIds)[number])}
      />

      <TabPanel activeId={activeTab} idPrefix="settings" tabIds={settingsTabIds}>
        {activeTab === "profile" ? (
          <div className={styles.profile}>
            <ProfileForm email={email} initialProfile={initialProfile} />
            {profileActions}
          </div>
        ) : null}
        {activeTab === "accounts" ? <AccountsTable
            accounts={accounts}
            onSelectAccount={(id) => {
              changeAccount(id);
              setActiveTab("projects");
            }}
          /> : null}
        {activeTab === "projects" ? <ProjectsTable
            accountId={accountId}
            projectRows={getProjectRows(projects, accounts)}
            onSelectProject={(row) => {
              changeSelection({ workspaceId: row.accountId, projectId: row.id });
              setActiveTab("environments");
            }}
          /> : null}
        {activeTab === "environments" ? (
          <EnvironmentsTable
            environments={environments}
            flagCount={projects.find((project) => project.id === projectId)?.flags ?? 0}
            projectId={projectId}
          />
        ) : null}
        {activeTab === "access-keys" ? (
          <AccessKeysTable accessKeys={accessKeys} projectId={projectId} />
        ) : null}
        {activeTab === "audit-log" ? <AuditLogTable rows={auditRows} /> : null}
      </TabPanel>
    </div>
  );
}
