"use client";

import type { DataTableColumn } from "@/components/ui/data-table";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography } from "@/components/ui/typography";
import type { AccountRow } from "./accounts-data";
import { createAccount, deleteAccount, updateAccount } from "@/app/actions/accounts";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { useDialogState } from "@/hooks/useDialogState";
import { pluralize } from "@/lib/pluralize";
import { SettingsDeleteDialog } from "./SettingsDeleteDialog";
import { SettingsEntityDialog } from "./SettingsEntityDialog";
import { ActionButton, NameButton, SettingsTable, TagsCell } from "./SettingsTable";
import styles from "./SettingsTable.module.css";

const getColumns = (
  onSelectAccount: (accountId: string) => void,
  onEditAccount: (account: AccountRow) => void,
): DataTableColumn<AccountRow>[] => [
  {
    id: "name",
    heading: "Name",
    width: "30%",
    value: (row) => (
      <span className={styles.nameCell}>
        <NameButton onClick={() => onSelectAccount(row.id)}>{row.name}</NameButton>
        <span className={styles.keyTag}>
          <Typography as="span" variant="text">{row.key}</Typography>
        </span>
      </span>
    ),
  },
  {
    id: "tags",
    heading: "Tags",
    width: "25%",
    value: (row) => <TagsCell tags={row.tags} />,
  },
  {
    id: "projects",
    heading: "Projects",
    width: "15%",
    value: (row) => <Typography as="span" variant="text">{row.projects}</Typography>,
  },
  {
    id: "flags",
    heading: "Flags",
    width: "15%",
    value: (row) => <Typography as="span" variant="text">{row.flags}</Typography>,
  },
  {
    id: "actions",
    heading: "Actions",
    width: "15%",
    value: (row) => (
      <ActionButton label={`Edit ${row.name}`} onClick={() => onEditAccount(row)}>
        Edit
      </ActionButton>
    ),
  },
];

export function AccountsTable({
  accounts,
  onSelectAccount,
}: {
  accounts: AccountRow[];
  /** Called when an account name is clicked. */
  onSelectAccount: (accountId: string) => void;
}) {
  const editor = useDialogState<AccountRow>();
  const deleter = useDeleteDialog<AccountRow>("account");

  return (
    <>
      <SettingsTable
        ariaLabel="Accounts"
        action={<SecondaryButton onClick={() => editor.openWith()}>Create account</SecondaryButton>}
        columns={getColumns(onSelectAccount, editor.openWith)}
        emptyMessage="No accounts yet."
        getRowKey={(row) => row.id}
        getSelectLabel={(row) => `Select ${row.name}`}
        getSearchText={(row) => `${row.name} ${row.key}`}
        rows={accounts}
        onDeleteSelected={deleter.startDelete}
        searchLabel="Search accounts"
      />
      <SettingsEntityDialog
        createAction={createAccount}
        entity={editor.item}
        formKey={editor.formKey}
        kind="account"
        onClose={editor.close}
        open={editor.isOpen}
        updateAction={updateAccount}
      />
      <SettingsDeleteDialog
        blockedBy={deleter.item && deleter.item.projects > 0 ? pluralize(deleter.item.projects, "project") : null}
        deleteAction={deleteAccount}
        entity={deleter.item}
        formKey={deleter.formKey}
        kind="account"
        onClose={deleter.close}
        open={deleter.isOpen}
      />
    </>
  );
}
