import { createHash } from "node:crypto";
import { ApiError } from "./errors";

export type EvalRule = { id: string; attribute: string; operator: string; values: string[]; serve: string };
export type EvalEnvironment = { enabled: boolean; percentage: number; rules: EvalRule[] };
export type EvalFlag = {
  key: string;
  variant: string;
  variations: string[];
  enabled: boolean;
  environments: Record<string, EvalEnvironment>;
};

export type Evaluation = {
  value: unknown;
  /** The variation served, as text ("true", "false", or one of the flag's values). */
  variation: string;
  reason: "flag_off" | "environment_off" | "rule" | "rollout_in" | "rollout_out";
  rule_id?: string;
  bucket?: number;
};

/** The same bucket rule every language guide uses: the first 4 bytes of SHA-256("<flagKey>:<userId>") modulo 100. */
export const bucketOf = (flagKey: string, userId: string) =>
  createHash("sha256").update(`${flagKey}:${userId}`).digest().readUInt32BE(0) % 100;

function ruleMatches(rule: EvalRule, user: Record<string, string>): boolean {
  const actual = String(user[rule.attribute] ?? "");
  const [first] = rule.values;
  switch (rule.operator) {
    case "equals": return actual === first;
    case "not_equals": return actual !== first;
    case "contains": return actual.includes(first);
    case "starts_with": return actual.startsWith(first);
    case "ends_with": return actual.endsWith(first);
    case "one_of": return rule.values.includes(actual);
    case "not_one_of": return !rule.values.includes(actual);
    default: return false;
  }
}

/** Turns a served variation (text) into the flag's own type. */
export function typedValue(flag: Pick<EvalFlag, "variant">, variation: string): unknown {
  if (flag.variant === "boolean") return variation === "true";
  if (flag.variant === "number") {
    const number = Number(variation);
    return Number.isFinite(number) ? number : variation;
  }
  if (flag.variant === "json") {
    try {
      return JSON.parse(variation);
    } catch {
      return variation;
    }
  }
  return variation;
}

/**
 * Decides what one user gets, exactly as the language guides do: off flag or environment gives the
 * "off" value; otherwise the first matching rule wins; otherwise `percentage` of users (by bucket) get "on".
 */
export function evaluateFlag(flag: EvalFlag, environmentKey: string, userId: string | null, attributes: Record<string, string>): Evaluation {
  const state = flag.environments[environmentKey];
  const on = flag.variant === "boolean" ? "true" : (flag.variations[0] ?? "");
  const off = flag.variant === "boolean" ? "false" : (flag.variations[1] ?? flag.variations[0] ?? "");
  const result = (variation: string, reason: Evaluation["reason"], extra: Partial<Evaluation> = {}): Evaluation => ({
    value: typedValue(flag, variation),
    variation,
    reason,
    ...extra,
  });

  if (!flag.enabled) return result(off, "flag_off");
  if (!state?.enabled) return result(off, "environment_off");

  const user = { ...attributes, ...(userId === null ? {} : { id: userId }) };
  const rule = state.rules.find((candidate) => ruleMatches(candidate, user));
  if (rule) return result(rule.serve, "rule", { rule_id: rule.id });

  if (state.percentage >= 100) return result(on, "rollout_in");
  if (state.percentage <= 0) return result(off, "rollout_out");
  if (userId === null) {
    throw new ApiError(400, "invalid_request", "user_id is required, because this flag is rolled out to a percentage of users.");
  }
  const bucket = bucketOf(flag.key, userId);
  return bucket < state.percentage ? result(on, "rollout_in", { bucket }) : result(off, "rollout_out", { bucket });
}
