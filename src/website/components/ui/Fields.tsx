import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import styles from "./Fields.module.css";

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className={styles.error} id={`${id}-error`} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({ label, error, ...props }: { label: string; error?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field error={error} id={id} label={label}>
      <input aria-describedby={error ? `${id}-error` : undefined} aria-invalid={error ? true : undefined} className={styles.control} id={id} {...props} />
    </Field>
  );
}

export function TextArea({ label, error, ...props }: { label: string; error?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Field error={error} id={id} label={label}>
      <textarea aria-describedby={error ? `${id}-error` : undefined} aria-invalid={error ? true : undefined} className={styles.control} id={id} {...props} />
    </Field>
  );
}

export function SelectField({ label, error, children, ...props }: { label: string; error?: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Field error={error} id={id} label={label}>
      <select aria-describedby={error ? `${id}-error` : undefined} className={styles.control} id={id} {...props}>
        {children}
      </select>
    </Field>
  );
}
