import { Typography } from "@/components/ui/typography";
import { listAccessKeysForProject } from "@/features/access-keys/access-key-store";
import { FlagsSdkCard } from "@/features/flags/FlagsSdkCard";
import { CreateFlagButton } from "@/features/flags/CreateFlagButton";
import { FlagSearchBar } from "@/features/flags/FlagSearchBar";
import { DeleteFlagButton } from "@/features/flags/DeleteFlagButton";
import { FlagsViewProvider } from "@/features/flags/flags-view";
import { listEnvironmentsForProject } from "@/features/environments/environment-store";
import { getFlagTableLayout } from "@/features/flags/flag-layout-store";
import { FLAGS_PAGE_SIZE, listFlags } from "@/features/flags/flag-store";
import { FlagsPagination } from "@/features/flags/FlagsPagination";
import { FlagsTable } from "@/features/flags/FlagsTable";
import { getCurrentUser } from "@/lib/auth/current-user";
import { getCreateFlagBlocker, getWorkspaceSelection } from "@/features/workspaces/workspaces";
import styles from "./page.module.css";

export default async function FlagsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q, page: pageParam } = await searchParams;
  // The search and page come from the URL, which anyone can edit, so they are cleaned up first.
  const searchQuery = (q ?? "").slice(0, 200);
  const requestedPage = Number.parseInt(pageParam ?? "1", 10) || 1;
  // The page shows the flags and environments of the project chosen in the sidebar.
  const { projectId } = await getWorkspaceSelection();
  const { flags, total, page } = projectId
    ? await listFlags(projectId, { search: searchQuery, page: requestedPage }).catch(() => ({
        flags: [],
        total: 0,
        page: 1,
      }))
    : { flags: [], total: 0, page: 1 };
  const environments = projectId
    ? await listEnvironmentsForProject(projectId).catch(() => [])
    : [];
  // The banner says "connected" once any of this project's access keys has been used by an app.
  const connected = projectId
    ? (await listAccessKeysForProject(projectId).catch(() => [])).some((accessKey) => accessKey.lastUsedAt !== null)
    : false;
  // The columns this user added for this project last time, in their order.
  const savedColumnIds = projectId
    ? await getFlagTableLayout(getCurrentUser().email, projectId).catch(() => [])
    : [];

  return (
    <FlagsViewProvider flags={flags} searchQuery={searchQuery}>
      <div className={styles.page}>
        <div className={styles.headingRow}>
          <Typography as="h1" variant="title">
            Flags
          </Typography>
          <div className={styles.headingActions}>
            <DeleteFlagButton />
            <CreateFlagButton disabledReason={await getCreateFlagBlocker()} />
          </div>
        </div>
        <div className={styles.toolbar}>
          <FlagsSdkCard connected={connected} />
          <FlagSearchBar initialQuery={searchQuery} />
        </div>
        <FlagsTable
          initialEnvironmentIds={savedColumnIds}
          key={projectId}
          projectId={projectId}
          environments={environments.map(({ id, name, color }) => ({ id, label: name, color }))}
          hasProject={Boolean(projectId)}
        />
        <FlagsPagination page={page} pageSize={FLAGS_PAGE_SIZE} total={total} />
      </div>
    </FlagsViewProvider>
  );
}
