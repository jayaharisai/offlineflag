import { checkDescription, checkName } from "./text-rules";

export type AccessKeyDetails = { name: string; description: string };

export type AccessKeyDetailsValidation =
  | { valid: true; value: AccessKeyDetails }
  | { valid: false; message: string };

/** Server-side validation of an access key's name and description (values from the client are untrusted). */
export function validateAccessKeyDetails(name: unknown, description: unknown): AccessKeyDetailsValidation {
  if (typeof name !== "string" || typeof description !== "string") {
    return { valid: false, message: "Enter a name and description." };
  }
  const cleanName = name.trim();
  const cleanDescription = description.trim();

  const error = checkName(cleanName) ?? checkDescription(cleanDescription);
  if (error) return { valid: false, message: cleanName ? error : "Enter a name for the key." };
  return { valid: true, value: { name: cleanName, description: cleanDescription } };
}
