import { logOutTempAdmin } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/current-user";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { listAuditEvents } from "@/features/audit/audit-store";
import { getAuditRows } from "@/features/settings/audit-data";
import { listAccounts } from "@/features/accounts/account-store";
import { listAccessKeysForProject } from "@/features/access-keys/access-key-store";
import { listEnvironmentsForProject } from "@/features/environments/environment-store";
import { emptyProfile, getProfile } from "@/features/profile/profile-store";
import { listProjects } from "@/features/projects/project-store";
import { getWorkspaceSelection } from "@/features/workspaces/workspaces";
import { SettingsView } from "@/features/settings/SettingsView";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  // Settings shows the account and project chosen in the sidebar, and loads only their data.
  const { projectId, workspaceId } = await getWorkspaceSelection();
  // An unreachable database shows empty tables instead of an error page.
  const accounts = await listAccounts().catch(() => []);
  const projects = workspaceId ? await listProjects(workspaceId).catch(() => []) : [];
  const environments = projectId ? await listEnvironmentsForProject(projectId).catch(() => []) : [];
  const initialProfile = await getProfile(getCurrentUser().email).catch(() => emptyProfile);
  const accessKeys = projectId ? await listAccessKeysForProject(projectId).catch(() => []) : [];

  // The audit log can be long, so it is only loaded when its tab is the one being shown.
  const auditRows = tab === "audit-log" ? getAuditRows(await listAuditEvents().catch(() => [])) : null;

  return (
    <SettingsView
      auditRows={auditRows}
      accessKeys={accessKeys}
      accounts={accounts}
      environments={environments}
      email={getCurrentUser().email}
      initialProfile={initialProfile}
      initialTab={tab}
      profileActions={
        <form action={logOutTempAdmin}>
          <SecondaryButton type="submit">Log out</SecondaryButton>
        </form>
      }
      projects={projects}
    />
  );
}
