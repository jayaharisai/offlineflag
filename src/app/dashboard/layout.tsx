import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardShell } from "@/features/dashboard/DashboardShell";
import { getCurrentUser } from "@/lib/auth/current-user";
import { emptyProfile, getProfile } from "@/features/profile/profile-store";
import { getWorkspaces, getWorkspaceSelection } from "@/features/workspaces/workspaces";
import { getTempAdminSessionExpiry } from "@/lib/auth/temp-admin-session";

// Accounts come from the database, so every dashboard page renders on request.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const sessionExpiresAt = await getTempAdminSessionExpiry();
  if (sessionExpiresAt === null) redirect("/signin");

  // The cookie is user-controlled: keep only short, well-formed menu item ids.
  const remembered = (await cookies()).get("offlineflag-menu-expanded")?.value;
  const initialExpandedMenuItemIds =
    remembered === undefined
      ? undefined
      : remembered
          .split(",")
          .filter((id) => /^[a-z0-9-]{1,40}$/u.test(id))
          .slice(0, 10);

  const currentUser = getCurrentUser();
  const profile = await getProfile(currentUser.email).catch(() => emptyProfile);

  return (
    <DashboardShell
      initialExpandedMenuItemIds={initialExpandedMenuItemIds}
      selection={await getWorkspaceSelection()}
      sessionExpiresAt={sessionExpiresAt}
      user={{ ...currentUser, name: profile.username || currentUser.name, avatar: profile.avatar }}
      workspaces={await getWorkspaces()}
    >
      {children}
    </DashboardShell>
  );
}
