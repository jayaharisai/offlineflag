"use client";

import { PrimaryInput } from "@/components/ui/primary-input";
import { PrimaryTextarea } from "@/components/ui/primary-textarea";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography } from "@/components/ui/typography";
import {
  MAX_VARIATIONS,
  MIN_VARIATIONS,
  type FlagVariant,
} from "@/lib/security/flag-input-security";
import styles from "./VariationsEditor.module.css";

export type VariationsEditorProps = {
  /** String, number or JSON; boolean has fixed values and does not use this editor. */
  variant: Exclude<FlagVariant, "boolean">;
  values: string[];
  onChange: (values: string[]) => void;
};

/** Keeps only a leading minus, digits and a single decimal point. */
function numbersOnly(value: string) {
  const cleaned = value.replace(/[^\d.-]/gu, "");
  const negative = cleaned.startsWith("-") ? "-" : "";
  const [whole = "", ...fraction] = cleaned.replace(/-/gu, "").split(".");
  return negative + whole + (fraction.length > 0 ? `.${fraction.join("")}` : "");
}

const hints = {
  string: "Text value",
  number: "Number, for example 10 or 0.5",
  json: 'JSON value, for example {"limit": 10}',
} as const;

export function VariationsEditor({ variant, values, onChange }: VariationsEditorProps) {
  const update = (index: number, value: string) =>
    onChange(values.map((current, i) => (i === index ? value : current)));

  return (
    <div aria-label="Variations" className={styles.editor} role="group">
      {values.map((value, index) => (
        <div className={styles.row} key={index}>
          {variant === "json" ? (
            <PrimaryTextarea
              label={`Value ${index + 1}`}
              onChange={(event) => update(index, event.currentTarget.value)}
              placeholder={hints.json}
              value={value}
            />
          ) : (
            <PrimaryInput
              inputMode={variant === "number" ? "decimal" : undefined}
              label={`Value ${index + 1}`}
              onChange={(event) =>
                update(
                  index,
                  variant === "number" ? numbersOnly(event.currentTarget.value) : event.currentTarget.value,
                )
              }
              placeholder={hints[variant]}
              value={value}
            />
          )}
          {values.length > MIN_VARIATIONS && (
            <button
              aria-label={`Remove value ${index + 1}`}
              className={styles.remove}
              onClick={() => onChange(values.filter((_, i) => i !== index))}
              type="button"
            >
              ✕
            </button>
          )}
          {/* Posted with the form; the server validates every value. */}
          <input name="variations" type="hidden" value={value} />
        </div>
      ))}
      {values.length < MAX_VARIATIONS && (
        <SecondaryButton onClick={() => onChange([...values, ""])} type="button">
          + Add variation
        </SecondaryButton>
      )}
      <Typography as="p" variant="description2">
        Add {MIN_VARIATIONS} to {MAX_VARIATIONS} different values the flag can serve.
      </Typography>
    </div>
  );
}
