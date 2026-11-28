import type { ReactNode } from "react";
import styles from "./Visuals.module.css";

/** A browser-style window frame that holds a made-up screen of the product. */
export function ProductMockup({ title, children, label }: { title: string; children: ReactNode; label?: string }) {
  return (
    <div aria-label={label ?? `${title} (illustration)`} className={styles.mockup} role="img">
      <div aria-hidden="true">
        <div className={styles.chrome}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.chromeTitle}>{title}</span>
        </div>
        {children}
      </div>
    </div>
  );
}
