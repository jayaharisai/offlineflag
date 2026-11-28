import { checkDescription, checkName, cleanTags, hasControlCharacters } from "./text-rules";

export type FlagDetailsInput = {
  name: string;
  description: string;
  tags: string[];
  maintainer: string;
};

export type FlagDetailsValidation =
  | { valid: true; value: FlagDetailsInput }
  | { valid: false; message: string };

export const MAINTAINER_MAX_LENGTH = 100;

/** Server-side validation of the editable details of a flag (the key never changes). Input is untrusted. */
export function validateFlagDetails(input: unknown): FlagDetailsValidation {
  const details = input as Record<string, unknown> | null;
  if (
    !details ||
    typeof details.name !== "string" ||
    typeof details.description !== "string" ||
    typeof details.maintainer !== "string" ||
    !Array.isArray(details.tags) ||
    !details.tags.every((tag) => typeof tag === "string")
  ) {
    return { valid: false, message: "The flag details are not valid." };
  }

  const name = details.name.trim();
  const description = details.description.trim();
  const maintainer = details.maintainer.trim();
  const { tags, error: tagsError } = cleanTags(details.tags as string[]);

  const error =
    checkName(name) ??
    checkDescription(description) ??
    (!maintainer
      ? "Enter a maintainer."
      : maintainer.length > MAINTAINER_MAX_LENGTH || hasControlCharacters(maintainer)
        ? `Maintainer must be ${MAINTAINER_MAX_LENGTH} characters or fewer, without control characters.`
        : null) ??
    tagsError;
  if (error) return { valid: false, message: error };
  return { valid: true, value: { name, description, tags, maintainer } };
}
