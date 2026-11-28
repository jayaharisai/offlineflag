"use client";

import {
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type InputEvent,
} from "react";
import { Typography, typographyClasses } from "../typography";
import styles from "./PrimaryTextarea.module.css";

export type PrimaryTextareaProps = Omit<
  ComponentPropsWithoutRef<"textarea">,
  "id"
> & {
  id?: string;
  label: string;
};

export function PrimaryTextarea({
  className,
  id,
  label,
  onInput,
  ...textareaProps
}: PrimaryTextareaProps) {
  const generatedId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const textareaId = id ?? generatedId;
  const textareaValue = textareaProps.value ?? textareaProps.defaultValue;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "100px";
    textarea.style.height = `${Math.max(100, textarea.scrollHeight)}px`;
  }, [textareaValue]);

  const handleInput = (event: InputEvent<HTMLTextAreaElement>) => {
    const textarea = event.currentTarget;
    textarea.style.height = "100px";
    textarea.style.height = `${Math.max(100, textarea.scrollHeight)}px`;
    onInput?.(event);
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={textareaId}>
        <Typography variant="label">{label}</Typography>
      </label>
      <textarea
        {...textareaProps}
        className={[
          styles.textarea,
          typographyClasses.text,
          typographyClasses.placeholder,
          className,
        ].filter(Boolean).join(" ")}
        id={textareaId}
        onInput={handleInput}
        ref={textareaRef}
      />
    </div>
  );
}
