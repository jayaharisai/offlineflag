"use client";

import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography, typographyClasses } from "@/components/ui/typography";
import { SettingsPopup } from "@/features/settings/SettingsPopup";
import dialogStyles from "@/features/settings/SettingsDialog.module.css";
import styles from "./TargetingEditor.module.css";

export type EnvironmentChange = { environmentId: string; label: string; lines: string[] };

/** Lists exactly what will change in each environment before it is saved. */
export function ReviewChangesDialog({
  changes,
  isSaving,
  onClose,
  onConfirm,
  open,
}: {
  changes: EnvironmentChange[];
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
}) {
  return (
    <SettingsPopup onClose={onClose} open={open} title="Review changes">
      <div className={dialogStyles.form}>
        <Typography as="p" variant="text">
          These changes will be saved now and used by your apps right away.
        </Typography>
        <ul className={styles.changeList}>
          {changes.map((change) => (
            <li className={styles.changeGroup} key={change.environmentId}>
              <Typography as="h3" variant="label">
                {change.label}
              </Typography>
              <ul>
                {change.lines.map((line) => (
                  <li key={line}>
                    <Typography as="span" variant="text">
                      {line}
                    </Typography>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className={dialogStyles.actions}>
          <button className={`${dialogStyles.cancel} ${typographyClasses.buttonText}`} onClick={onClose} type="button">
            Cancel
          </button>
          <SecondaryButton disabled={isSaving} onClick={onConfirm}>
            {isSaving ? "Saving..." : "Save changes"}
          </SecondaryButton>
        </div>
      </div>
    </SettingsPopup>
  );
}

/** Asks before turning a flag fully on in an environment. */
export function ReleaseDialog({
  environmentLabel,
  flagName,
  isSaving,
  onClose,
  onConfirm,
  open,
}: {
  environmentLabel: string;
  flagName: string;
  isSaving: boolean;
  onClose: () => void;
  onConfirm: () => void;
  open: boolean;
}) {
  return (
    <SettingsPopup onClose={onClose} open={open} title="Release flag">
      <div className={dialogStyles.form}>
        <Typography as="p" variant="text">
          Release <strong>{flagName}</strong> in <strong>{environmentLabel}</strong>? It is turned on
          and served to 100% of traffic right away. Your rules stay as they are.
        </Typography>
        <div className={dialogStyles.actions}>
          <button className={`${dialogStyles.cancel} ${typographyClasses.buttonText}`} onClick={onClose} type="button">
            Cancel
          </button>
          <SecondaryButton disabled={isSaving} onClick={onConfirm}>
            {isSaving ? "Releasing..." : "Release"}
          </SecondaryButton>
        </div>
      </div>
    </SettingsPopup>
  );
}
