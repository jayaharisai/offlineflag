import { query } from "@/lib/db/postgres";
import { logger } from "@/lib/logger";
import { TtlCache } from "@/lib/cache";
import { hashAccessKey } from "@/lib/security/access-key-secret";

export type AuthenticatedKey = { id: string; projectId: string };

const KEY_PATTERN = /^ofk_[A-Za-z0-9_-]{20,80}$/u;

/** Reads the key from an `Authorization: Bearer <key>` header, or null when it is missing or malformed. */
export function readBearerKey(header: string | null): string | null {
  const match = /^Bearer\s+(\S+)$/iu.exec(header ?? "");
  return match && KEY_PATTERN.test(match[1]) ? match[1] : null;
}

/** Finds the key by its hash. The key itself is never stored, so only the hash is compared. */
export async function authenticateAccessKey(key: string): Promise<AuthenticatedKey | null> {
  const [row] = await query<{ id: string; projectId: string }>(
    'select id, project_id as "projectId" from access_keys where key_hash = $1',
    [hashAccessKey(key)],
  );
  return row ?? null;
}

/**
 * Notes that a key was just used, at most once a minute per key so busy SDKs do not cause a write
 * on every request. Best effort: a failure here never affects the response.
 */
export async function touchAccessKey(id: string): Promise<void> {
  try {
    await query(
      `update access_keys set last_used_at = now()
        where id = $1 and (last_used_at is null or last_used_at < now() - interval '1 minute')`,
      [id],
    );
  } catch (error) {
    logger.warn("could not record access key use", { reason: String(error) });
  }
}

// ---- Public API v1 ----------------------------------------------------------------------------

export type ApiKeyContext = {
  id: string;
  name: string;
  /** What the key may read: "flags:read", "logs:read". */
  scopes: string[];
  project: { id: string; key: string; name: string };
  account: { id: string; key: string; name: string };
};

type ApiKeyRow = {
  id: string;
  name: string;
  scopes: string[];
  projectId: string;
  projectKey: string;
  projectName: string;
  accountId: string;
  accountKey: string;
  accountName: string;
};

// Looking a key up costs a database read, so answers are remembered for a few seconds. A deleted key
// stops working on this server within that time (other servers within the same time). Misses are
// remembered too, so a flood of wrong keys cannot hammer the database. Concurrent misses share one query.
const keyCache = new TtlCache<ApiKeyContext | null>(20_000, 30_000);

/** Finds the key (by hash) together with its project and account, for the public API. */
export async function authenticateApiKey(key: string): Promise<ApiKeyContext | null> {
  const hash = hashAccessKey(key);
  return keyCache.load(
    hash,
    async () => {
      const [row] = await query<ApiKeyRow>(
        `select k.id, k.name, k.scopes,
                p.id as "projectId", p.key as "projectKey", p.name as "projectName",
                a.id as "accountId", a.key as "accountKey", a.name as "accountName"
           from access_keys k
           join projects p on p.id = k.project_id
           join accounts a on a.id = p.account_id
          where k.key_hash = $1`,
        [hash],
      );
      return row
        ? {
            id: row.id,
            name: row.name,
            scopes: row.scopes,
            project: { id: row.projectId, key: row.projectKey, name: row.projectName },
            account: { id: row.accountId, key: row.accountKey, name: row.accountName },
          }
        : null;
    },
    (found) => (found ? 30_000 : 10_000),
  );
}

/** Forgets what is remembered about a key (used right after it is deleted or its scopes change). */
export function forgetAccessKeys(): void {
  keyCache.clear();
}

// "Last used" is written in batches: busy keys are collected in memory and saved together every few
// seconds, so serving thousands of requests costs one small write instead of one per request.
const pendingUse = new Set<string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

export function markAccessKeyUsed(id: string): void {
  pendingUse.add(id);
  if (flushTimer) return;
  flushTimer = setTimeout(() => {
    flushTimer = null;
    const ids = [...pendingUse];
    pendingUse.clear();
    query(
      `update access_keys set last_used_at = now()
        where id = any($1::uuid[]) and (last_used_at is null or last_used_at < now() - interval '5 seconds')`,
      [ids],
    ).catch((error) => logger.warn("could not record access key use", { reason: String(error) }));
  }, 5_000);
  flushTimer.unref?.();
}
