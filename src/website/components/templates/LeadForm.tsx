"use client";

import { useActionState } from "react";
import { initialFormActionState } from "@/lib/actions/form-state";
import { submitLead } from "../../actions/submit-lead";
import { PrimaryButton } from "../ui/Buttons";
import { TextArea, TextField } from "../ui/Fields";
import styles from "./LeadForm.module.css";

/** The contact and demo-request form. It saves the message through `submitLead` and shows the result inline. */
export function LeadForm({ kind }: { kind: "contact" | "demo" }) {
  const [state, action, pending] = useActionState(submitLead, initialFormActionState);

  if (state.savedId) {
    return (
      <div className={styles.form} role="status">
        <p className={`${styles.status} ${styles.ok}`}>{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className={styles.form} noValidate>
      <input name="kind" type="hidden" value={kind} />
      <div aria-hidden="true" className={styles.trap}>
        <label>
          Leave this empty
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <div className={styles.row}>
        <TextField autoComplete="name" error={state.errors.name} label="Your name" maxLength={100} name="name" required />
        <TextField autoComplete="email" error={state.errors.email} label="Work email" maxLength={254} name="email" required type="email" />
      </div>
      <TextField autoComplete="organization" error={state.errors.company} label="Company (optional)" maxLength={100} name="company" />
      <TextArea
        error={state.errors.message}
        label={kind === "contact" ? "How can we help?" : "Anything we should know? (optional)"}
        maxLength={2000}
        name="message"
        required={kind === "contact"}
      />
      <PrimaryButton arrow disabled={pending} type="submit">
        {pending ? "Sending..." : kind === "contact" ? "Send message" : "Request a demo"}
      </PrimaryButton>
      {state.message && !state.savedId ? (
        <p aria-live="polite" className={`${styles.status} ${styles.bad}`} role="alert">
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
