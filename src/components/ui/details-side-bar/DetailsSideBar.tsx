import Image from "next/image";
import type { ReactNode } from "react";
import styles from "./DetailsSideBar.module.css";

export type DetailsSideBarProps = {
  /** Whether the drawer is open (300px wide) or collapsed (50px wide). */
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  /** Drawer content, visible only while expanded. */
  children?: ReactNode;
  "aria-label"?: string;
  className?: string;
};

export function DetailsSideBar({
  expanded,
  onExpandedChange,
  children,
  "aria-label": ariaLabel = "Details menu",
  className,
}: DetailsSideBarProps) {
  const combinedClassName = [
    styles.bar,
    expanded ? styles.expanded : styles.collapsed,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav aria-label={ariaLabel} className={combinedClassName}>
      <button
        aria-expanded={expanded}
        aria-label={expanded ? "Collapse details menu" : "Expand details menu"}
        className={styles.toggle}
        onClick={() => onExpandedChange(!expanded)}
        type="button"
      >
        <Image alt="" aria-hidden="true" height={15} src="/icons/collapse.svg" width={15} />
      </button>
      {expanded ? <div className={styles.drawer}>{children}</div> : null}
    </nav>
  );
}
