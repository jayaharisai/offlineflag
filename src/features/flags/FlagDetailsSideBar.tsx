"use client";

import { useState } from "react";
import { DetailsSideBar } from "@/components/ui/details-side-bar";
import { TabPanel, Tabs } from "@/components/ui/tabs";
import { useQueryTab } from "@/hooks/useQueryTab";
import { FlagControlsPanel } from "./FlagControlsPanel";
import { FlagDetailsPanel } from "./FlagDetailsPanel";
import type { FlagRow } from "./flags-data";
import styles from "./FlagDetailsSideBar.module.css";

const panelIds = ["details", "controls"] as const;

const panels = [
  { id: "details", label: "Details" },
  { id: "controls", label: "Controls" },
];

export function FlagDetailsSideBar({
  flag,
  initialPanel,
}: {
  flag: FlagRow;
  /** The `?panel=` value read on the server, so a reload keeps the tab. */
  initialPanel?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const [activePanel, setActivePanel] = useQueryTab(panelIds, initialPanel, "details", "panel");

  return (
    <DetailsSideBar expanded={expanded} onExpandedChange={setExpanded}>
      <div className={styles.panels}>
        <Tabs
          activeId={activePanel}
          aria-label="Flag side panel"
          idPrefix="flag-side"
          items={panels}
          onChange={(id) => setActivePanel(id as (typeof panelIds)[number])}
          variant="segmented"
        />
        <TabPanel activeId={activePanel} idPrefix="flag-side" tabIds={panelIds}>
          {activePanel === "details" ? <FlagDetailsPanel flag={flag} /> : <FlagControlsPanel flag={flag} />}
        </TabPanel>
      </div>
    </DetailsSideBar>
  );
}
