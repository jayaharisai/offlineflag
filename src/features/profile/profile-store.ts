import { isAvatarId, type AvatarId } from "@/components/ui/avatar";
import { query } from "@/lib/db/postgres";

export type Profile = { username: string; organizationName: string; avatar: AvatarId };

export const emptyProfile: Profile = { username: "", organizationName: "", avatar: "initial" };

/** The saved profile of a user, or an empty one when nothing was saved yet. */
export async function getProfile(userKey: string): Promise<Profile> {
  const [row] = await query<{ username: string; organizationName: string; avatar: string }>(
    `select username, organization_name as "organizationName", avatar from profiles where user_key = $1`,
    [userKey],
  );
  if (!row) return emptyProfile;
  // A value written by an older version (or by hand) falls back to the initial.
  return { ...row, avatar: isAvatarId(row.avatar) ? row.avatar : "initial" };
}

export async function saveProfileAvatar(userKey: string, avatar: AvatarId): Promise<void> {
  await query(
    `insert into profiles (user_key, avatar, updated_at)
     values ($1, $2, now())
     on conflict (user_key)
     do update set avatar = excluded.avatar, updated_at = now()`,
    [userKey, avatar],
  );
}

export async function saveProfile(userKey: string, profile: Omit<Profile, "avatar">): Promise<void> {
  await query(
    `insert into profiles (user_key, username, organization_name, updated_at)
     values ($1, $2, $3, now())
     on conflict (user_key)
     do update set username = excluded.username, organization_name = excluded.organization_name, updated_at = now()`,
    [userKey, profile.username, profile.organizationName],
  );
}
