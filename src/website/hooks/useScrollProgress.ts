"use client";

import { useEffect, useRef, type RefObject } from "react";

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * Ways to turn an element's position into a number from 0 to 1. `vh` is the viewport height.
 * - enter: 0 when its top reaches the bottom of the screen, 1 once it fills the screen (or is fully shown).
 * - leave: 0 while its bottom is below the screen, 1 when its bottom reaches the top.
 * - exit: 0 at its starting place, 1 when it has scrolled out by its own height (for the first section).
 * - through: 0 when it appears at the bottom, 0.5 when centred, 1 when it disappears at the top.
 * - pin: 0 to 1 while a tall element scrolls past a sticky child of screen height.
 */
export const scrollMeasures = {
  enter: (rect: DOMRect, vh: number) => clamp((vh - rect.top) / Math.max(1, Math.min(rect.height, vh))),
  leave: (rect: DOMRect, vh: number) => clamp((vh - rect.bottom) / vh),
  exit: (rect: DOMRect) => clamp(-rect.top / Math.max(1, rect.height)),
  through: (rect: DOMRect, vh: number) => clamp((vh - rect.top) / (vh + rect.height)),
  pin: (rect: DOMRect, vh: number) => clamp(-rect.top / Math.max(1, rect.height - vh)),
} as const;

export type ScrollMeasure = keyof typeof scrollMeasures;

// One scroll and resize listener for the whole page; every subscriber runs in the same animation frame.
const subscribers = new Set<() => void>();
let frame = 0;

const schedule = () => {
  if (frame) return;
  frame = window.requestAnimationFrame(() => {
    frame = 0;
    subscribers.forEach((run) => run());
  });
};

/** Runs `callback` once now and then at most once per frame while the page scrolls or resizes. */
export function subscribeScroll(callback: () => void) {
  if (subscribers.size === 0) {
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
  }
  subscribers.add(callback);
  callback();
  return () => {
    subscribers.delete(callback);
    if (subscribers.size === 0) {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    }
  };
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Writes each measure as a CSS custom property (`--enter`, `--pin`, …) on the element so its styles can
 * follow the scroll. Off-screen elements are skipped. With reduced motion nothing is written, so the
 * styles fall back to their resting values. `onChange` receives the values whenever they are written.
 */
export function useScrollProgress<Target extends HTMLElement>(
  ref: RefObject<Target | null>,
  measures: readonly ScrollMeasure[],
  onChange?: (values: Partial<Record<ScrollMeasure, number>>) => void,
) {
  const key = measures.join(",");
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion()) return;
    const names = key.split(",") as ScrollMeasure[];
    const last = new Map<ScrollMeasure, number>();

    return subscribeScroll(() => {
      const rect = element.getBoundingClientRect();
      const vh = window.innerHeight;
      // Far off screen: nothing to update until it comes closer.
      if (rect.bottom < -vh || rect.top > vh * 2) return;
      const values: Partial<Record<ScrollMeasure, number>> = {};
      let changed = false;
      for (const name of names) {
        const value = Math.round(scrollMeasures[name](rect, vh) * 1000) / 1000;
        values[name] = value;
        if (last.get(name) === value) continue;
        last.set(name, value);
        element.style.setProperty(`--${name}`, String(value));
        changed = true;
      }
      if (changed) onChangeRef.current?.(values);
    });
  }, [ref, key]);
}
