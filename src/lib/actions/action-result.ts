import { revalidatePath } from "next/cache";
import { projectIdOf, recordAudit } from "@/lib/audit";
import { getCurrentUser } from "@/lib/auth/current-user";
import { hasTempAdminSession } from "@/lib/auth/temp-admin-session";
import { logger } from "@/lib/logger";
import { rateLimit, type RateLimitName } from "@/lib/security/rate-limit";
import type { DeleteOutcome } from "@/lib/db/postgres";
import type { FormActionState } from "./form-state";

export type { FormActionState };

export const failure = (message: string, errors: Record<string, string> = {}): FormActionState => ({
  errors,
  message,
});

export const DATABASE_DOWN_MESSAGE =
  "Could not reach the database. Make sure `docker compose up` is running.";

const uuidPattern = /^[0-9a-f-]{36}$/u;

/** Ids arrive from the browser, so check their shape before they reach a query. */
export const isUuid = (value: unknown): value is string =>
  typeof value === "string" && uuidPattern.test(value);

/** Postgres error code for a foreign key that points at nothing (for example a deleted project). */
const isForeignKeyViolation = (error: unknown) =>
  typeof error === "object" && error !== null && "code" in error && error.code === "23503";

/**
 * Runs the database part of an action. A missing parent row becomes `parentMissingMessage`;
 * anything else is treated as the database being unreachable, and the details stay on the server.
 */
export async function runSafely(
  save: () => Promise<FormActionState>,
  parentMissingMessage = "Not found.",
): Promise<FormActionState> {
  try {
    return await save();
  } catch (error) {
    if (isForeignKeyViolation(error)) return failure(parentMissingMessage);
    logger.error("database error in a server action", error);
    return failure(DATABASE_DOWN_MESSAGE);
  }
}

/**
 * Counts this call against the signed-in user's limit. Returns the message to send back when the
 * limit is used up, or null when the call may go ahead. Call it right after the session check.
 */
export async function enforceRateLimit(name: RateLimitName): Promise<FormActionState | null> {
  const message = await rateLimitMessage(name);
  return message ? failure(message) : null;
}

/** Same check for actions that answer with `{ ok, message }`: the message when over the limit, else null. */
export async function rateLimitMessage(name: RateLimitName): Promise<string | null> {
  const result = await rateLimit(name, getCurrentUser().email || "admin");
  if (result.allowed) return null;
  logger.warn("rate limit reached", { limit: name });
  return `Too many requests. Try again in ${result.retryAfterSeconds} seconds.`;
}

export type RunDeleteOptions = {
  /** Singular noun for messages, for example "project". */
  noun: string;
  /** Checks the id's shape; defaults to a UUID check. */
  isValidId?: (id: string) => boolean;
  remove: (id: string, confirmName: string) => Promise<DeleteOutcome> | DeleteOutcome;
  /** Shown when children still exist (the `blocked` outcome). */
  blockedMessage?: string;
  /** Page to refresh afterwards. */
  revalidate: Parameters<typeof revalidatePath>;
};

/**
 * The shared body of every delete action: checks the session, reads and validates the posted id and
 * typed name, deletes, and turns the outcome into a message. The type-the-name check is enforced
 * here on the server, not just in the dialog.
 */
export async function runDelete(formData: FormData, options: RunDeleteOptions): Promise<FormActionState> {
  const { noun, isValidId = isUuid, remove, blockedMessage, revalidate } = options;

  if (!(await hasTempAdminSession())) return failure(`Sign in to delete ${noun}s.`);
  const limited = await enforceRateLimit("destructive");
  if (limited) return limited;

  const id = formData.get("id");
  const confirmName = formData.get("confirmName");
  const label = noun.charAt(0).toUpperCase() + noun.slice(1);
  if (typeof id !== "string" || !isValidId(id)) return failure(`${label} not found.`);
  if (typeof confirmName !== "string") return failure(`Type the ${noun} name to confirm.`);

  return runSafely(async () => {
    const targetType = noun.replace(/\s+/gu, "_");
    // Looked up before deleting, because afterwards the row (and its project) is gone.
    const projectId = await projectIdOf(targetType, id);
    const outcome = await remove(id, confirmName);
    if (outcome === "not-found") return failure(`${label} not found.`);
    if (outcome === "name-mismatch") return failure("The name you typed does not match.");
    if (outcome === "blocked") return failure(blockedMessage ?? "Delete what is inside it first.");
    revalidatePath(...revalidate);
    await recordAudit({
      action: `${noun.replace(/\s+/gu, "_")}.deleted`,
      targetType,
      targetId: id,
      projectId,
      details: { name: confirmName },
    });
    return { errors: {}, message: "", savedId: id };
  });
}
