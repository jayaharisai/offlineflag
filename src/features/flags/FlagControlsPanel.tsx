"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { OutlineButton } from "@/components/ui/outline-button";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { Typography } from "@/components/ui/typography";
import { deleteFlag } from "@/app/actions/flags";
import { SettingsDeleteDialog } from "@/features/settings/SettingsDeleteDialog";
import { FlagDetailsForm } from "./FlagDetailsForm";
import { useFlagStatus } from "./flag-status";
import type { FlagRow } from "./flags-data";
import styles from "./FlagControlsPanel.module.css";

/** Actions for the flag shown in the details page's side panel. */
export function FlagControlsPanel({ flag }: { flag: FlagRow }) {
  const router = useRouter();
  const { enabled, saving, setEnabled } = useFlagStatus();
  const [isOpen, setIsOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  return (
    <div className={styles.controls}>
      <section aria-label="Flag status" className={styles.section}>
        <Typography as="h3" variant="label">
          Status
        </Typography>
        <ToggleSwitch
          aria-label="Flag status"
          checked={enabled}
          disabled={saving}
          onCheckedChange={setEnabled}
        />
        <Typography as="p" className={styles.text} variant="description2">
          When on, the flag is active and you can set up its targeting for each environment. When
          off, it is inactive and SDKs serve the default defined in your code.
        </Typography>
      </section>
      <FlagDetailsForm flag={flag} key={flag.id} />
      <section aria-label="Delete flag" className={styles.section}>
        <Typography as="h3" variant="label">
          Delete flag
        </Typography>
        <Typography as="p" className={styles.text} variant="description2">
          Permanently removes this flag and its settings. SDKs will no longer receive it. This cannot
          be undone.
        </Typography>
        <OutlineButton
          onClick={() => {
            setFormKey((current) => current + 1);
            setIsOpen(true);
          }}
        >
          Delete flag
        </OutlineButton>
      </section>
      <SettingsDeleteDialog
        blockedBy={null}
        deleteAction={deleteFlag}
        entity={{ id: flag.id, name: flag.name }}
        formKey={formKey}
        kind="flag"
        onClose={() => setIsOpen(false)}
        onDeleted={() => router.replace("/dashboard/flags")}
        open={isOpen}
      />
    </div>
  );
}
