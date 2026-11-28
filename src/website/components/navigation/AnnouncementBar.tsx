"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { CloseIcon } from "../ui/Icons";
import styles from "./Navigation.module.css";

const STORAGE_KEY = "website-announcement-dismissed";

// The bar tells the page when it changes by firing a custom event, since `storage` only fires in other tabs.
const subscribe = (notify: () => void) => {
  window.addEventListener("website-announcement", notify);
  return () => window.removeEventListener("website-announcement", notify);
};

const isDismissed = () => {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

/** A thin strip above the header. It can be closed, and stays closed on later visits. */
export function AnnouncementBar({ text, link }: { text: string; link: { label: string; href: string } }) {
  // The server always shows it; a visitor who closed it earlier has it hidden as soon as the page loads.
  const dismissed = useSyncExternalStore(subscribe, isDismissed, () => false);
  if (dismissed) return null;

  return (
    <div className={styles.announcement} role="region" aria-label="Announcement">
      <span>{text}</span>
      <Link href={link.href}>{link.label} →</Link>
      <button
        aria-label="Dismiss announcement"
        className={styles.dismiss}
        onClick={() => {
          try {
            window.localStorage.setItem(STORAGE_KEY, "1");
          } catch {
            // Private browsing can block storage; the bar then returns on the next visit, which is fine.
          }
          window.dispatchEvent(new Event("website-announcement"));
        }}
        type="button"
      >
        <CloseIcon size={14} />
      </button>
    </div>
  );
}
