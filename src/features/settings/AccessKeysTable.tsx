"use client";

import { useState } from "react";
import type { DataTableColumn } from "@/components/ui/data-table";
import { GuardedButton } from "@/components/ui/guarded-button";
import { useToast } from "@/components/ui/toast";
import { Typography } from "@/components/ui/typography";
import { createAccessKey, deleteAccessKey } from "@/app/actions/access-keys";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { useDialogState } from "@/hooks/useDialogState";
import type { AccessKeyRecord, CreatedAccessKey } from "@/features/access-keys/access-key-types";
import { getAccessKeyRows, type AccessKeyRow } from "./access-keys-data";
import { CreateAccessKeyDialog } from "./CreateAccessKeyDialog";
import { EditAccessKeyDialog } from "./EditAccessKeyDialog";
import { SettingsDeleteDialog } from "./SettingsDeleteDialog";
import { ActionButton, SettingsTable } from "./SettingsTable";
import styles from "./SettingsTable.module.css";

// Long enough for the "creating" animation to be seen, even when the server answers quickly.
const MIN_CREATING_MS = 900;

const getColumns = (onEdit: (accessKey: AccessKeyRow) => void): DataTableColumn<AccessKeyRow>[] => [
  {
    id: "name",
    heading: "Name",
    width: "22%",
    value: (row) => <Typography as="span" variant="text">{row.name}</Typography>,
  },
  {
    id: "key",
    heading: "Key",
    width: "26%",
    value: (row) => (
      <span className={styles.keyTag}>
        <Typography as="span" variant="text">{row.maskedKey}</Typography>
      </span>
    ),
  },
  {
    id: "description",
    heading: "Description",
    width: "20%",
    value: (row) =>
      row.description ? (
        <Typography as="span" variant="text">{row.description}</Typography>
      ) : (
        <Typography as="span" variant="description">No description</Typography>
      ),
  },
  {
    id: "created",
    heading: "Created",
    width: "11%",
    value: (row) => <Typography as="span" variant="text">{row.created}</Typography>,
  },
  {
    id: "lastUsed",
    heading: "Last used",
    width: "11%",
    value: (row) => <Typography as="span" variant="text">{row.lastUsed}</Typography>,
  },
  {
    id: "actions",
    heading: "Actions",
    width: "8%",
    value: (row) => (
      <ActionButton label={`Edit ${row.name}`} onClick={() => onEdit(row)}>
        Edit
      </ActionButton>
    ),
  },
];

export function AccessKeysTable({
  accessKeys,
  projectId,
}: {
  accessKeys: AccessKeyRecord[];
  /** The project selected in the heading; empty when there are no projects. */
  projectId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [created, setCreated] = useState<CreatedAccessKey | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const deleter = useDeleteDialog<AccessKeyRow>("access key");
  const editor = useDialogState<AccessKeyRow>();
  const { showToast } = useToast();

  // The key is created as soon as the button is pressed; the popup then lets the user name it.
  const startCreate = async () => {
    if (isCreating) return;
    setIsCreating(true);
    setCreated(null);
    setIsOpen(true);
    const [result] = await Promise.all([
      createAccessKey(projectId),
      new Promise((resolve) => setTimeout(resolve, MIN_CREATING_MS)),
    ]);
    setIsCreating(false);
    if (result.ok) {
      setCreated(result.accessKey);
    } else {
      setIsOpen(false);
      showToast(result.message);
    }
  };

  return (
    <>
      <SettingsTable
        action={
          <GuardedButton
            disabled={isCreating}
            disabledReason={projectId ? null : "Create a project to create access keys."}
            onClick={() => void startCreate()}
          >
            Create access key
          </GuardedButton>
        }
        ariaLabel="Access keys"
        columns={getColumns(editor.openWith)}
        emptyMessage="No access keys yet."
        getRowKey={(row) => row.id}
        getSearchText={(row) => `${row.name} ${row.description}`}
        getSelectLabel={(row) => `Select ${row.name}`}
        onDeleteSelected={deleter.startDelete}
        rows={getAccessKeyRows(accessKeys, projectId)}
        searchLabel="Search access keys"
      />
      <EditAccessKeyDialog accessKey={editor.item} formKey={editor.formKey} onClose={editor.close} open={editor.isOpen} />
      <CreateAccessKeyDialog created={created} onClose={() => setIsOpen(false)} open={isOpen} />
      <SettingsDeleteDialog
        blockedBy={null}
        deleteAction={deleteAccessKey}
        entity={deleter.item}
        formKey={deleter.formKey}
        kind="access key"
        onClose={deleter.close}
        open={deleter.isOpen}
      />
    </>
  );
}
