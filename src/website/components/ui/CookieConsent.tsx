"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { PrimaryButton, SecondaryButton } from "./Buttons";
import styles from "./CookieConsent.module.css";

const COOKIE = "website_cookie_consent";

const subscribe = (notify: () => void) => {
  window.addEventListener("website-consent", notify);
  return () => window.removeEventListener("website-consent", notify);
};

const readChoice = () => document.cookie.split("; ").find((part) => part.startsWith(`${COOKIE}=`))?.split("=")[1] ?? "";

/** Asks once about cookies and remembers the answer for a year. */
export function CookieConsent() {
  // On the server nothing is shown; the banner appears after load for visitors who have not answered yet.
  const choice = useSyncExternalStore(subscribe, readChoice, () => "answered");
  if (choice) return null;

  const answer = (value: "accepted" | "rejected") => {
    document.cookie = `${COOKIE}=${value}; path=/; max-age=31536000; samesite=lax`;
    window.dispatchEvent(new Event("website-consent"));
  };

  return (
    <div aria-label="Cookie preferences" className={styles.banner} role="dialog">
      <p className={styles.text}>
        We use only the cookies this site needs to work. If we ever add anything optional, such as analytics, it will follow your choice
        here. <Link href="/cookies">Read the cookie policy</Link>.
      </p>
      <div className={styles.buttons}>
        <SecondaryButton onClick={() => answer("rejected")} size="small">
          Reject optional
        </SecondaryButton>
        <PrimaryButton onClick={() => answer("accepted")} size="small">
          Accept all
        </PrimaryButton>
      </div>
    </div>
  );
}
