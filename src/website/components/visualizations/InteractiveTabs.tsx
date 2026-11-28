"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import styles from "./Visuals.module.css";

export type TabItem = { id: string; label: string; content: ReactNode };

/**
 * Tabs that switch what is shown, with a short fade-and-slide. Arrow keys, Home and End move
 * between tabs, as people expect from tabs.
 */
export function InteractiveTabs({ items, label, onChange }: { items: TabItem[]; label: string; onChange?: (id: string) => void }) {
  const [activeId, setActiveId] = useState(items[0].id);
  const baseId = useId();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const select = (index: number) => {
    const next = items[(index + items.length) % items.length];
    setActiveId(next.id);
    onChange?.(next.id);
    buttons.current[(index + items.length) % items.length]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === "ArrowRight") select(index + 1);
    else if (event.key === "ArrowLeft") select(index - 1);
    else if (event.key === "Home") select(0);
    else if (event.key === "End") select(items.length - 1);
    else return;
    event.preventDefault();
  };

  const active = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className={styles.tabs}>
      <div aria-label={label} className={styles.tabList} role="tablist">
        {items.map((item, index) => (
          <button
            aria-controls={`${baseId}-panel`}
            aria-selected={item.id === active.id}
            className={`${styles.tab} ${item.id === active.id ? styles.tabActive : ""}`}
            id={`${baseId}-${item.id}`}
            key={item.id}
            onClick={() => select(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
            ref={(element) => {
              buttons.current[index] = element;
            }}
            role="tab"
            tabIndex={item.id === active.id ? 0 : -1}
            type="button"
          >
            {item.label}
          </button>
        ))}
      </div>
      <div aria-labelledby={`${baseId}-${active.id}`} className={styles.panel} id={`${baseId}-panel`} key={active.id} role="tabpanel">
        {active.content}
      </div>
    </div>
  );
}
