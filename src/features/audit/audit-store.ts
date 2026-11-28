import { query } from "@/lib/db/postgres";

export type AuditEventRecord = {
  id: string;
  /** ISO timestamp (UTC). */
  at: string;
  actor: string;
  /** For example "project.deleted". */
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, unknown>;
};

/** The most recent audit events, newest first. */
export async function listAuditEvents(limit = 500): Promise<AuditEventRecord[]> {
  return query<AuditEventRecord>(
    `select id::text, to_char(at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at,
            actor, action, target_type as "targetType", target_id as "targetId", details
       from audit_events order by at desc, id desc limit $1`,
    [Math.min(Math.max(1, Math.trunc(limit)), 500)],
  );
}
