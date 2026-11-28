"use client";

import { useState } from "react";
import { DropDown } from "@/components/ui/drop-down";
import { PrimaryInput } from "@/components/ui/primary-input";
import { SecondaryButton } from "@/components/ui/secondary-button";
import { Typography } from "@/components/ui/typography";
import {
  MAX_RULES,
  RULE_OPERATORS,
  type RuleOperator,
  type TargetingRule,
} from "./targeting-types";
import styles from "./TargetingEditor.module.css";

const operatorOptions = RULE_OPERATORS.map(({ value, label }) => ({ value, label }));

const splitValues = (text: string) =>
  text
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

function RuleRow({
  index,
  isFirst,
  isLast,
  onChange,
  onMove,
  onRemove,
  rule,
  serveChoices,
}: {
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (rule: TargetingRule) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  rule: TargetingRule;
  serveChoices: string[];
}) {
  // The values are typed as one comma-separated text; keeping the text here lets a trailing comma stay while typing.
  const [valuesText, setValuesText] = useState(rule.values.join(", "));
  const n = index + 1;

  return (
    <li className={styles.ruleRow}>
      <PrimaryInput
        autoComplete="off"
        label={`Attribute ${n}`}
        maxLength={100}
        onChange={(event) => onChange({ ...rule, attribute: event.currentTarget.value })}
        placeholder="country"
        value={rule.attribute}
      />
      <DropDown
        label={`Operator ${n}`}
        onChange={(value) => onChange({ ...rule, operator: value as RuleOperator })}
        options={operatorOptions}
        value={rule.operator}
      />
      <PrimaryInput
        autoComplete="off"
        label={`Values ${n}`}
        onChange={(event) => {
          setValuesText(event.currentTarget.value);
          onChange({ ...rule, values: splitValues(event.currentTarget.value) });
        }}
        placeholder="IN, US (separate with commas)"
        value={valuesText}
      />
      <DropDown
        label={`Serve ${n}`}
        onChange={(value) => onChange({ ...rule, serve: value })}
        options={serveChoices.map((choice) => ({ value: choice, label: choice }))}
        value={rule.serve}
      />
      <div className={styles.ruleActions}>
        <button aria-label={`Move rule ${n} up`} className={styles.iconButton} disabled={isFirst} onClick={() => onMove(-1)} type="button">
          ↑
        </button>
        <button aria-label={`Move rule ${n} down`} className={styles.iconButton} disabled={isLast} onClick={() => onMove(1)} type="button">
          ↓
        </button>
        <button aria-label={`Remove rule ${n}`} className={styles.iconButton} onClick={onRemove} type="button">
          ✕
        </button>
      </div>
    </li>
  );
}

/** The ordered list of targeting rules for one environment: add, edit, reorder and remove. */
export function TargetingRulesEditor({
  onChange,
  rules,
  serveChoices,
}: {
  rules: TargetingRule[];
  onChange: (rules: TargetingRule[]) => void;
  /** The values a rule can serve (the flag's variations). */
  serveChoices: string[];
}) {
  const move = (index: number, direction: -1 | 1) => {
    const next = [...rules];
    [next[index], next[index + direction]] = [next[index + direction], next[index]];
    onChange(next);
  };

  return (
    <section aria-label="Targeting rules" className={styles.rulesSection}>
      <Typography as="h3" variant="heading1">
        Targeting rules
      </Typography>
      <Typography as="p" variant="description">
        Rules are checked from top to bottom and the first one that matches decides the value. Users
        that match no rule get the rollout above.
      </Typography>
      {rules.length > 0 ? (
        <ol className={styles.ruleList}>
          {rules.map((rule, index) => (
            <RuleRow
              index={index}
              isFirst={index === 0}
              isLast={index === rules.length - 1}
              key={rule.id}
              onChange={(next) => onChange(rules.map((current) => (current.id === rule.id ? next : current)))}
              onMove={(direction) => move(index, direction)}
              onRemove={() => onChange(rules.filter((current) => current.id !== rule.id))}
              rule={rule}
              serveChoices={serveChoices}
            />
          ))}
        </ol>
      ) : (
        <Typography as="p" variant="description">
          No rules yet.
        </Typography>
      )}
      <div className={styles.rulesFooter}>
        <SecondaryButton
          disabled={rules.length >= MAX_RULES || serveChoices.length === 0}
          onClick={() =>
            onChange([
              ...rules,
              { id: crypto.randomUUID(), attribute: "", operator: "equals", values: [], serve: serveChoices[0] },
            ])
          }
        >
          + Add rule
        </SecondaryButton>
        <Typography as="span" variant="description2">
          {rules.length} of {MAX_RULES} rules
        </Typography>
      </div>
    </section>
  );
}
