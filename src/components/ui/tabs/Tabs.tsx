"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Typography } from "@/components/ui/typography";
import styles from "./Tabs.module.css";

const INDICATOR_HEIGHT = 3;

export type TabItem = { id: string; label: string };

export type TabsProps = {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  /** Prefix for tab ids (`<idPrefix>-<id>-tab`); the panel should use `<idPrefix>-panel`. */
  idPrefix: string;
  "aria-label": string;
  className?: string;
  /**
   * `underline` (default) marks the active tab with a 3px line. `segmented` fills the width with
   * equal-size tabs and slides a highlighted pill behind the active one.
   */
  variant?: "underline" | "segmented";
};

export function getTabId(idPrefix: string, id: string) {
  return `${idPrefix}-${id}-tab`;
}

export function getTabPanelId(idPrefix: string) {
  return `${idPrefix}-panel`;
}

export function Tabs({
  items,
  activeId,
  onChange,
  idPrefix,
  "aria-label": ariaLabel,
  className,
  variant = "underline",
}: TabsProps) {
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [animate, setAnimate] = useState(false);

  // Measure the active tab so a single indicator can slide between tabs.
  useLayoutEffect(() => {
    const measure = () => {
      const tab = tabRefs.current[activeId];
      if (!tab) return;
      const segmented = variant === "segmented";
      setIndicator({
        x: tab.offsetLeft,
        y: segmented ? tab.offsetTop : tab.offsetTop + tab.offsetHeight - INDICATOR_HEIGHT,
        width: tab.offsetWidth,
        height: segmented ? tab.offsetHeight : INDICATOR_HEIGHT,
      });
    };
    measure();
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [activeId, items, variant]);

  // Enable the transition only after the first position is set, so tabs don't slide in on load.
  useLayoutEffect(() => {
    if (!indicator || animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [indicator, animate]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const index = items.findIndex((item) => item.id === activeId);
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % items.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + items.length) % items.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = items.length - 1;
    else return;
    event.preventDefault();
    const nextId = items[next].id;
    onChange(nextId);
    tabRefs.current[nextId]?.focus();
  };

  return (
    <div
      aria-label={ariaLabel}
      className={[
        styles.tabs,
        variant === "segmented" ? styles.segmented : "",
        indicator ? styles.measured : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      ref={listRef}
      role="tablist"
    >
      {indicator ? (
        <span
          aria-hidden="true"
          className={`${styles.indicator} ${animate ? styles.animated : ""}`}
          style={{
            transform: `translate(${indicator.x}px, ${indicator.y}px)`,
            width: indicator.width,
            height: indicator.height,
          }}
        />
      ) : null}
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            aria-controls={getTabPanelId(idPrefix)}
            aria-selected={active}
            className={active ? styles.activeTab : styles.tab}
            id={getTabId(idPrefix, item.id)}
            key={item.id}
            onClick={() => onChange(item.id)}
            onKeyDown={handleKeyDown}
            ref={(element) => {
              tabRefs.current[item.id] = element;
            }}
            role="tab"
            tabIndex={active ? 0 : -1}
            type="button"
          >
            <Typography as="span" variant="text">{item.label}</Typography>
          </button>
        );
      })}
    </div>
  );
}
