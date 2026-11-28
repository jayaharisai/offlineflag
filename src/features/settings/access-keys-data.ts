import type { AccessKeyRecord } from "@/features/access-keys/access-key-types";

export type AccessKeyRow = {
  id: string;
  name: string;
  description: string;
  /** Masked key; the full key is only shown once, when it is created. */
  maskedKey: string;
  created: string;
  /** "Never" until an SDK uses the key. */
  lastUsed: string;
  /** Whether the key may also read the audit log through the API. */
  canReadLogs: boolean;
};

// A fixed locale and zone so the server and the browser print the same date.
const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

export function getAccessKeyRows(accessKeys: AccessKeyRecord[], projectId: string): AccessKeyRow[] {
  return accessKeys
    .filter((accessKey) => accessKey.projectId === projectId)
    .map((accessKey) => ({
      id: accessKey.id,
      name: accessKey.name,
      description: accessKey.description,
      maskedKey: `${accessKey.prefix}${"•".repeat(12)}`,
      created: dateFormat.format(new Date(accessKey.createdAt)),
      lastUsed: accessKey.lastUsedAt ? dateFormat.format(new Date(accessKey.lastUsedAt)) : "Never",
      canReadLogs: accessKey.scopes.includes("logs:read"),
    }));
}
