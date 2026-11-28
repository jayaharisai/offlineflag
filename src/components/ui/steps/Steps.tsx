import type { ReactNode } from "react";
import { Typography } from "../typography";
import styles from "./Steps.module.css";

export type StepStatus = "active" | "done" | "locked";

export type StepItem = {
  id: string;
  title: string;
  /** `active` shows `children`, `done` shows `summary` with a check, `locked` shows only the title. */
  status: StepStatus;
  children?: ReactNode;
  /** Shown instead of `children` once the step is done, for example the choice that was made. */
  summary?: ReactNode;
  /** Makes the title of a done step a button that goes back to it. */
  onSelect?: () => void;
};

export type StepsProps = {
  steps: StepItem[];
  ariaLabel: string;
};

/** A vertical list of numbered steps joined by a line: the current one open, finished ones checked, later ones dimmed. */
export function Steps({ steps, ariaLabel }: StepsProps) {
  return (
    <ol aria-label={ariaLabel} className={styles.steps}>
      {steps.map((step, index) => (
        <li
          aria-current={step.status === "active" ? "step" : undefined}
          className={`${styles.step} ${styles[step.status]}`}
          id={step.id}
          key={step.id}
        >
          <span aria-hidden="true" className={styles.marker}>
            {step.status === "done" ? "✓" : index + 1}
          </span>
          <div className={styles.content}>
            <Typography as="h3" className={styles.title} variant="heading1">
              {step.status === "done" && step.onSelect ? (
                <button className={styles.titleButton} onClick={step.onSelect} type="button">
                  {step.title}
                </button>
              ) : (
                step.title
              )}
            </Typography>
            {step.status === "active" ? <div className={styles.body}>{step.children}</div> : null}
            {step.status === "done" && step.summary ? <div className={styles.summary}>{step.summary}</div> : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
