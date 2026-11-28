"use client";

import { useRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from "react";
import { useScrollProgress, type ScrollMeasure } from "../../hooks/useScrollProgress";

type ScrollProgressProps = {
  children?: ReactNode;
  /** Which positions to expose; each becomes a CSS custom property of the same name, from 0 to 1. */
  measures: readonly ScrollMeasure[];
  as?: ElementType;
} & Omit<ComponentPropsWithoutRef<"div">, "children">;

/**
 * Lets server-rendered sections follow the scroll: it renders one element and keeps `--enter`, `--exit`,
 * `--through`, … up to date on it. Styles must read them with a resting fallback, such as
 * `var(--exit, 0)`, which is also what reduced motion and no-JavaScript visitors see.
 */
export function ScrollProgress({ children, measures, as: Tag = "div", ...rest }: ScrollProgressProps) {
  const ref = useRef<HTMLElement>(null);
  useScrollProgress(ref, measures);
  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
