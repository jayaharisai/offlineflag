import { getCurrentUser } from "@/lib/auth/current-user";
import { query } from "@/lib/db/postgres";
import { logger } from "@/lib/logger";

export type AuditEvent = {
  /** What happened, for example "project.deleted". */
  action: string;
  targetType?: string;
  targetId?: string;
  /** Extra facts worth keeping (names, counts). Never put secrets or keys here. */
  details?: Record<string, unknown>;
  /** Who did it; defaults to the signed-in user. */
  actor?: string;
  /** The project it belongs to. When omitted it is looked up from the target, when that still exists. */
  projectId?: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

const projectLookups: Record<string, string> = {
  flag: "select project_id as id from flags where id = $1",
  environment: "select project_id as id from environments where id = $1",
  access_key: "select project_id as id from access_keys where id = $1",
  project: "select id from projects where id = $1",
};

/** The project a target belongs to, or null when it has none (or no longer exists). Call before deleting. */
export async function projectIdOf(targetType: string, targetId: string): Promise<string | null> {
  const sql = projectLookups[targetType];
  if (!sql || !UUID.test(targetId)) return null;
  try {
    const [row] = await query<{ id: string }>(sql, [targetId]);
    return row?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Writes one line to the audit log. It is best effort: if the write fails the action still
 * succeeds, and the failure is logged, because losing an audit row must not undo real work.
 */
export async function recordAudit(event: AuditEvent): Promise<void> {
  try {
    const targetType = event.targetType ?? "";
    const targetId = event.targetId ?? "";
    const projectId = event.projectId !== undefined ? event.projectId : await projectIdOf(targetType, targetId);
    await query(
      `insert into audit_events (actor, action, target_type, target_id, project_id, flag_id, details)
       values ($1, $2, $3, $4, $5, $6, $7::jsonb)`,
      [
        event.actor ?? getCurrentUser().email,
        event.action,
        targetType,
        targetId,
        projectId,
        targetType === "flag" && UUID.test(targetId) ? targetId : null,
        JSON.stringify(event.details ?? {}),
      ],
    );
  } catch (error) {
    logger.error("could not write audit event", error, { action: event.action });
  }
}
