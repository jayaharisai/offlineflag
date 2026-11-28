"use client";

import { OutlineButton } from "@/components/ui/outline-button";
import { deleteFlag } from "@/app/actions/flags";
import { useDeleteDialog } from "@/hooks/useDeleteDialog";
import { SettingsDeleteDialog } from "@/features/settings/SettingsDeleteDialog";
import { useFlagsView } from "./flags-view";
import type { FlagRow } from "./flags-data";

/** Appears while a flag is ticked in the table and opens the type-the-name delete dialog. */
export function DeleteFlagButton() {
  const { selectedFlags } = useFlagsView();
  const deleter = useDeleteDialog<FlagRow>("flag");

  return (
    <>
      {selectedFlags.length > 0 && (
        <OutlineButton onClick={() => deleter.startDelete(selectedFlags)}>Delete</OutlineButton>
      )}
      <SettingsDeleteDialog
        blockedBy={null}
        deleteAction={deleteFlag}
        entity={deleter.item}
        formKey={deleter.formKey}
        kind="flag"
        onClose={deleter.close}
        open={deleter.isOpen}
      />
    </>
  );
}
