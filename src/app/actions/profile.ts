"use server";

import { revalidatePath } from "next/cache";
import { DATABASE_DOWN_MESSAGE, rateLimitMessage } from "@/lib/actions/action-result";
import { recordAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasTempAdminSession } from "@/lib/auth/temp-admin-session";
import { logger } from "@/lib/logger";
import { validateProfileInput } from "@/lib/security/profile-input-security";
import { isAvatarId } from "@/components/ui/avatar";
import { saveProfile, saveProfileAvatar } from "@/features/profile/profile-store";

/** Saves the profile fields (called automatically while the user types). */
export async function saveProfileDetails(
  username: string,
  organizationName: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to edit your profile." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  const result = validateProfileInput(username, organizationName);
  if (!result.valid) return { ok: false, message: result.message };

  try {
    await saveProfile(getCurrentUser().email, result.value);
  } catch (error) {
    logger.error("could not save the profile", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
  revalidatePath("/dashboard", "layout");
  await recordAudit({ action: "profile.updated", targetType: "profile", details: { username: result.value.username } });
  return { ok: true };
}

/** Saves the avatar picked in Settings → Profile; only the known choices are accepted. */
export async function saveAvatar(avatar: unknown): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to edit your profile." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };
  if (!isAvatarId(avatar)) return { ok: false, message: "Choose one of the avatars shown." };

  try {
    await saveProfileAvatar(getCurrentUser().email, avatar);
  } catch (error) {
    logger.error("could not save the avatar", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
  revalidatePath("/dashboard", "layout");
  await recordAudit({ action: "profile.updated", targetType: "profile", details: { avatar } });
  return { ok: true };
}
