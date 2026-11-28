"use server";

import { revalidatePath } from "next/cache";
import {
  DATABASE_DOWN_MESSAGE,
  isUuid,
  rateLimitMessage,
  runDelete,
  type FormActionState,
} from "@/lib/actions/action-result";
import { recordAudit } from "@/lib/audit";
import { logger } from "@/lib/logger";
import { hasTempAdminSession } from "@/lib/auth/temp-admin-session";
import { generateAccessKey } from "@/lib/security/access-key-secret";
import { validateAccessKeyDetails } from "@/lib/security/access-key-input-security";
import { forgetAccessKeys } from "@/features/access-keys/access-key-auth";
import {
  deleteAccessKeyById,
  insertAccessKey,
  updateAccessKeyDetails,
} from "@/features/access-keys/access-key-store";
import {
  DEFAULT_ACCESS_KEY_NAME,
  MAX_ACCESS_KEYS_PER_PROJECT,
  type CreateAccessKeyResult,
  type SaveAccessKeyResult,
} from "@/features/access-keys/access-key-types";

/** Creates a key for a project. The full key is returned here once and is never stored. */
export async function createAccessKey(projectId: string): Promise<CreateAccessKeyResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to create access keys." };
  if (!isUuid(projectId)) return { ok: false, message: "Choose a project for the access key." };
  const limitMessage = await rateLimitMessage("accessKeyCreate");
  if (limitMessage) return { ok: false, message: limitMessage };

  try {
    const { key, prefix, hash } = generateAccessKey();
    const id = await insertAccessKey({ projectId, name: DEFAULT_ACCESS_KEY_NAME, prefix, hash });
    if (!id) {
      return {
        ok: false,
        message: `A project can have up to ${MAX_ACCESS_KEYS_PER_PROJECT} access keys. Delete one first.`,
      };
    }
    revalidatePath("/dashboard", "layout");
    // The key itself is never logged or audited, only that one was made.
    await recordAudit({ action: "access_key.created", targetType: "access_key", targetId: id, details: { projectId, prefix } });
    return { ok: true, accessKey: { id, key, name: DEFAULT_ACCESS_KEY_NAME, description: "" } };
  } catch (error) {
    // A missing project (foreign key) is a user-facing problem; anything else is the database.
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23503") {
      return { ok: false, message: "Project not found." };
    }
    logger.error("could not create an access key", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
}

/** Saves a key's name and description (called automatically while the user types). */
export async function updateAccessKey(
  id: string,
  name: string,
  description: string,
  canReadLogs?: boolean,
): Promise<SaveAccessKeyResult> {
  if (!(await hasTempAdminSession())) return { ok: false, message: "Sign in to edit access keys." };
  if (!isUuid(id)) return { ok: false, message: "Access key not found." };
  const limitMessage = await rateLimitMessage("mutation");
  if (limitMessage) return { ok: false, message: limitMessage };

  const details = validateAccessKeyDetails(name, description);
  if (!details.valid) return { ok: false, message: details.message };

  try {
    // Every key reads flags; reading logs is the one optional permission. Left alone when not sent.
    const scopes = typeof canReadLogs === "boolean" ? (canReadLogs ? (["flags:read", "logs:read"] as const) : (["flags:read"] as const)) : undefined;
    if (!(await updateAccessKeyDetails(id, { ...details.value, scopes: scopes && [...scopes] }))) {
      return { ok: false, message: "Access key not found." };
    }
    revalidatePath("/dashboard", "layout");
    forgetAccessKeys();
    await recordAudit({ action: "access_key.updated", targetType: "access_key", targetId: id, details: { name: details.value.name, ...(scopes ? { scopes: [...scopes] } : {}) } });
    return { ok: true };
  } catch (error) {
    logger.error("could not update an access key", error);
    return { ok: false, message: DATABASE_DOWN_MESSAGE };
  }
}

export async function deleteAccessKey(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return runDelete(formData, {
    noun: "access key",
    remove: async (id, confirmName) => {
      const outcome = await deleteAccessKeyById(id, confirmName);
      if (outcome === "deleted") forgetAccessKeys();
      return outcome;
    },
    revalidate: ["/dashboard", "layout"],
  });
}
