"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./DocParts.module.css";

/** A code sample on the dark website, with a Copy button. */
export function DocCode({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard access: the code is still selectable by hand.
    }
  };

  return (
    <figure className={styles.code}>
      <figcaption className={styles.codeHead}>
        <span>{label}</span>
        <button className={styles.copy} onClick={() => void copy()} type="button">
          {copied ? "Copied" : "Copy"}
        </button>
      </figcaption>
      <pre className={styles.pre} tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
