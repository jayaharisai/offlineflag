/**
 * How a flag is served in one environment. Evaluation order: if the environment is off, everyone
 * gets the "off" variation; otherwise the rules are checked top to bottom and the first match wins;
 * traffic that matches no rule gets the "on" variation for `percentage` percent of users and the
 * "off" variation for the rest. For a boolean flag "on" is true and "off" is false; for other
 * flags "on" is the first variation and "off" is the second.
 */
export const RULE_OPERATORS = [
  { value: "equals", label: "is" },
  { value: "not_equals", label: "is not" },
  { value: "contains", label: "contains" },
  { value: "starts_with", label: "starts with" },
  { value: "ends_with", label: "ends with" },
  { value: "one_of", label: "is one of" },
  { value: "not_one_of", label: "is not one of" },
] as const;

export type RuleOperator = (typeof RULE_OPERATORS)[number]["value"];

export type TargetingRule = {
  id: string;
  /** The user attribute to look at, for example "country" or "plan". */
  attribute: string;
  operator: RuleOperator;
  /** One value, or several for "is one of". */
  values: string[];
  /** The variation served when the rule matches. */
  serve: string;
};

export type EnvironmentTargeting = {
  enabled: boolean;
  /** Share of traffic (0 to 100) served the "on" variation when no rule matches. */
  percentage: number;
  rules: TargetingRule[];
};

export const noTargeting: EnvironmentTargeting = { enabled: false, percentage: 0, rules: [] };

export const MAX_RULES = 20;
export const MAX_RULE_VALUES = 20;

/** The values a flag can serve, which a rule picks from. */
export function serveOptions(flag: { variant: string; variations: string[] }): string[] {
  return flag.variant === "boolean" ? ["true", "false"] : flag.variations;
}

const operatorLabel = (operator: RuleOperator) =>
  RULE_OPERATORS.find((candidate) => candidate.value === operator)?.label ?? operator;

export const describeRule = (rule: TargetingRule) =>
  `${rule.attribute} ${operatorLabel(rule.operator)} ${rule.values.join(", ")} → serve ${rule.serve}`;

/** Plain-language lines for what changes between two settings of one environment. Empty when nothing changed. */
export function describeTargetingChange(before: EnvironmentTargeting, after: EnvironmentTargeting): string[] {
  const lines: string[] = [];
  if (before.enabled !== after.enabled) {
    lines.push(`Status: ${before.enabled ? "On" : "Off"} → ${after.enabled ? "On" : "Off"}`);
  }
  if (before.percentage !== after.percentage) {
    lines.push(`Rollout: ${before.percentage}% → ${after.percentage}%`);
  }
  const beforeRules = new Map(before.rules.map((rule) => [rule.id, describeRule(rule)]));
  const afterIds = new Set(after.rules.map((rule) => rule.id));
  for (const rule of after.rules) {
    const previous = beforeRules.get(rule.id);
    if (previous === undefined) lines.push(`Rule added: ${describeRule(rule)}`);
    else if (previous !== describeRule(rule)) lines.push(`Rule changed: ${describeRule(rule)}`);
  }
  for (const rule of before.rules) {
    if (!afterIds.has(rule.id)) lines.push(`Rule removed: ${describeRule(rule)}`);
  }
  // Same rules in a different order is a real change, since the first match wins.
  const sameSet = before.rules.length === after.rules.length && before.rules.every((rule) => afterIds.has(rule.id));
  if (sameSet && before.rules.some((rule, index) => rule.id !== after.rules[index].id)) {
    lines.push("Rule order changed");
  }
  return lines;
}
