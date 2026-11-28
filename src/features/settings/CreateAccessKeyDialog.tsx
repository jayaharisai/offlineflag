"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { Popup } from "@/components/ui/popup";
import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { useToast } from "@/components/ui/toast";
import { Typography } from "@/components/ui/typography";
import { updateAccessKey } from "@/app/actions/access-keys";
import { useAutosave } from "@/hooks/useAutosave";
import type { CreatedAccessKey } from "@/features/access-keys/access-key-types";
import styles from "./CreateAccessKeyDialog.module.css";

type FinishRef = MutableRefObject<(() => Promise<void>) | null>;

type AccessKeyFormProps = {
  created: CreatedAccessKey;
  onClose: () => void;
  /** Lets the dialog run `finish` when it is closed with Escape or a click outside. */
  finishRef: FinishRef;
};

function AccessKeyForm({ created, finishRef, onClose }: AccessKeyFormProps) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const keyRowRef = useRef<HTMLDivElement>(null);
  const copiedTimer = useRef<number | undefined>(undefined);

  // Name and description save by themselves a moment after typing stops.
  const { values, setValues, statusText, flush } = useAutosave({
    initial: { name: created.name, description: created.description },
    save: (next) => updateAccessKey(created.id, next.name, next.description),
    isValid: (next) => next.name.trim() !== "",
    invalidMessage: "Enter a name to save changes.",
  });

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  // Done (and Escape) wait for any pending save so nothing typed is lost.
  const finish = async () => {
    if (values.name.trim() === "") {
      showToast("Enter a name for the key.");
      return;
    }
    if (await flush()) onClose();
  };

  useEffect(() => {
    finishRef.current = finish;
    return () => {
      finishRef.current = null;
    };
  });

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(created.key);
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard access, select the key so it can be copied by hand.
      keyRowRef.current?.querySelector("input")?.select();
      showToast("Could not copy. The key is selected, press Ctrl+C or Cmd+C.");
    }
  };

  return (
    <div className={styles.ready}>
      <Typography as="p" variant="description">
        Copy this key now and keep it somewhere safe. For security it is shown only once and cannot
        be viewed again.
      </Typography>
      <div className={styles.keyRow} ref={keyRowRef}>
        <PrimaryInput
          label="Access key"
          onFocus={(event) => event.currentTarget.select()}
          readOnly
          spellCheck={false}
          value={created.key}
        />
        <SecondaryButton aria-live="polite" onClick={copyKey} width={90}>
          {copied ? "Copied" : "Copy"}
        </SecondaryButton>
      </div>
      <PrimaryInput
        autoComplete="off"
        label="Name"
        maxLength={100}
        onChange={(event) => setValues({ ...values, name: event.currentTarget.value })}
        placeholder="What is this key for?"
        required
        value={values.name}
      />
      <PrimaryTextarea
        label="Description"
        maxLength={500}
        onChange={(event) => setValues({ ...values, description: event.currentTarget.value })}
        placeholder="Add a description (optional)"
        value={values.description}
      />
      <div className={styles.footer}>
        <Typography aria-live="polite" as="p" variant="description2">
          {statusText}
        </Typography>
        <SecondaryButton onClick={() => void finish()}>Done</SecondaryButton>
      </div>
    </div>
  );
}

export type CreateAccessKeyDialogProps = {
  open: boolean;
  /** The key being created; null while the server is still creating it. */
  created: CreatedAccessKey | null;
  onClose: () => void;
};

export function CreateAccessKeyDialog({ created, onClose, open }: CreateAccessKeyDialogProps) {
  const finishRef: FinishRef = useRef(null);

  return (
    <Popup
      gap={20}
      // Closing is blocked while the key is being created so it cannot be lost half-way.
      onCloseRequest={() => (created ? void finishRef.current?.() : undefined)}
      onClosed={onClose}
      open={open}
      padding={25}
      title={created ? "Access key created" : "Creating access key"}
      width={560}
    >
      {created ? (
        <AccessKeyForm created={created} finishRef={finishRef} key={created.id} onClose={onClose} />
      ) : (
        <div aria-live="polite" className={styles.creating} role="status">
          <span aria-hidden="true" className={styles.spinner} />
          <Typography as="p" variant="text">
            Creating your access key...
          </Typography>
        </div>
      )}
    </Popup>
  );
}
