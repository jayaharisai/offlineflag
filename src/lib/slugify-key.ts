export const MAX_KEY_LENGTH = 64;

/** Lowercase, spaces become dashes, and only letters, numbers, dots, dashes and underscores stay. */
export function slugifyKey(value: string) {
  return value
    .toLowerCase()
    .replace(/\s+/gu, "-")
    .replace(/[^a-z0-9._-]/gu, "")
    .replace(/-{2,}/gu, "-")
    .replace(/^[-._]+/u, "")
    .slice(0, MAX_KEY_LENGTH);
}
