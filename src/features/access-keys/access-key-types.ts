/** An access key as listed in settings. The full key is never included. */
export type AccessKeyRecord = {
  id: string;
  projectId: string;
  name: string;
  description: string;
  /** First characters of the key, for the masked display. */
  prefix: string;
  /** ISO timestamp (UTC). */
  createdAt: string;
  /** ISO timestamp (UTC) of the last time an SDK used the key; null when it never has. */
  lastUsedAt: string | null;
  /** What the key may read through the public API. */
  scopes: AccessKeyScope[];
};

/** The permissions a key can have. Every key can read flags; logs are opt-in. */
export const ACCESS_KEY_SCOPES = ["flags:read", "logs:read"] as const;
export type AccessKeyScope = (typeof ACCESS_KEY_SCOPES)[number];

/** Returned once, right after a key is created. The full key cannot be read again. */
export type CreatedAccessKey = { id: string; key: string; name: string; description: string };

export type CreateAccessKeyResult =
  | { ok: true; accessKey: CreatedAccessKey }
  | { ok: false; message: string };

export type SaveAccessKeyResult = { ok: true } | { ok: false; message: string };

export const MAX_ACCESS_KEYS_PER_PROJECT = 20;
export const DEFAULT_ACCESS_KEY_NAME = "Untitled key";
