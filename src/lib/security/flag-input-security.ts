import { checkDescription, checkName, readText } from "./text-rules";

export const flagVariants = ["boolean", "string", "number", "json"] as const;
export type FlagVariant = (typeof flagVariants)[number];

export type FlagInput = {
  name: string;
  key: string;
  description: string;
  variant: FlagVariant;
  /** Values a string, number or JSON flag can serve; empty for boolean. */
  variations: string[];
};

export const MIN_VARIATIONS = 2;
export const MAX_VARIATIONS = 10;
const MAX_VARIATION_LENGTH = 500;

export type FlagInputValidation =
  | { valid: true; value: FlagInput }
  | { valid: false; errors: Record<string, string> };

const FLAG_KEY_MAX_LENGTH = 64;
const flagKeyPattern = /^[A-Za-z0-9][A-Za-z0-9._-]*$/u;

/** True for a well-formed flag key (letters, numbers, dots, dashes, underscores; up to 64). */
export function isValidFlagKey(key: unknown): key is string {
  return typeof key === "string" && key.length <= FLAG_KEY_MAX_LENGTH && flagKeyPattern.test(key);
}

/** Server-side validation for creating a flag. Form attributes are only UX hints. */
export function validateFlagInput(formData: FormData): FlagInputValidation {
  const errors: Record<string, string> = {};
  const name = readText(formData, "name").trim();
  const key = readText(formData, "key").trim();
  const description = readText(formData, "description").trim();
  const variant = readText(formData, "variant");

  const nameError = checkName(name);
  if (nameError) errors.name = nameError;

  if (!key) {
    errors.key = "Enter a key.";
  } else if (!isValidFlagKey(key)) {
    errors.key =
      "Key must be 64 characters or fewer and use only letters, numbers, dots, dashes and underscores.";
  }

  const descriptionError = checkDescription(description);
  if (descriptionError) errors.description = descriptionError;

  if (!(flagVariants as readonly string[]).includes(variant)) {
    errors.variant = "Choose a valid variant.";
  }

  const variations =
    variant === "boolean"
      ? []
      : formData.getAll("variations").filter((v): v is string => typeof v === "string").map((v) => v.trim());
  if (variant !== "boolean" && !errors.variant) {
    const error = validateVariations(variant as FlagVariant, variations);
    if (error) errors.variations = error;
  }

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return {
    valid: true,
    value: { name, key, description, variant: variant as FlagVariant, variations },
  };
}

function validateVariations(variant: FlagVariant, values: string[]): string | null {
  if (values.length < MIN_VARIATIONS || values.length > MAX_VARIATIONS) {
    return `Add ${MIN_VARIATIONS} to ${MAX_VARIATIONS} variations.`;
  }
  if (values.some((value) => !value)) return "Fill in every variation or remove the empty ones.";
  if (values.some((value) => value.length > MAX_VARIATION_LENGTH)) {
    return `Each variation must be ${MAX_VARIATION_LENGTH} characters or fewer.`;
  }

  if (variant === "number") {
    if (values.some((value) => !/^-?\d+(\.\d+)?$/u.test(value) || !Number.isFinite(Number(value)))) {
      return "Number variations must be valid numbers.";
    }
  } else if (variant === "json") {
    for (const value of values) {
      try {
        JSON.parse(value);
      } catch {
        return "JSON variations must be valid JSON.";
      }
    }
  }

  const normalized = values.map((value) => {
    if (variant === "number") return String(Number(value));
    if (variant === "json") return JSON.stringify(JSON.parse(value));
    return value;
  });
  if (new Set(normalized).size !== normalized.length) return "Variations must be different from each other.";
  return null;
}
