"use client";

import Link from "next/link";
import { TabPanel, Tabs } from "@/components/ui/tabs";
import { Typography } from "@/components/ui/typography";
import type { EnvironmentOption } from "@/features/environments/environment-types";
import { useQueryTab } from "@/hooks/useQueryTab";
import { useFlagStatus } from "./flag-status";
import type { FlagRow } from "./flags-data";
import { TargetingEditor } from "./TargetingEditor";
import styles from "./FlagDetailsTabs.module.css";

const flagDetailsTabIds = ["targeting", "monitoring"] as const;

const flagDetailsTabs = [
  { id: "targeting", label: "Targeting" },
  { id: "monitoring", label: "Monitoring" },
];

export function FlagDetailsTabs({
  flag,
  environments,
  initialTab,
}: {
  flag: FlagRow;
  /** The environments of the project chosen in the sidebar. */
  environments: EnvironmentOption[];
  initialTab?: string;
}) {
  const { enabled: flagIsOn } = useFlagStatus();
  const [activeTab, setActiveTab] = useQueryTab(flagDetailsTabIds, initialTab, "targeting");

  return (
    <section className={styles.section}>
      <Tabs
        activeId={activeTab}
        aria-label="Flag details"
        idPrefix="flag-details"
        items={flagDetailsTabs}
        onChange={(id) => setActiveTab(id as (typeof flagDetailsTabIds)[number])}
      />

      <TabPanel activeId={activeTab} idPrefix="flag-details" tabIds={flagDetailsTabIds}>
        {activeTab === "targeting" && !flagIsOn ? (
          <Typography as="p" variant="description">
            This flag is off. Turn on its status in the Controls panel on the right to set up
            targeting.
          </Typography>
        ) : activeTab === "targeting" && environments.length === 0 ? (
          <Typography as="p" variant="description">
            This project has no environments yet.{" "}
            <Link href="/dashboard/settings?tab=environments">Create one in Settings</Link>.
          </Typography>
        ) : activeTab === "targeting" ? (
          <TargetingEditor environments={environments} flag={flag} key={flag.id} />
        ) : (
          <div className={styles.monitoringPlaceholder}>
            <Typography as="h2" variant="heading1">
              Monitoring
            </Typography>
            <Typography as="p" variant="description">
              Monitoring data will appear here.
            </Typography>
          </div>
        )}
      </TabPanel>
    </section>
  );
}
