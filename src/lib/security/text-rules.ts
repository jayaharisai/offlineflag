/** Text rules shared by every server-side validator, so a limit is changed in one place. */
export const NAME_MAX_LENGTH = 100;
export const DESCRIPTION_MAX_LENGTH = 500;

const controlCharacters = /[\u0000-\u001F\u007F]/u;
// Descriptions may contain line breaks (tab, line feed, carriage return stay allowed).
const controlCharactersExceptNewlines = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u;

export function hasControlCharacters(value: string, { allowNewlines = false } = {}): boolean {
  return (allowNewlines ? controlCharactersExceptNewlines : controlCharacters).test(value);
}

/** The text of a form field, or an empty string when it is missing or not text. */
export function readText(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value : "";
}

/** Returns an error message for a bad name (already trimmed), or null when it is fine. */
export function checkName(name: string): string | null {
  if (!name) return "Enter a name.";
  if (name.length > NAME_MAX_LENGTH || hasControlCharacters(name)) {
    return `Name must be ${NAME_MAX_LENGTH} characters or fewer, without control characters.`;
  }
  return null;
}

/** Returns an error message for a bad description (already trimmed), or null when it is fine. */
export function checkDescription(description: string): string | null {
  if (description.length > DESCRIPTION_MAX_LENGTH || hasControlCharacters(description, { allowNewlines: true })) {
    return `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`;
  }
  return null;
}

export const MAX_TAGS = 10;
export const MAX_TAG_LENGTH = 30;

/** Trims tags, drops empty ones and repeats (ignoring case); returns an error message when they are not acceptable. */
export function cleanTags(values: string[]): { tags: string[]; error: string | null } {
  const trimmed = values.map((tag) => tag.trim()).filter(Boolean);
  const tags = trimmed.filter(
    (tag, index) => trimmed.findIndex((other) => other.toLowerCase() === tag.toLowerCase()) === index,
  );
  const bad = tags.length > MAX_TAGS || tags.some((tag) => tag.length > MAX_TAG_LENGTH || hasControlCharacters(tag));
  return { tags, error: bad ? `Use up to ${MAX_TAGS} tags of ${MAX_TAG_LENGTH} characters or fewer.` : null };
}
