import Link from "next/link";
import { notFound } from "next/navigation";
import { Typography } from "@/components/ui/typography";
import { FlagDetailsSideBar } from "@/features/flags/FlagDetailsSideBar";
import { FlagDetailsTabs } from "@/features/flags/FlagDetailsTabs";
import { FlagStatusProvider } from "@/features/flags/flag-status";
import { getFlagByKey } from "@/features/flags/flag-store";
import { listEnvironmentsForProject } from "@/features/environments/environment-store";
import { getWorkspaceSelection } from "@/features/workspaces/workspaces";
import styles from "./page.module.css";

export default async function FlagDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ flagKey: string }>;
  searchParams: Promise<{ tab?: string; panel?: string }>;
}) {
  const { flagKey } = await params;
  const { tab, panel } = await searchParams;
  // A flag belongs to a project, so look it up in the project chosen in the sidebar.
  const { projectId } = await getWorkspaceSelection();
  const flag = projectId ? await getFlagByKey(projectId, flagKey).catch(() => undefined) : undefined;
  if (!flag) notFound();

  const environments = projectId
    ? await listEnvironmentsForProject(projectId).catch(() => [])
    : [];

  return (
    <FlagStatusProvider flagId={flag.id} initialEnabled={flag.enabled} key={flag.id}>
    <div className={styles.layout}>
      <div className={styles.page}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
          <Link
            className={styles.flagsLink}
            href="/dashboard/flags"
            transitionTypes={["flag-detail-back"]}
          >
            <Typography as="span" variant="title">
              Flags
            </Typography>
          </Link>
          <Typography as="span" className={styles.separator} variant="title">
            /
          </Typography>
          <Typography as="h1" variant="title">
            {flag.name}
          </Typography>
        </nav>
        <FlagDetailsTabs
          flag={flag}
          environments={environments.map(({ id, name, color }) => ({ id, label: name, color }))}
          initialTab={tab}
        />
      </div>
      <div className={styles.sideBar}>
        <FlagDetailsSideBar flag={flag} initialPanel={panel} />
      </div>
    </div>
    </FlagStatusProvider>
  );
}
