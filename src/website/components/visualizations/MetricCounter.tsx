"use client";

import { useCountUp } from "../../hooks/useCountUp";
import { useInView } from "../../hooks/useInView";
import styles from "./Visuals.module.css";

/** A big number that counts up when it scrolls into view. `placeholder` adds a visible label so it is never mistaken for a real figure. */
export function MetricCounter({ value, suffix = "", label, note, placeholder = false }: { value: number; suffix?: string; label: string; note?: string; placeholder?: boolean }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.4);
  const shown = useCountUp(value, seen);

  return (
    <div className={styles.metric} ref={ref}>
      {placeholder ? <span className={styles.badge}>Placeholder</span> : null}
      <span aria-label={`${value}${suffix}`} className={`${styles.metricValue} w-gradient-text`}>
        <span aria-hidden="true">
          {shown}
          {suffix}
        </span>
      </span>
      <span className={styles.metricLabel}>{label}</span>
      {note ? <span className={styles.metricNote}>{note}</span> : null}
    </div>
  );
}
