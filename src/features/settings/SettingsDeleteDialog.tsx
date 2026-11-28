"use client";

import { useState } from "react";
import { PrimaryInput } from "@/components/ui/primary-input";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { useToastedFormAction } from "@/hooks/useToastedFormAction";
import type { FormAction } from "@/lib/actions/form-state";
import { SettingsPopup } from "./SettingsPopup";
import styles from "./SettingsDialog.module.css";

export type SettingsDeleteDialogProps = {
  /** Wording for titles and messages. */
  kind: "account" | "project" | "environment" | "access key" | "flag";
  /** The item to delete, or null while the dialog is closed. */
  entity: { id: string; name: string } | null;
  /** What must be deleted first (for example "2 projects"), or null when it can be deleted. */
  blockedBy: string | null;
  deleteAction: FormAction;
  open: boolean;
  /** Bumped by the parent on every open so the dialog starts on the first step. */
  formKey: number;
  onClose: () => void;
  /** Called after the item was deleted, before the dialog closes (for example to leave its page). */
  onDeleted?: () => void;
};

type BodyProps = Pick<SettingsDeleteDialogProps, "kind" | "blockedBy" | "deleteAction" | "onDeleted"> & {
  entity: { id: string; name: string };
  onDone: () => void;
};

function DeleteBody({ blockedBy, deleteAction, entity, kind, onDeleted, onDone }: BodyProps) {
  const [step, setStep] = useState<"name" | "confirm">("name");
  const [typedName, setTypedName] = useState("");
  const label = kind.charAt(0).toUpperCase() + kind.slice(1);

  const [, formAction, isPending] = useToastedFormAction(deleteAction, {
    successMessage: `${label} deleted.`,
    onSaved: () => {
      onDeleted?.();
      onDone();
    },
  });

  const cancel = (
    <button
      className={`${styles.cancel} ${typographyClasses.buttonText}`}
      onClick={onDone}
      type="button"
    >
      Cancel
    </button>
  );

  // Children come first: everything inside has to be deleted before the parent.
  if (blockedBy) {
    return (
      <div className={styles.form}>
        <Typography as="p" variant="text">
          <strong>{entity.name}</strong> still has {blockedBy}. Delete{" "}
          {kind === "account"
            ? "its projects, with their environments, access keys and flags,"
            : "its environments, access keys and flags"}{" "}
          first,
          then come back to delete this {kind}.
        </Typography>
        <div className={styles.actions}>
          <SecondaryButton onClick={onDone}>Close</SecondaryButton>
        </div>
      </div>
    );
  }

  if (step === "name") {
    return (
      <div className={styles.form}>
        <Typography as="p" variant="text">
          To delete this {kind}, type <strong>{entity.name}</strong> below.
        </Typography>
        <PrimaryInput
          autoComplete="off"
          label={`${label} name`}
          onChange={(event) => setTypedName(event.currentTarget.value)}
          placeholder={entity.name}
          value={typedName}
        />
        <div className={styles.actions}>
          {cancel}
          <SecondaryButton disabled={typedName !== entity.name} onClick={() => setStep("confirm")}>
            Next
          </SecondaryButton>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className={styles.form}>
      <input name="id" type="hidden" value={entity.id} />
      <input name="confirmName" type="hidden" value={typedName} />
      <Typography as="p" variant="text">
        Are you sure you want to delete <strong>{entity.name}</strong>? This cannot be undone.
      </Typography>
      <div className={styles.actions}>
        {cancel}
        <SecondaryButton disabled={isPending} type="submit">
          {isPending ? "Deleting..." : `Delete ${kind}`}
        </SecondaryButton>
      </div>
    </form>
  );
}

export function SettingsDeleteDialog({
  formKey,
  onClose,
  open,
  entity,
  ...bodyProps
}: SettingsDeleteDialogProps) {
  return (
    <SettingsPopup onClose={onClose} open={open} title={`Delete ${bodyProps.kind}`}>
      {entity && <DeleteBody {...bodyProps} entity={entity} key={formKey} onDone={onClose} />}
    </SettingsPopup>
  );
}
