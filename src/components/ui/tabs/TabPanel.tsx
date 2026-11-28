"use client";

import type { ReactNode } from "react";
import { SlideTransition } from "./SlideTransition";
import { getTabId, getTabPanelId } from "./Tabs";
import styles from "./TabPanel.module.css";

export type TabPanelProps = {
  /** Same prefix passed to `Tabs`. */
  idPrefix: string;
  activeId: string;
  /** Tab ids in display order, used to slide content in the direction of travel. */
  tabIds: readonly string[];
  children: ReactNode;
  className?: string;
};

export function TabPanel({ idPrefix, activeId, tabIds, children, className }: TabPanelProps) {
  return (
    <div
      aria-labelledby={getTabId(idPrefix, activeId)}
      className={[styles.panel, className].filter(Boolean).join(" ")}
      id={getTabPanelId(idPrefix)}
      role="tabpanel"
      tabIndex={0}
    >
      <SlideTransition activeId={activeId} order={tabIds}>
        {children}
      </SlideTransition>
    </div>
  );
}
