import { hasControlCharacters } from "./text-rules";
import {
  MAX_RULES,
  MAX_RULE_VALUES,
  RULE_OPERATORS,
  type EnvironmentTargeting,
  type RuleOperator,
} from "@/features/flags/targeting-types";

export type TargetingChange = EnvironmentTargeting & { environmentId: string };

export type TargetingValidation =
  | { valid: true; value: TargetingChange[] }
  | { valid: false; message: string };

const operators = new Set<string>(RULE_OPERATORS.map((operator) => operator.value));
const ruleIdPattern = /^[A-Za-z0-9-]{1,64}$/u;
const uuidPattern = /^[0-9a-f-]{36}$/u;
export const MAX_ENVIRONMENTS_PER_SAVE = 50;

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" && value.trim().length > 0 && value.length <= max && !hasControlCharacters(value);

/**
 * Checks targeting sent from the browser (never trusted): ids, percentages, operators, texts and
 * that every rule serves a value the flag really has.
 */
export function validateTargetingChanges(input: unknown, allowedServes: string[]): TargetingValidation {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_ENVIRONMENTS_PER_SAVE) {
    return { valid: false, message: "There is nothing to save." };
  }

  const changes: TargetingChange[] = [];
  const seen = new Set<string>();
  for (const item of input) {
    const entry = item as Record<string, unknown> | null;
    if (!entry || typeof entry !== "object") return { valid: false, message: "The targeting is not valid." };

    const { environmentId, enabled, percentage, rules } = entry;
    if (typeof environmentId !== "string" || !uuidPattern.test(environmentId) || seen.has(environmentId)) {
      return { valid: false, message: "Choose an environment." };
    }
    seen.add(environmentId);
    if (typeof enabled !== "boolean") return { valid: false, message: "The status is not valid." };
    if (typeof percentage !== "number" || !Number.isInteger(percentage) || percentage < 0 || percentage > 100) {
      return { valid: false, message: "The rollout must be a whole number from 0 to 100." };
    }
    if (!Array.isArray(rules) || rules.length > MAX_RULES) {
      return { valid: false, message: `Use up to ${MAX_RULES} rules per environment.` };
    }

    const cleanRules = [];
    const ruleIds = new Set<string>();
    for (const rawRule of rules) {
      const rule = rawRule as Record<string, unknown> | null;
      if (!rule || typeof rule !== "object") return { valid: false, message: "A rule is not valid." };
      const { id, attribute, operator, values, serve } = rule;

      if (typeof id !== "string" || !ruleIdPattern.test(id) || ruleIds.has(id)) {
        return { valid: false, message: "A rule is not valid." };
      }
      ruleIds.add(id);
      if (!isText(attribute, 100)) return { valid: false, message: "Every rule needs an attribute (up to 100 characters)." };
      if (typeof operator !== "string" || !operators.has(operator)) return { valid: false, message: "Choose an operator for every rule." };
      if (!Array.isArray(values) || values.length === 0 || values.length > MAX_RULE_VALUES || !values.every((value) => isText(value, 200))) {
        return { valid: false, message: `Every rule needs 1 to ${MAX_RULE_VALUES} values (up to 200 characters each).` };
      }
      if (typeof serve !== "string" || !allowedServes.includes(serve)) {
        return { valid: false, message: "A rule serves a value this flag does not have." };
      }
      cleanRules.push({
        id,
        attribute: (attribute as string).trim(),
        operator: operator as RuleOperator,
        values: (values as string[]).map((value) => value.trim()),
        serve,
      });
    }
    changes.push({ environmentId, enabled, percentage, rules: cleanRules });
  }
  return { valid: true, value: changes };
}
