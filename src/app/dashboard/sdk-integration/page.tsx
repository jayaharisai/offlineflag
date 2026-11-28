import Link from "next/link";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { listAccessKeysForProject } from "@/features/access-keys/access-key-store";
import { listEnvironmentsForProject } from "@/features/environments/environment-store";
import { SdkSetup } from "@/features/sdk/SdkSetup";
import { getWorkspaces, getWorkspaceSelection } from "@/features/workspaces/workspaces";
import styles from "./page.module.css";

export default async function SdkIntegrationPage() {
  // The setup is for the project chosen in the sidebar: its environments and access keys.
  const { projectId, workspaceId } = await getWorkspaceSelection();
  const workspaces = await getWorkspaces();
  const projectName =
    workspaces.find((workspace) => workspace.id === workspaceId)?.projects.find((project) => project.value === projectId)
      ?.label ?? "";

  const [environments, accessKeys] = projectId
    ? await Promise.all([
        listEnvironmentsForProject(projectId).catch(() => []),
        listAccessKeysForProject(projectId).catch(() => []),
      ])
    : [[], []];

  // The most recently used key tells us an app has connected.
  const used = accessKeys
    .filter((accessKey) => accessKey.lastUsedAt !== null)
    .sort((a, b) => (b.lastUsedAt ?? "").localeCompare(a.lastUsedAt ?? ""))[0];

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Typography as="h1" variant="title">
          Install Offlineflag in your app
        </Typography>
        <Typography as="p" className={styles.intro} variant="description">
          Pick your language, create an access key and add a few lines of code. Offlineflag serves your
          flags over a simple HTTP API.{" "}
          <Link className={typographyClasses.linkText} href="/dashboard/help#sdk">
            Read the API guide
          </Link>
        </Typography>
      </header>
      {projectId ? (
        <SdkSetup
          accessKeyCount={accessKeys.length}
          environments={environments.map((environment) => ({ key: environment.key, label: environment.name }))}
          lastUsed={used?.lastUsedAt ? { at: used.lastUsedAt, keyName: used.name } : null}
          projectName={projectName}
        />
      ) : (
        <Typography as="p" variant="description">
          Create an account and a project first; the setup is for the project chosen in the sidebar.{" "}
          <Link className={typographyClasses.linkText} href="/dashboard/settings?tab=accounts">
            Open Settings
          </Link>
        </Typography>
      )}
    </div>
  );
}
