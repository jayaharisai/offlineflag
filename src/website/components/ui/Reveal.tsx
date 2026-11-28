"use client";

import { useEffect, useState, type ComponentPropsWithoutRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { useInView } from "../../hooks/useInView";
import styles from "./Reveal.module.css";

/**
 * - fadeUp: rises 24px while fading in (the default).
 * - mask: wipes in from the bottom edge, for big headlines (wraps the content in one inner block).
 * - scale: grows from 94% out of a slight blur, for panels.
 * - slideX: slides in from the right.
 * - pop: springs up from 80%, for small round controls.
 * - flip: tips up from lying back, for cards.
 */
export type RevealVariant = "fadeUp" | "mask" | "scale" | "slideX" | "pop" | "flip";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  className?: string;
  variant?: RevealVariant;
  /**
   * Animates each direct child instead of the wrapper, one after another. Give each child a
   * `style={{ "--i": n }}` to set its place in the sequence (60ms apart).
   */
  stagger?: boolean;
} & Omit<ComponentPropsWithoutRef<"div">, "children" | "className">;

/**
 * Animates its content into place the first time it scrolls into view. Content that is already on
 * screen when the page loads is never hidden, and with no JavaScript everything stays visible.
 */
export function Reveal({ children, delay = 0, as: Tag = "div", className, variant = "fadeUp", stagger = false, style, ...rest }: RevealProps) {
  const { ref, seen } = useInView<HTMLElement>(0.12);
  const [armed, setArmed] = useState(false);

  // Only content below the fold is hidden first; anything visible at load is left alone.
  useEffect(() => {
    const element = ref.current;
    if (element && element.getBoundingClientRect().top > window.innerHeight * 0.92) setArmed(true);
  }, [ref]);

  // Once the entrance has played, the reveal styles step aside so the content's own transitions apply again.
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    if (!armed || !seen) return;
    const timer = window.setTimeout(() => setSettled(true), delay + 1600);
    return () => window.clearTimeout(timer);
  }, [armed, seen, delay]);

  const animating = armed && !settled;
  const hidden = armed && !seen;
  return (
    <Tag
      {...rest}
      className={[animating && (stagger ? styles.group : styles.reveal), animating && styles[variant], hidden && styles.hidden, className].filter(Boolean).join(" ")}
      ref={ref}
      style={{ ...style, "--delay": `${delay}ms` } as CSSProperties}
    >
      {/* The mask clips an inner box: a fully clipped element would never count as "in view" itself. */}
      {variant === "mask" && !stagger ? <span className={styles.maskInner}>{children}</span> : children}
    </Tag>
  );
}
