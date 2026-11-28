"use client";

import { useState } from "react";
import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { createEnvironment, updateEnvironment } from "@/app/actions/environments";
import { useToastedFormAction } from "@/hooks/useToastedFormAction";
import type { EnvironmentRow } from "./environments-data";
import { SettingsPopup } from "./SettingsPopup";
import styles from "./SettingsDialog.module.css";

type FormProps = {
  projectId: string;
  /** The environment being edited; null to create one. */
  environment: EnvironmentRow | null;
  onDone: () => void;
};

function EnvironmentForm({ projectId, environment, onDone }: FormProps) {
  const isEditing = environment !== null;
  const [name, setName] = useState(environment?.label ?? "");
  const [description, setDescription] = useState(environment?.description ?? "");

  const [, formAction, isPending] = useToastedFormAction(isEditing ? updateEnvironment : createEnvironment, {
    successMessage: isEditing ? "Environment updated." : "Environment created.",
    onSaved: onDone,
  });

  return (
    <form action={formAction} className={styles.form}>
      {isEditing ? (
        <input name="id" type="hidden" value={environment.id} />
      ) : (
        <input name="projectId" type="hidden" value={projectId} />
      )}
      <PrimaryInput
        autoComplete="off"
        label="Environment name"
        maxLength={100}
        name="name"
        onChange={(event) => setName(event.currentTarget.value)}
        placeholder="Enter environment name"
        required
        value={name}
      />
      <PrimaryTextarea
        label="Description"
        maxLength={500}
        name="description"
        onChange={(event) => setDescription(event.currentTarget.value)}
        placeholder="What is this environment about?"
        value={description}
      />
      <Typography as="p" variant="description">
        {isEditing
          ? `Note: the key stays ${environment.key}, even if you rename the environment.`
          : "Note: the environment key is created from its name and cannot be changed later."}
      </Typography>
      <div className={styles.actions}>
        <button
          className={`${styles.cancel} ${typographyClasses.buttonText}`}
          onClick={onDone}
          type="button"
        >
          Cancel
        </button>
        <SecondaryButton disabled={name.trim() === "" || isPending} type="submit">
          {isPending ? "Saving..." : isEditing ? "Save environment" : "Create environment"}
        </SecondaryButton>
      </div>
    </form>
  );
}

export type EnvironmentDialogProps = {
  open: boolean;
  /** The environment to edit, or null to create a new one. */
  environment: EnvironmentRow | null;
  /** The project the environment is created in. */
  projectId: string;
  /** Bumped by the parent on every open so the form starts fresh. */
  formKey: number;
  onClose: () => void;
};

export function EnvironmentDialog({
  environment,
  formKey,
  onClose,
  open,
  projectId,
}: EnvironmentDialogProps) {
  return (
    <SettingsPopup onClose={onClose} open={open} title={environment ? "Edit environment" : "Create environment"}>
      <EnvironmentForm environment={environment} key={formKey} onDone={onClose} projectId={projectId} />
    </SettingsPopup>
  );
}
