"use server";

import { revalidatePath } from "next/cache";
import {
  enforceRateLimit,
  failure,
  isUuid,
  runDelete,
  runSafely,
  type FormActionState,
} from "@/lib/actions/action-result";
import { recordAudit } from "@/lib/audit";
import { hasTempAdminSession } from "@/lib/auth/temp-admin-session";
import { validateSettingsInput } from "@/lib/security/settings-input-security";
import { deleteAccountById, insertAccount, updateAccountById } from "@/features/accounts/account-store";

export async function createAccount(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to create accounts.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const result = validateSettingsInput(formData, { requireKey: true });
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const account = await insertAccount(result.value);
    if (!account) return failure("", { key: "An account with this key already exists." });
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "account.created", targetType: "account", targetId: account.id, details: { name: account.name, key: account.key } });
    return { errors: {}, message: "", savedId: account.id };
  });
}

export async function updateAccount(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to edit accounts.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const id = formData.get("id");
  if (!isUuid(id)) return failure("Account not found.");

  const result = validateSettingsInput(formData, { requireKey: false });
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const account = await updateAccountById(id, result.value);
    if (!account) return failure("Account not found.");
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "account.updated", targetType: "account", targetId: account.id, details: { name: account.name } });
    return { errors: {}, message: "", savedId: account.id };
  });
}

export async function deleteAccount(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return runDelete(formData, {
    noun: "account",
    remove: deleteAccountById,
    blockedMessage: "Delete this account's projects, with their environments, access keys and flags, first.",
    revalidate: ["/dashboard", "layout"],
  });
}
