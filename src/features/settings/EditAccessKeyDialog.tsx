"use client";

import { useState } from "react";
import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { useToast } from "@/components/ui/toast";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { updateAccessKey } from "@/app/actions/access-keys";
import type { AccessKeyRow } from "./access-keys-data";
import { SettingsPopup } from "./SettingsPopup";
import styles from "./SettingsDialog.module.css";

function EditForm({ accessKey, onDone }: { accessKey: AccessKeyRow; onDone: () => void }) {
  const { showToast } = useToast();
  const [name, setName] = useState(accessKey.name);
  const [description, setDescription] = useState(accessKey.description);
  const [canReadLogs, setCanReadLogs] = useState(accessKey.canReadLogs);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setIsSaving(true);
    const result = await updateAccessKey(accessKey.id, name, description, canReadLogs);
    setIsSaving(false);
    if (result.ok) {
      showToast("Access key updated.", { variant: "success" });
      onDone();
    } else {
      showToast(result.message);
    }
  };

  return (
    <div className={styles.form}>
      <PrimaryInput
        autoComplete="off"
        label="Name"
        maxLength={100}
        onChange={(event) => setName(event.currentTarget.value)}
        placeholder="What is this key for?"
        value={name}
      />
      <PrimaryTextarea
        label="Description"
        maxLength={500}
        onChange={(event) => setDescription(event.currentTarget.value)}
        placeholder="Add a description (optional)"
        value={description}
      />
      <div className={styles.permission}>
        <div>
          <Typography as="p" variant="label">
            Read the audit log
          </Typography>
          <Typography as="p" variant="description2">
            Lets this key read the change log through the API. Every key can read flags.
          </Typography>
        </div>
        <ToggleSwitch aria-label="Allow this key to read the audit log" checked={canReadLogs} onCheckedChange={setCanReadLogs} />
      </div>
      <div className={styles.actions}>
        <button className={`${styles.cancel} ${typographyClasses.buttonText}`} onClick={onDone} type="button">
          Cancel
        </button>
        <SecondaryButton disabled={name.trim() === "" || isSaving} onClick={() => void save()}>
          {isSaving ? "Saving..." : "Save access key"}
        </SecondaryButton>
      </div>
    </div>
  );
}

/** Change an access key's name and description. The key itself cannot be shown again or changed. */
export function EditAccessKeyDialog({
  accessKey,
  formKey,
  onClose,
  open,
}: {
  accessKey: AccessKeyRow | null;
  formKey: number;
  onClose: () => void;
  open: boolean;
}) {
  return (
    <SettingsPopup onClose={onClose} open={open} title="Edit access key">
      {accessKey && <EditForm accessKey={accessKey} key={formKey} onDone={onClose} />}
    </SettingsPopup>
  );
}
