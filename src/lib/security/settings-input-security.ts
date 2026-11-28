import { checkName, cleanTags, readText } from "./text-rules";

export type SettingsInput = {
  name: string;
  key: string;
  tags: string[];
};

export type SettingsInputValidation =
  | { valid: true; value: SettingsInput }
  | { valid: false; errors: Record<string, string> };


/** Server-side validation for creating or editing an account or project. Form attributes are only UX hints. */
export function validateSettingsInput(
  formData: FormData,
  { requireKey }: { requireKey: boolean },
): SettingsInputValidation {
  const errors: Record<string, string> = {};
  const name = readText(formData, "name").trim();
  const key = readText(formData, "key").trim();
  const { tags, error: tagsError } = cleanTags(
    formData.getAll("tags").filter((tag): tag is string => typeof tag === "string"),
  );

  const nameError = checkName(name);
  if (nameError) errors.name = nameError;

  if (requireKey) {
    if (!key) {
      errors.key = "Enter a key.";
    } else if (key.length > 64 || !/^[a-z0-9][a-z0-9._-]*$/u.test(key)) {
      errors.key =
        "Key must be 64 characters or fewer and use only lowercase letters, numbers, dots, dashes and underscores.";
    }
  }

  if (tagsError) errors.tags = tagsError;

  if (Object.keys(errors).length > 0) return { valid: false, errors };

  return { valid: true, value: { name, key, tags } };
}
