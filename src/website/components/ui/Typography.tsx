import type { ReactNode } from "react";
import styles from "./Typography.module.css";

export function EyebrowLabel({ children }: { children: ReactNode }) {
  return (
    <p className={styles.eyebrow}>
      <span aria-hidden="true" className={styles.dot} />
      {children}
    </p>
  );
}

/** A few words that fade from lime to white to lavender, for use inside a big headline. */
export function GradientText({ children }: { children: ReactNode }) {
  return <span className="w-gradient-text">{children}</span>;
}

/** An optional small label, a big headline and a supporting paragraph, used at the top of every section. */
export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  as: Tag = "h2",
  hero = false,
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  /** The larger size used for the very first headline on a page. */
  hero?: boolean;
}) {
  return (
    <header className={`${styles.heading} ${align === "center" ? styles.center : ""}`}>
      {eyebrow ? <EyebrowLabel>{eyebrow}</EyebrowLabel> : null}
      <Tag className={`${styles.title} ${hero ? styles.titleHero : ""}`}>{title}</Tag>
      {text ? <p className={styles.text}>{text}</p> : null}
    </header>
  );
}
