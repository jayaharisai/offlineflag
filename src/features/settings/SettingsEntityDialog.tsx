"use client";

import { useState } from "react";
import { PrimaryInput } from "@/components/ui/primary-input";
import { TagsInput } from "@/components/ui/tags-input";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { typographyClasses } from "@/components/ui/typography";
import { useToastedFormAction } from "@/hooks/useToastedFormAction";
import type { FormAction } from "@/lib/actions/form-state";
import { MAX_KEY_LENGTH, slugifyKey } from "@/lib/slugify-key";
import { SettingsPopup } from "./SettingsPopup";
import styles from "./SettingsDialog.module.css";

export type SettingsEntity = { id: string; key: string; name: string; tags: string[] };

type EntityFormProps = Omit<SettingsEntityDialogProps, "formKey" | "open" | "onClose"> & {
  onDone: () => void;
};

function EntityForm({
  createAction,
  entity,
  extraFields,
  kind,
  onDone,
  updateAction,
}: EntityFormProps) {
  const isEditing = entity !== null;
  const label = kind === "account" ? "Account" : "Project";
  const [name, setName] = useState(entity?.name ?? "");
  const [key, setKey] = useState(entity?.key ?? "");
  const [keyEdited, setKeyEdited] = useState(isEditing);
  const [tags, setTags] = useState<string[]>(entity?.tags ?? []);

  const [, formAction, isPending] = useToastedFormAction(isEditing ? updateAction : createAction, {
    successMessage: `${label} ${isEditing ? "updated" : "created"}.`,
    onSaved: onDone,
  });

  // The key follows the name until the user types their own key.
  const changeName = (value: string) => {
    setName(value);
    if (!keyEdited) setKey(slugifyKey(value));
  };

  const changeKey = (value: string) => {
    const nextKey = slugifyKey(value);
    // Clearing the key hands control back to the name.
    setKeyEdited(nextKey !== "");
    setKey(nextKey === "" ? slugifyKey(name) : nextKey);
  };

  const canSave = name.trim() !== "" && key.trim() !== "";

  return (
    <form action={formAction} className={styles.form}>
      {isEditing && <input name="id" type="hidden" value={entity.id} />}
      {Object.entries(extraFields ?? {}).map(([name, value]) => (
        <input key={name} name={name} type="hidden" value={value} />
      ))}
      <PrimaryInput
        autoComplete="off"
        label="Name"
        maxLength={100}
        name="name"
        onChange={(event) => changeName(event.currentTarget.value)}
        placeholder="Enter name"
        required
        value={name}
      />
      <PrimaryInput
        autoComplete="off"
        // A key cannot change after creation, so it is shown but not posted when editing.
        disabled={isEditing}
        label="Key"
        maxLength={MAX_KEY_LENGTH}
        name={isEditing ? undefined : "key"}
        onChange={(event) => changeKey(event.currentTarget.value)}
        placeholder="Enter key"
        required
        value={key}
      />
      <TagsInput name="tags" onChange={setTags} tags={tags} />
      <div className={styles.actions}>
        <button
          className={`${styles.cancel} ${typographyClasses.buttonText}`}
          onClick={onDone}
          type="button"
        >
          Cancel
        </button>
        <SecondaryButton disabled={!canSave || isPending} type="submit">
          {isPending ? "Saving..." : isEditing ? `Save ${kind}` : `Create ${kind}`}
        </SecondaryButton>
      </div>
    </form>
  );
}

export type SettingsEntityDialogProps = {
  /** Wording for titles and messages. */
  kind: "account" | "project";
  /** The item to edit, or null to create a new one. */
  entity: SettingsEntity | null;
  createAction: FormAction;
  updateAction: FormAction;
  /** Extra values posted with the form, such as the project's account id. */
  extraFields?: Record<string, string>;
};

export type SettingsEntityDialogContainerProps = SettingsEntityDialogProps & {
  open: boolean;
  /** Bumped by the parent on every open so the form starts fresh. */
  formKey: number;
  onClose: () => void;
};

export function SettingsEntityDialog({
  formKey,
  onClose,
  open,
  ...formProps
}: SettingsEntityDialogContainerProps) {
  return (
    <SettingsPopup
      onClose={onClose}
      open={open}
      title={`${formProps.entity ? "Edit" : "Create"} ${formProps.kind}`}
    >
      <EntityForm {...formProps} key={formKey} onDone={onClose} />
    </SettingsPopup>
  );
}
