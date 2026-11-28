"use client";

import Image from "next/image";
import { useState } from "react";
import { EnvironmentCard } from "@/components/ui/environment-card";
import { PrimaryInput } from "@/components/ui/primary-input";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { SlideTransition } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { ToggleSwitch } from "@/components/ui/toggle-switch";
import { Typography } from "@/components/ui/typography";
import { saveFlagTargetingChanges } from "@/app/actions/flags";
import type { EnvironmentOption } from "@/features/environments/environment-types";
import type { FlagRow } from "./flags-data";
import { ReleaseDialog, ReviewChangesDialog, type EnvironmentChange } from "./TargetingDialogs";
import { TargetingRulesEditor } from "./TargetingRulesEditor";
import {
  describeTargetingChange,
  noTargeting,
  serveOptions,
  type EnvironmentTargeting,
} from "./targeting-types";
import styles from "./TargetingEditor.module.css";

type TargetingByEnvironment = Record<string, EnvironmentTargeting>;

const targetingOf = (map: TargetingByEnvironment, environmentId: string) => map[environmentId] ?? noTargeting;

/**
 * The Targeting tab of a flag: pick an environment, then set its status, rollout and rules. Edits
 * are a draft until Review & Save lists what will change and saves it; Release is the one shortcut
 * that saves straight away (on, 100% of traffic).
 */
export function TargetingEditor({ environments, flag }: { flag: FlagRow; environments: EnvironmentOption[] }) {
  const { showToast } = useToast();
  const [saved, setSaved] = useState<TargetingByEnvironment>(flag.environments);
  const [draft, setDraft] = useState<TargetingByEnvironment>(flag.environments);
  const [chosenEnvironment, setChosenEnvironment] = useState(() => environments[0]?.id ?? "");
  const [showRules, setShowRules] = useState(false);
  const [dialog, setDialog] = useState<"review" | "release" | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Environments can change (another project, or one deleted), so fall back to the first.
  const selected = environments.find((environment) => environment.id === chosenEnvironment) ?? environments[0];
  const environmentId = selected.id;
  const current = targetingOf(draft, environmentId);

  const choices = serveOptions(flag);
  const onValue = flag.variant === "boolean" ? "true" : (flag.variations[0] ?? "the first variation");
  const offValue = flag.variant === "boolean" ? "false" : (flag.variations[1] ?? "the second variation");

  const update = (patch: Partial<EnvironmentTargeting>) =>
    setDraft((previous) => ({ ...previous, [environmentId]: { ...targetingOf(previous, environmentId), ...patch } }));

  const changes: EnvironmentChange[] = environments
    .map((environment) => ({
      environmentId: environment.id,
      label: environment.label,
      lines: describeTargetingChange(targetingOf(saved, environment.id), targetingOf(draft, environment.id)),
    }))
    .filter((change) => change.lines.length > 0);

  const hasIncompleteRule = Object.values(draft).some((targeting) =>
    targeting.rules.some((rule) => rule.attribute.trim() === "" || rule.values.length === 0),
  );

  const save = async (toSave: Record<string, EnvironmentTargeting>) => {
    setIsSaving(true);
    const result = await saveFlagTargetingChanges(
      flag.id,
      Object.entries(toSave).map(([id, targeting]) => ({ environmentId: id, ...targeting })),
    );
    setIsSaving(false);
    if (!result.ok) showToast(result.message ?? "Could not save the changes.");
    return result.ok;
  };

  const reviewAndSave = () => {
    if (hasIncompleteRule) {
      showToast("Give every rule an attribute and at least one value before saving.");
      return;
    }
    setDialog("review");
  };

  const confirmReview = async () => {
    const toSave = Object.fromEntries(changes.map((change) => [change.environmentId, targetingOf(draft, change.environmentId)]));
    if (await save(toSave)) {
      setSaved((previous) => ({ ...previous, ...toSave }));
      setDialog(null);
      showToast("Changes saved.", { variant: "success" });
    }
  };

  // Release turns the environment fully on and leaves its saved rules alone, so unsaved edits are not swept along.
  const confirmRelease = async () => {
    const released = { ...targetingOf(saved, environmentId), enabled: true, percentage: 100 };
    if (await save({ [environmentId]: released })) {
      setSaved((previous) => ({ ...previous, [environmentId]: released }));
      update({ enabled: true, percentage: 100 });
      setDialog(null);
      showToast(`Released in ${selected.label}.`, { variant: "success" });
    }
  };

  const description = !current.enabled
    ? "This environment is off, so everyone is served the off value and the rules below are not checked."
    : `Rules are checked top to bottom. Everyone else is served ${onValue} for ${current.percentage}% of users and ${offValue} for the rest.`;

  return (
    <div className={styles.targetingContent}>
      <div className={styles.environments}>
        {environments.map((environment) => (
          <EnvironmentCard
            active={environment.id === environmentId}
            color={environment.color}
            key={environment.id}
            label={environment.label}
            onClick={() => setChosenEnvironment(environment.id)}
          />
        ))}
      </div>
      <SlideTransition
        activeId={environmentId}
        className={styles.environmentData}
        order={environments.map((environment) => environment.id)}
      >
        <Typography as="h2" className={styles.configurationTitle} variant="heading1">
          Targeting configuration for {selected.label}
        </Typography>
        <div aria-label="Targeting configuration" className={styles.configurationCard}>
          <Typography as="h3" className={styles.trafficHeading} variant="text">
            All traffic
          </Typography>
          <span aria-hidden="true" className={styles.trafficConnector} />
          <div className={styles.trafficRuleCard}>
            <div className={styles.ruleContent}>
              <Typography as="span" variant="text">
                Flag is
              </Typography>
              <ToggleSwitch
                aria-label="Flag enabled"
                checked={current.enabled}
                onCheckedChange={(checked) =>
                  // Switching on at 0% would serve nothing, so it starts at 100%.
                  update({ enabled: checked, percentage: checked && current.percentage === 0 ? 100 : current.percentage })
                }
              />
              <Typography as="span" variant="text">
                Serving
              </Typography>
              <span aria-hidden="true" className={styles.servingDiamond} style={{ backgroundColor: selected.color }} />
              <Typography as="span" variant="text">
                {current.enabled ? onValue : offValue}
              </Typography>
              {current.enabled ? (
                // One unit that never breaks across lines: "to [ 40 ] % of traffic".
                <span className={styles.rolloutGroup}>
                  <Typography as="span" variant="text">
                    to
                  </Typography>
                  <PrimaryInput
                    className={styles.percentInput}
                    hideLabel
                    inputMode="numeric"
                    label="Rollout percentage"
                    max={100}
                    min={0}
                    onChange={(event) => {
                      const typed = Number.parseInt(event.currentTarget.value, 10);
                      update({ percentage: Number.isNaN(typed) ? 0 : Math.min(100, Math.max(0, typed)) });
                    }}
                    placeholder="0"
                    type="number"
                    value={current.percentage}
                    width="5rem"
                  />
                  <Typography as="span" variant="text">
                    % of traffic
                  </Typography>
                </span>
              ) : (
                <Typography as="span" variant="text">
                  to all traffic
                </Typography>
              )}
            </div>
            <SecondaryButton className={styles.releaseButton} onClick={() => setDialog("release")}>
              <span className={styles.releaseContent}>
                <Image alt="" aria-hidden="true" height={20} src="/logo/logo.svg" width={17} />
                <span>Release</span>
              </span>
            </SecondaryButton>
          </div>
          <span aria-hidden="true" className={styles.trafficConnector} />
          <Typography as="p" className={styles.trafficDescription} variant="description">
            {description}
          </Typography>
          <button
            aria-expanded={showRules}
            className={styles.viewRulesButton}
            onClick={() => setShowRules((shown) => !shown)}
            type="button"
          >
            <Typography as="span" variant="description">
              {showRules ? "Hide targeting rules" : `View targeting rules (${current.rules.length})`}
            </Typography>
          </button>
        </div>
        {showRules && (
          <TargetingRulesEditor
            onChange={(rules) => update({ rules })}
            rules={current.rules}
            serveChoices={choices}
          />
        )}
        <Typography as="p" className={styles.configurationNote} variant="description">
          If Offlineflag is unreachable, SDKs will serve the default defined in your code.
        </Typography>
        <SecondaryButton
          className={styles.reviewSaveButton}
          disabled={changes.length === 0}
          onClick={reviewAndSave}
        >
          Review &amp; Save
        </SecondaryButton>
      </SlideTransition>
      <ReviewChangesDialog
        changes={changes}
        isSaving={isSaving}
        onClose={() => setDialog(null)}
        onConfirm={() => void confirmReview()}
        open={dialog === "review"}
      />
      <ReleaseDialog
        environmentLabel={selected.label}
        flagName={flag.name}
        isSaving={isSaving}
        onClose={() => setDialog(null)}
        onConfirm={() => void confirmRelease()}
        open={dialog === "release"}
      />
    </div>
  );
}
