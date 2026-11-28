"use client";

import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { TagsInput } from "@/components/ui/tags-input";
import { Typography } from "@/components/ui/typography";
import { saveFlagDetails } from "@/app/actions/flags";
import { useAutosave } from "@/hooks/useAutosave";
import type { FlagRow } from "./flags-data";
import styles from "./FlagControlsPanel.module.css";

/** Edit a flag's name, description, tags and maintainer. Changes save by themselves; the key never changes. */
export function FlagDetailsForm({ flag }: { flag: FlagRow }) {
  const { values, setValues, statusText } = useAutosave({
    initial: { name: flag.name, description: flag.description, tags: flag.tags, maintainer: flag.maintainer },
    save: (next) => saveFlagDetails(flag.id, next),
    isValid: (next) => next.name.trim() !== "" && next.maintainer.trim() !== "",
    invalidMessage: "Enter a name and a maintainer to save changes.",
  });

  return (
    <section aria-label="Edit flag" className={styles.formSection}>
      <Typography as="h3" variant="label">
        Edit flag
      </Typography>
      <PrimaryInput
        autoComplete="off"
        label="Name"
        maxLength={100}
        onChange={(event) => setValues({ ...values, name: event.currentTarget.value })}
        value={values.name}
      />
      <PrimaryTextarea
        label="Description"
        maxLength={500}
        onChange={(event) => setValues({ ...values, description: event.currentTarget.value })}
        placeholder="What is this flag for?"
        value={values.description}
      />
      <TagsInput onChange={(tags) => setValues({ ...values, tags })} tags={values.tags} />
      <PrimaryInput
        autoComplete="off"
        label="Maintainer"
        maxLength={100}
        onChange={(event) => setValues({ ...values, maintainer: event.currentTarget.value })}
        value={values.maintainer}
      />
      <Typography aria-live="polite" as="p" className={styles.text} variant="description2">
        {statusText}
      </Typography>
    </section>
  );
}
