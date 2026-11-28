import type { AuditEventRecord } from "@/features/audit/audit-store";

export type AuditRow = {
  id: string;
  when: string;
  actor: string;
  /** "Project deleted" instead of "project.deleted". */
  action: string;
  /** The name or key of what was touched, when the event recorded one. */
  target: string;
  /** Extra facts in a short line. */
  details: string;
};

// A fixed locale and zone so the server and the browser print the same time.
const timeFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

const humanize = (action: string) => {
  const text = action.replace(/[._]/gu, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
};

/** Details that are worth showing; ids and counts are kept, the `name` is shown as the target instead. */
function summarizeDetails(details: Record<string, unknown>): string {
  return Object.entries(details)
    .filter(([name, value]) => name !== "name" && value !== null && value !== "" && typeof value !== "object")
    .map(([name, value]) => `${name}: ${String(value)}`)
    .join(", ");
}

export function getAuditRows(events: AuditEventRecord[]): AuditRow[] {
  return events.map((event) => ({
    id: event.id,
    when: `${timeFormat.format(new Date(event.at))} UTC`,
    actor: event.actor,
    action: humanize(event.action),
    target: typeof event.details.name === "string" ? event.details.name : event.targetId.slice(0, 8),
    details: summarizeDetails(event.details),
  }));
}
