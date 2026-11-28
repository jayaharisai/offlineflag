"use client";

import { useToast } from "@/components/ui/toast";
import { useDialogState } from "./useDialogState";

/**
 * State for a delete dialog opened from a table's Delete button. Deleting is one item at a time, so
 * `startDelete` asks the user to select just one when several are ticked.
 */
export function useDeleteDialog<Row>(noun: string) {
  const dialog = useDialogState<Row>();
  const { showToast } = useToast();

  return {
    ...dialog,
    startDelete: (rows: Row[]) => {
      if (rows.length !== 1) {
        showToast(`Select one ${noun} to delete at a time.`);
        return;
      }
      dialog.openWith(rows[0]);
    },
  };
}
