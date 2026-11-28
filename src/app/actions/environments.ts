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
import { validateEnvironmentInput } from "@/lib/security/environment-input-security";
import {
  deleteEnvironmentById,
  insertEnvironment,
  updateEnvironmentById,
} from "@/features/environments/environment-store";

export async function createEnvironment(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to create environments.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const projectId = formData.get("projectId");
  if (!isUuid(projectId)) return failure("Choose a project for the environment.");

  const result = validateEnvironmentInput(formData);
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const environment = await insertEnvironment({ projectId, ...result.value });
    if (!environment) {
      return failure("", { name: "This project already has an environment with this name." });
    }
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "environment.created", targetType: "environment", targetId: environment.id, details: { name: environment.name, projectId } });
    return { errors: {}, message: "", savedId: environment.id };
  }, "Project not found.");
}

export async function updateEnvironment(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  if (!(await hasTempAdminSession())) return failure("Sign in to edit environments.");
  const limited = await enforceRateLimit("mutation");
  if (limited) return limited;

  const id = formData.get("id");
  if (!isUuid(id)) return failure("Environment not found.");

  const result = validateEnvironmentInput(formData);
  if (!result.valid) return failure("Check the fields marked below.", result.errors);

  return runSafely(async () => {
    const updated = await updateEnvironmentById(id, { name: result.value.name, description: result.value.description });
    if (updated === "not-found") return failure("Environment not found.");
    if (updated === "duplicate-name") {
      return failure("", { name: "This project already has an environment with this name." });
    }
    revalidatePath("/dashboard", "layout");
    await recordAudit({ action: "environment.updated", targetType: "environment", targetId: updated.id, details: { name: updated.name } });
    return { errors: {}, message: "", savedId: updated.id };
  });
}

export async function deleteEnvironment(
  _previousState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  return runDelete(formData, {
    noun: "environment",
    remove: deleteEnvironmentById,
    revalidate: ["/dashboard", "layout"],
  });
}
