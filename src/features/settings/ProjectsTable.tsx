"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import { GuardedButton } from "@/components/ui/guarded-button";
import { Typography } from "@/components/ui/typography";
import { createProject, deleteProject, updateProject } from "@/app/actions/projects";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { useDialogState } from "@/hooks/useDialogState";
import { pluralize } from "@/lib/pluralize";
import type { ProjectRow } from "./projects-data";
import { SettingsDeleteDialog } from "./SettingsDeleteDialog";
import { SettingsEntityDialog } from "./SettingsEntityDialog";
import { ActionButton, NameButton, SettingsTable, TagsCell } from "./SettingsTable";
import styles from "./SettingsTable.module.css";

const getColumns = (
  onSelectProject: (row: ProjectRow) => void,
  onEditProject: (row: ProjectRow) => void,
): DataTableColumn<ProjectRow>[] => [
  {
    id: "name",
    heading: "Name",
    width: "25%",
    value: (row) => (
      <span className={styles.nameCell}>
        <NameButton onClick={() => onSelectProject(row)}>{row.name}</NameButton>
        <span className={styles.keyTag}>
          <Typography as="span" variant="text">{row.key}</Typography>
        </span>
      </span>
    ),
  },
  {
    id: "account",
    heading: "Account",
    width: "18%",
    value: (row) => <Typography as="span" variant="text">{row.account}</Typography>,
  },
  {
    id: "tags",
    heading: "Tags",
    width: "20%",
    value: (row) => <TagsCell tags={row.tags} />,
  },
  {
    id: "environments",
    heading: "Environments",
    width: "14%",
    value: (row) => <Typography as="span" variant="text">{row.environments}</Typography>,
  },
  {
    id: "flags",
    heading: "Flags",
    width: "11%",
    value: (row) => <Typography as="span" variant="text">{row.flags}</Typography>,
  },
  {
    id: "actions",
    heading: "Actions",
    width: "12%",
    value: (row) => (
      <ActionButton label={`Edit ${row.name}`} onClick={() => onEditProject(row)}>
        Edit
      </ActionButton>
    ),
  },
];

/** What a project still holds that must be deleted first, or null when it is empty. */
function describeProjectContents(project: ProjectRow) {
  const parts = [
    project.environments > 0 ? pluralize(project.environments, "environment") : null,
    project.accessKeys > 0 ? pluralize(project.accessKeys, "access key", "access keys") : null,
    project.flags > 0 ? pluralize(project.flags, "flag") : null,
  ].filter(Boolean);
  // "1 environment", "1 environment and 1 flag", "1 environment, 1 access key and 1 flag".
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : (parts[0] ?? null);
}

export function ProjectsTable({
  accountId,
  projectRows,
  onSelectProject,
}: {
  /** The account selected in the heading; new projects are created in it. Empty when there are no accounts. */
  accountId: string;
  projectRows: ProjectRow[];
  /** Called when a project name is clicked. */
  onSelectProject: (row: ProjectRow) => void;
}) {
  const editor = useDialogState<ProjectRow>();
  const deleter = useDeleteDialog<ProjectRow>("project");

  return (
    <>
      <SettingsTable
        ariaLabel="Projects"
        action={
          <GuardedButton
            disabledReason={accountId ? null : "Create an account to create projects."}
            onClick={() => editor.openWith()}
          >
            Create project
          </GuardedButton>
        }
        columns={getColumns(onSelectProject, editor.openWith)}
        emptyMessage="No projects yet."
        getRowKey={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.key} ${row.account}`}
        getSelectLabel={(row) => `Select ${row.name}`}
        onDeleteSelected={deleter.startDelete}
        rows={projectRows.filter((row) => row.accountId === accountId)}
        searchLabel="Search projects"
      />
      <SettingsEntityDialog
        createAction={createProject}
        entity={editor.item}
        extraFields={{ accountId }}
        formKey={editor.formKey}
        kind="project"
        onClose={editor.close}
        open={editor.isOpen}
        updateAction={updateProject}
      />
      <SettingsDeleteDialog
        blockedBy={deleter.item ? describeProjectContents(deleter.item) : null}
        deleteAction={deleteProject}
        entity={deleter.item}
        formKey={deleter.formKey}
        kind="project"
        onClose={deleter.close}
        open={deleter.isOpen}
      />
    </>
  );
}
