import { slugifyKey } from "@/lib/slugify-key";
import { checkDescription, checkName, readText } from "./text-rules";

export type EnvironmentInput = { name: string; key: string; description: string };

export type EnvironmentInputValidation =
  | { valid: true; value: EnvironmentInput }
  | { valid: false; errors: Record<string, string> };


/** Server-side validation for creating an environment. The key is made from the name. */
export function validateEnvironmentInput(formData: FormData): EnvironmentInputValidation {
  const errors: Record<string, string> = {};
  const name = readText(formData, "name").trim();
  const description = readText(formData, "description").trim();
  const key = slugifyKey(name);

  const nameError = checkName(name);
  if (nameError) {
    errors.name = nameError;
  } else if (!key) {
    errors.name = "Name must include at least one letter or number.";
  }

  const descriptionError = checkDescription(description);
  if (descriptionError) errors.description = descriptionError;

  if (Object.keys(errors).length > 0) return { valid: false, errors };
  return { valid: true, value: { name, key, description } };
}
