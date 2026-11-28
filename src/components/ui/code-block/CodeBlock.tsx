"use client";

import { useEffect, useRef, useState } from "react";
import { OutlineButton } from "../outline-button";
import { Typography } from "../typography";
import styles from "./CodeBlock.module.css";

export type CodeBlockProps = {
  /** The code or command to show. Line breaks and indentation are kept. */
  code: string;
  /** A short label above the code, for example "Request" or "JavaScript". */
  label?: string;
};

/** A block of code with a Copy button. Monospace is used here only, so code lines up; everything else is DM Sans. */
export function CodeBlock({ code, label }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const codeRef = useRef<HTMLPreElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Without clipboard access, select the code so it can be copied by hand.
      const range = document.createRange();
      if (codeRef.current) range.selectNodeContents(codeRef.current);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  };

  return (
    <figure className={`of-dark ${styles.block}`}>
      <figcaption className={styles.header}>
        <Typography as="span" variant="label">
          {label ?? "Code"}
        </Typography>
        <OutlineButton aria-live="polite" className={styles.copy} onClick={() => void copy()}>
          {copied ? "Copied" : "Copy"}
        </OutlineButton>
      </figcaption>
      <pre className={styles.pre} ref={codeRef} tabIndex={0}>
        <code>{code}</code>
      </pre>
    </figure>
  );
}
