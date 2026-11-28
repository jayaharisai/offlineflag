"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import { GuardedButton } from "@/components/ui/guarded-button";
import { Typography } from "@/components/ui/typography";
import { deleteEnvironment } from "@/app/actions/environments";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { useDialogState } from "@/hooks/useDialogState";
import type { EnvironmentRecord } from "@/features/environments/environment-store";
import { EnvironmentDialog } from "./EnvironmentDialog";
import { getEnvironmentRows, type EnvironmentRow } from "./environments-data";
import { SettingsDeleteDialog } from "./SettingsDeleteDialog";
import { ActionButton, SettingsTable } from "./SettingsTable";
import styles from "./SettingsTable.module.css";

const getColumns = (onEdit: (environment: EnvironmentRow) => void): DataTableColumn<EnvironmentRow>[] => [
  {
    id: "name",
    heading: "Name",
    width: "35%",
    value: (row) => (
      <span className={styles.environmentName}>
        <span
          aria-hidden="true"
          className={styles.environmentDot}
          style={{ backgroundColor: row.color }}
        />
        <Typography as="span" variant="text">{row.label}</Typography>
        <span className={styles.keyTag}>
          <Typography as="span" variant="text">{row.key}</Typography>
        </span>
      </span>
    ),
  },
  {
    id: "description",
    heading: "Description",
    width: "35%",
    value: (row) =>
      row.description ? (
        <Typography as="span" variant="text">{row.description}</Typography>
      ) : (
        <Typography as="span" variant="description">No description</Typography>
      ),
  },
  {
    id: "flags",
    heading: "Flags",
    width: "12%",
    value: (row) => <Typography as="span" variant="text">{row.flags}</Typography>,
  },
  {
    id: "actions",
    heading: "Actions",
    width: "8%",
    value: (row) => (
      <ActionButton label={`Edit ${row.label}`} onClick={() => onEdit(row)}>
        Edit
      </ActionButton>
    ),
  },
];

export function EnvironmentsTable({
  environments,
  flagCount,
  projectId,
}: {
  environments: EnvironmentRecord[];
  /** How many flags the selected project has. */
  flagCount: number;
  /** The project selected in the heading; empty when there are no projects. */
  projectId: string;
}) {
  const editor = useDialogState<EnvironmentRow>();
  const deleter = useDeleteDialog<EnvironmentRow>("environment");

  return (
    <>
      <SettingsTable
        ariaLabel="Environments"
        action={
          <GuardedButton
            disabledReason={projectId ? null : "Create a project to create environments."}
            onClick={() => editor.openWith()}
          >
            Create environment
          </GuardedButton>
        }
        columns={getColumns(editor.openWith)}
        emptyMessage="No environments yet."
        getRowKey={(row) => row.id}
        getSearchText={(row) => `${row.label} ${row.key} ${row.description}`}
        getSelectLabel={(row) => `Select ${row.label}`}
        onDeleteSelected={deleter.startDelete}
        rows={getEnvironmentRows(environments, projectId, flagCount)}
        searchLabel="Search environments"
      />
      <EnvironmentDialog
        environment={editor.item}
        formKey={editor.formKey}
        onClose={editor.close}
        open={editor.isOpen}
        projectId={projectId}
      />
      <SettingsDeleteDialog
        blockedBy={null}
        deleteAction={deleteEnvironment}
        entity={deleter.item ? { id: deleter.item.id, name: deleter.item.label } : null}
        formKey={deleter.formKey}
        kind="environment"
        onClose={deleter.close}
        open={deleter.isOpen}
      />
    </>
  );
}
