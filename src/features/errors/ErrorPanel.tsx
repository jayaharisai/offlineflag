import type { ReactNode } from "react";
import { Typography } from "@/components/ui/typography";
import styles from "./ErrorPanel.module.css";

/** A centered message with an action, used by the error and not-found pages. */
export function ErrorPanel({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action: ReactNode;
}) {
  return (
    <div className={styles.panel} role="alert">
      <Typography as="h1" variant="title">
        {title}
      </Typography>
      <Typography as="p" className={styles.text} variant="description">
        {children}
      </Typography>
      {action}
    </div>
  );
}
