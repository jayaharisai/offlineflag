"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import { Typography } from "@/components/ui/typography";
import type { AuditRow } from "./audit-data";
import { SettingsTable } from "./SettingsTable";

const columns: DataTableColumn<AuditRow>[] = [
  { id: "when", heading: "When", width: "18%", value: (row) => <Typography as="span" variant="text">{row.when}</Typography> },
  { id: "actor", heading: "Who", width: "20%", value: (row) => <Typography as="span" variant="text">{row.actor}</Typography> },
  { id: "action", heading: "What happened", width: "20%", value: (row) => <Typography as="span" variant="text">{row.action}</Typography> },
  { id: "target", heading: "Item", width: "17%", value: (row) => <Typography as="span" variant="text">{row.target}</Typography> },
  {
    id: "details",
    heading: "Details",
    width: "25%",
    value: (row) =>
      row.details ? (
        <Typography as="span" variant="description">{row.details}</Typography>
      ) : (
        <Typography as="span" variant="description">None</Typography>
      ),
  },
];

/** A read-only list of who did what and when (the most recent 500 events); search matches any column. */
export function AuditLogTable({ rows }: { rows: AuditRow[] | null }) {
  return (
    <SettingsTable
      action={null}
      ariaLabel="Audit log"
      columns={columns}
      emptyMessage={rows === null ? "Loading the audit log..." : "Nothing has been recorded yet."}
      getRowKey={(row) => row.id}
      getSearchText={(row) => `${row.when} ${row.actor} ${row.action} ${row.target} ${row.details}`}
      rows={rows ?? []}
      searchLabel="Search the audit log"
    />
  );
}
