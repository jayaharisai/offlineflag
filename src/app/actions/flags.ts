"use server";

import { revalidatePath } from "next/cache";
import {
  DATABASE_DOWN_MESSAGE,
  enforceRateLimit,
  failure,
  isUuid,
  rateLimitMessage,
  runDelete,
  runSafely,
  type FormActionState,
} from "@/lib/actions/action-result";
import { recordAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/current-user";
import { logger } from "@/lib/logger";
import { hasTempAdminSession } from "@/lib/auth/temp-admin-session";
import { validateFlagDetails } from "@/lib/security/flag-details-input-security";
import { validateFlagInput } from "@/lib/security/flag-input-security";
import { validateTargetingChanges } from "@/lib/security/targeting-input-security";
import { serveOptions } from "@/features/flags/targeting-types";
import { getCreateFlagBlocker, getWorkspaceSelection } from "@/features/workspaces/workspaces";
import { saveFlagTableLayout } from "@/features/flags/flag-layout-store";
import {
  deleteFlagById,
  insertFlag,
  setFlagEnabled,
  getFlagBasics,
  saveFlagTargeting,
  updateFlagDetails,
} from "@/features/flags/flag-store";

export async function createFlag(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to create flags.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const blocker = await getCreateFlagBlocker();
  if (blocker) return failure(blocker);

  const result = validateFlagInput(formData);
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  // The flag goes into the project chosen in the sidebar; the server reads that choice itself.
  const { projectId } = await getWorkspaceSelection();
  const user = getCurrentUser();

  return runSafely(async () => {
    const id = await insertFlag({
      projectId,
      ...result.value,
      maintainer: user.name,
      createdBy: user.name,
    });
    if (!id) return failure("", { key: "This project already has a flag with this key." });
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "flag.created", targetType: "flag", targetId: id, details: { key: result.value.key, projectId } });
    return { errors: {}, message: "", savedId: id };
  }, "Project not found.");
}

export async function deleteFlag(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return runDelete(formData, {
    noun: "flag",
    remove: deleteFlagById,
    revalidate: ["/dashboard", "layout"],
  });
}

const MAX_LAYOUT_ENVIRONMENTS = 50;

/** Remembers which environment columns the user chose for a project, and their order. */
export async function saveFlagTableColumns(
  projectId: string,
  environmentIds: string[],
): Promise<SimpleResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to save the table layout." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  if (
    !isUuid(projectId) ||
    !Array.isArray(environmentIds) ||
    environmentIds.length > MAX_LAYOUT_ENVIRONMENTS ||
    !environmentIds.every(isUuid)
  ) {
    return { ok: false, message: "Could not save the table layout." };
  }

  try {
    const saved = await saveFlagTableLayout(getCurrentUser().email, projectId, [...new Set(environmentIds)]);
    return saved ? { ok: true } : { ok: false, message: "Project not found." };
  } catch {
    return { ok: false, message: "Could not save the table layout." };
  }
}

type SimpleResult = { ok: true } | { ok: false; message: string };

/** Switches a flag on or off. */
export async function setFlagStatus(flagId: string, enabled: boolean): Promise<SimpleResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to change the flag status." };
  if (!isUuid(flagId) || typeof enabled !== "boolean") return { ok: false, message: "Flag not found." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  try {
    if (!(await setFlagEnabled(flagId, enabled))) return { ok: false, message: "Flag not found." };
  } catch (error) {
    logger.error("could not change a flag status", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
  revalidatePath("/dashboard", "layout");
  await recordAudit({ action: enabled ? "flag.enabled" : "flag.disabled", targetType: "flag", targetId: flagId });
  return { ok: true };
}

/** Saves a flag's name, description, tags and maintainer (called automatically while the user types). */
export async function saveFlagDetails(flagId: string, details: unknown): Promise<SimpleResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to edit flags." };
  if (!isUuid(flagId)) return { ok: false, message: "Flag not found." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  const checked = validateFlagDetails(details);
  if (!checked.valid) return { ok: false, message: checked.message };

  try {
    if (!(await updateFlagDetails(flagId, checked.value))) return { ok: false, message: "Flag not found." };
  } catch (error) {
    logger.error("could not save flag details", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
  revalidatePath("/dashboard", "layout");
  await recordAudit({ action: "flag.updated", targetType: "flag", targetId: flagId, details: { name: checked.value.name } });
  return { ok: true };
}

/**
 * Saves how a flag is served in one or more environments (status, rollout and rules), all together
 * or not at all. Called by Review & Save and by Release.
 */
export async function saveFlagTargetingChanges(flagId: string, changes: unknown): Promise<SimpleResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to change the flag." };
  if (!isUuid(flagId)) return { ok: false, message: "Flag not found." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  try {
    const flag = await getFlagBasics(flagId);
    if (!flag) return { ok: false, message: "Flag not found." };

    const checked = validateTargetingChanges(changes, serveOptions(flag));
    if (!checked.valid) return { ok: false, message: checked.message };

    if (!(await saveFlagTargeting(flagId, checked.value))) {
      return { ok: false, message: "Flag or environment not found." };
    }
    revalidatePath("/dashboard", "layout");
    await recordAudit({
      action: "flag.targeting_saved",
      targetType: "flag",
      targetId: flagId,
      details: {
        name: flag.name,
        environments: checked.value.map((change) => ({
          environmentId: change.environmentId,
          enabled: change.enabled,
          percentage: change.percentage,
          rules: change.rules.length,
        })),
      },
    });
    return { ok: true };
  } catch (error) {
    logger.error("could not save flag targeting", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
}
