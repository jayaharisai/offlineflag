import type { CSSProperties, ElementType, ReactNode, Ref } from "react";
import styles from "./Layout.module.css";

/** Centres content, with the page's side padding (64px on desktop, 32px on tablets, 20px on phones). */
export function Container({ children, narrow = false, as: Tag = "div", className }: { children: ReactNode; narrow?: boolean; as?: ElementType; className?: string }) {
  return <Tag className={[styles.container, narrow && styles.narrow, className].filter(Boolean).join(" ")}>{children}</Tag>;
}

/** A full-width band of the page with the standard vertical spacing. */
export function Section({
  children,
  id,
  tone = "default",
  spacing = "default",
  border = false,
  label,
  className,
  ref,
  style,
}: {
  children: ReactNode;
  id?: string;
  tone?: "default" | "alt" | "light";
  spacing?: "default" | "compact" | "hero";
  border?: boolean;
  /** Names the section for screen readers when it has no heading of its own. */
  label?: string;
  className?: string;
  ref?: Ref<HTMLElement>;
  style?: CSSProperties;
}) {
  const classes = [styles.section, tone === "alt" && styles.alt, tone === "light" && styles.light, spacing === "compact" && styles.compact, spacing === "hero" && styles.hero, border && styles.bordered, className].filter(Boolean).join(" ");
  return (
    <section aria-label={label} className={classes} id={id} ref={ref} style={style}>
      {children}
    </section>
  );
}

export function Grid({ children, columns = 3, gap = "1.5rem" }: { children: ReactNode; columns?: 2 | 3 | 4; gap?: string }) {
  return (
    <div className={styles.grid} style={{ "--columns": columns, "--gap": gap } as CSSProperties}>
      {children}
    </div>
  );
}

/** Two columns that stack on tablets and phones; `reverse` puts the second column first on wide screens. */
export function SplitLayout({ children, reverse = false, ratio = "1fr 1fr" }: { children: [ReactNode, ReactNode]; reverse?: boolean; ratio?: string }) {
  return (
    <div className={[styles.split, reverse && styles.reverse].filter(Boolean).join(" ")} style={{ "--split": ratio } as CSSProperties}>
      {children}
    </div>
  );
}

/** Cards that fill the row and wrap as the screen narrows. */
export function CardGrid({ children, min = "17rem" }: { children: ReactNode; min?: string }) {
  return (
    <div className={styles.cardGrid} style={{ "--min": min } as CSSProperties}>
      {children}
    </div>
  );
}

/** A slow, endless row that drifts sideways and pauses on hover. With reduced motion it simply wraps. */
export function Marquee({ children, label, duration = 40 }: { children: ReactNode; label: string; duration?: number }) {
  return (
    <div aria-label={label} className={styles.marquee} role="group" style={{ "--duration": `${duration}s` } as CSSProperties}>
      <div className={styles.marqueeTrack}>{children}</div>
      {/* A second copy makes the loop seamless; it is hidden from screen readers. */}
      <div aria-hidden="true" className={styles.marqueeTrack}>
        {children}
      </div>
    </div>
  );
}
