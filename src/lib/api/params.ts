import { isValidFlagKey } from "@/lib/security/flag-input-security";
import { ApiError } from "./errors";

const bad = (message: string) => new ApiError(400, "invalid_request", message);

/** A text query parameter, trimmed; null when absent. */
export function readText(url: URL, name: string, maxLength = 100): string | null {
  const value = url.searchParams.get(name)?.trim();
  if (!value) return null;
  if (value.length > maxLength) throw bad(`${name} must be ${maxLength} characters or fewer.`);
  if (/[\u0000-\u001f\u007f]/u.test(value)) throw bad(`${name} contains characters that are not allowed.`);
  return value;
}

/** A timestamp query parameter (ISO 8601); returned as a normalised UTC string. */
export function readTime(url: URL, name: string): string | null {
  const value = readText(url, name, 40);
  if (!value) return null;
  const time = new Date(value);
  if (Number.isNaN(time.getTime())) throw bad(`${name} must be a date and time such as 2026-01-31T09:00:00Z.`);
  return time.toISOString();
}

/** The flag key in the path, checked for shape before it reaches the database. */
export function readFlagKey(key: string): string {
  let decoded = key;
  try {
    decoded = decodeURIComponent(key);
  } catch {
    // keep the raw value; the check below rejects it
  }
  if (!isValidFlagKey(decoded)) throw bad("That is not a valid flag key.");
  return decoded;
}

const ENVIRONMENT_KEY = /^[a-z0-9][a-z0-9_-]{0,63}$/u;

export function readEnvironmentKey(url: URL, name = "environment"): string | null {
  const value = readText(url, name, 64);
  if (value && !ENVIRONMENT_KEY.test(value)) throw bad(`${name} is not a valid environment key.`);
  return value;
}

/** An audit action filter: an exact action such as "flag.updated", or a family such as "flag.*". */
export function readAction(url: URL): string | null {
  const action = readText(url, "action", 64);
  if (action && !/^[a-z_.*]+$/u.test(action)) throw bad("action may use only lowercase letters, dots, underscores and a trailing .*");
  if (action?.includes("*") && !(action.endsWith(".*") && action.indexOf("*") === action.length - 1)) throw bad("Use * only at the end, as in flag.*");
  return action;
}
