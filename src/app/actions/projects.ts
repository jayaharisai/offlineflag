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
import { deleteProjectById, insertProject, updateProjectById } from "@/features/projects/project-store";

export async function createProject(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to create projects.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const accountId = formData.get("accountId");
  if (!isUuid(accountId)) return failure("Choose an account for the project.");

  const result = validateSettingsInput(formData, { requireKey: true });
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const project = await insertProject({ accountId, ...result.value });
    if (!project) {
      return failure("", { key: "This account already has a project with this key." });
    }
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "project.created", targetType: "project", targetId: project.id, details: { name: project.name, accountId } });
    return { errors: {}, message: "", savedId: project.id };
  }, "Account not found.");
}

export async function updateProject(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to edit projects.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const id = formData.get("id");
  if (!isUuid(id)) return failure("Project not found.");

  const result = validateSettingsInput(formData, { requireKey: false });
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const project = await updateProjectById(id, result.value);
    if (!project) return failure("Project not found.");
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "project.updated", targetType: "project", targetId: project.id, details: { name: project.name } });
    return { errors: {}, message: "", savedId: project.id };
  });
}

export async function deleteProject(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return runDelete(formData, {
    noun: "project",
    remove: deleteProjectById,
    blockedMessage: "Delete this project's environments, access keys and flags first.",
    revalidate: ["/dashboard", "layout"],
  });
}
