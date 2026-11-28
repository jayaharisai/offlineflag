"use client";

import { useActionState } from "react";
import { initialFormActionState } from "@/lib/actions/form-state";
import { submitLead } from "../../actions/submit-lead";
import styles from "./Footer.module.css";

/** A one-field sign-up. It really saves the address (see `submitLead`); a hidden field catches bots. */
export function NewsletterForm() {
  const [state, action, pending] = useActionState(submitLead, initialFormActionState);

  return (
    <form action={action} className={styles.newsletter}>
      <input name="kind" type="hidden" value="newsletter" />
      <div aria-hidden="true" className={styles.trap}>
        <label>
          Leave this empty
          <input autoComplete="off" name="website" tabIndex={-1} type="text" />
        </label>
      </div>
      <div className={styles.newsletterRow}>
        <label className="w-visually-hidden" htmlFor="footer-email">
          Work email
        </label>
        <input
          aria-describedby="footer-email-status"
          aria-invalid={state.errors.email ? true : undefined}
          autoComplete="email"
          className={styles.emailInput}
          id="footer-email"
          name="email"
          placeholder="Work Email"
          required
          type="email"
        />
        <button className={styles.submit} disabled={pending} type="submit">
          {pending ? "Sending..." : "Submit"}
        </button>
      </div>
      <p aria-live="polite" className={`${styles.status} ${state.savedId ? styles.ok : styles.bad}`} id="footer-email-status" role="status">
        {state.errors.email ?? state.message}
      </p>
    </form>
  );
}
