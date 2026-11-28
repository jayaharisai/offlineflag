import Image from "next/image";
import type { ReactNode } from "react";
import { Typography } from "../typography";
import styles from "./Tag.module.css";

export type TagProps = {
  children: ReactNode;
  /** Adds a small X button that calls this; omit for a plain label. */
  onRemove?: () => void;
  /** Accessible name of the X button, for example "Remove tag production". */
  removeLabel?: string;
};

/** A small `#EAF2FF` pill used for tags. */
export function Tag({ children, onRemove, removeLabel = "Remove" }: TagProps) {
  return (
    <span className={`${styles.tag} ${onRemove ? styles.removable : ""}`}>
      <Typography as="span" variant="text">{children}</Typography>
      {onRemove ? (
        <button aria-label={removeLabel} className={styles.remove} onClick={onRemove} type="button">
          <Image alt="" aria-hidden="true" height={8} src="/icons/close.svg" width={8} />
        </button>
      ) : null}
    </span>
  );
}
