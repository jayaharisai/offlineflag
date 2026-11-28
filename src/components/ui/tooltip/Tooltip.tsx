import { useId, type ReactNode } from "react";
import { Typography } from "../typography";
import styles from "./Tooltip.module.css";

export type TooltipProps = {
  /** Message to show. Without it the children render untouched. */
  content?: ReactNode;
  /** Where the bubble lines up with the trigger. */
  align?: "start" | "center" | "end";
  children: ReactNode;
};

/** Shows a small black bubble under the trigger on hover or keyboard focus (CSS only). */
export function Tooltip({ content, align = "center", children }: TooltipProps) {
  const id = useId();
  if (!content) return <>{children}</>;

  return (
    // The wrapper takes hover and focus because a disabled button receives neither.
    <span aria-describedby={id} className={styles.trigger} tabIndex={0}>
      <span className={styles.target}>{children}</span>
      <span
        className={`${styles.bubble} ${styles[align]}`}
        id={id}
        role="tooltip"
      >
        <Typography as="span" className={styles.message} variant="text">
          {content}
        </Typography>
      </span>
    </span>
  );
}
