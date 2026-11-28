"use client";

import { useId, useState, type ComponentPropsWithoutRef, type CSSProperties } from "react";
import { Typography, typographyClasses } from "../typography";
import styles from "./PrimaryInput.module.css";

export type PrimaryInputProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "id"
> & {
  id?: string;
  label: string;
  /** Keeps the label for screen readers but does not show it, for inputs placed inside a sentence or a row. */
  hideLabel?: boolean;
  /** Width of the whole field (100% by default). */
  width?: CSSProperties["width"];
};

export function PrimaryInput({
  className,
  id,
  label,
  hideLabel = false,
  width,
  type = "text",
  ...inputProps
}: PrimaryInputProps) {
  const generatedId = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputId = id ?? generatedId;
  const isPassword = type === "password";
  const inputClassName = [
    styles.input,
    typographyClasses.text,
    typographyClasses.placeholder,
    isPassword && styles.passwordInput,
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const input = (
    <input
      {...inputProps}
      id={inputId}
      className={inputClassName}
      type={isPassword && passwordVisible ? "text" : type}
    />
  );

  return (
    <div className={styles.field} style={width === undefined ? undefined : { width }}>
      <label className={`${styles.label} ${hideLabel ? styles.visuallyHidden : ""}`} htmlFor={inputId}>
        <Typography variant="label">{label}</Typography>
      </label>
      {isPassword ? (
        <div className={styles.passwordControl}>
          {input}
          <button
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            className={styles.visibilityToggle}
            onClick={() => setPasswordVisible((visible) => !visible)}
            type="button"
          >
            {passwordVisible ? <EyeIcon /> : <EyeOffIcon />}
          </button>
        </div>
      ) : (
        input
      )}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      viewBox="0 0 24 24"
      width="20"
    >
      <path
        d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="20"
      viewBox="0 0 24 24"
      width="20"
    >
      <path
        d="M3 3 21 21M10.6 5.7A9.9 9.9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-3 3.7M6.2 6.7C3.8 8.3 2.5 12 2.5 12s3.5 6.5 9.5 6.5c1.1 0 2.1-.2 3-.5M9.9 9.9a3 3 0 0 0 4.2 4.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}
