import Redis from "ioredis";
import { getRedisUrl } from "@/lib/config";
import { logger } from "@/lib/logger";

/** How many calls one caller may make in a time window. */
export type RateLimit = { limit: number; windowSeconds: number };

export const RATE_LIMITS = {
  /** Sign-in attempts per address. */
  signIn: { limit: 5, windowSeconds: 15 * 60 },
  /** Sign-in attempts for one email from anywhere (higher, so it cannot easily lock the owner out). */
  signInEmail: { limit: 20, windowSeconds: 15 * 60 },
  /** Creating and editing things. */
  mutation: { limit: 60, windowSeconds: 60 },
  /** Deleting things. */
  destructive: { limit: 20, windowSeconds: 60 },
  /** Creating access keys. */
  accessKeyCreate: { limit: 10, windowSeconds: 60 * 60 },
  /** Messages sent through the public website forms, per address. */
  lead: { limit: 5, windowSeconds: 60 * 60 },
  /** Reading flags through the public SDK API, per access key. */
  sdk: { limit: 600, windowSeconds: 60 },
  /** The public API (v1), per access key. Generous, because a fleet of servers can share one key. */
  api: { limit: 30_000, windowSeconds: 60 },
} satisfies Record<string, RateLimit>;

export type RateLimitName = keyof typeof RATE_LIMITS;

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
  /** The most calls allowed in a window, how many are left in this one, and when it resets. */
  limit: number;
  remaining: number;
  resetSeconds: number;
};

const globalRedis = globalThis as typeof globalThis & { __offlineflagRedis?: Redis | null };

function getRedis(): Redis | null {
  if (globalRedis.__offlineflagRedis === undefined) {
    const url = getRedisUrl();
    globalRedis.__offlineflagRedis = url
      ? new Redis(url, {
          // A slow or missing Redis must never hold a request up: give up quickly and let it through.
          connectTimeout: 2_000,
          commandTimeout: 1_000,
          maxRetriesPerRequest: 1,
          enableOfflineQueue: false,
          lazyConnect: true,
        }).on("error", () => undefined)
      : null;
  }
  return globalRedis.__offlineflagRedis;
}

/** Counts one call for `identifier` under `name` and says whether it is within the limit. */
export async function rateLimit(name: RateLimitName, identifier: string): Promise<RateLimitResult> {
  const redis = getRedis();
  const { limit, windowSeconds } = RATE_LIMITS[name];
  const open: RateLimitResult = { allowed: true, retryAfterSeconds: 0, limit, remaining: limit, resetSeconds: windowSeconds };
  if (!redis) return open;

  const key = `ratelimit:${name}:${identifier}`;
  try {
    if (redis.status === "wait") await redis.connect();
    const [[, count], [, ttl]] = (await redis.multi().incr(key).ttl(key).exec()) as [
      [Error | null, number],
      [Error | null, number],
    ];
    // The first call of a window starts the clock; a key without an expiry is repaired too.
    if (count === 1 || ttl < 0) await redis.expire(key, windowSeconds);
    const retryAfterSeconds = ttl > 0 ? ttl : windowSeconds;
    return { allowed: count <= limit, retryAfterSeconds, limit, remaining: Math.max(0, limit - count), resetSeconds: retryAfterSeconds };
  } catch (error) {
    // If Redis is down, keep the app working rather than locking everyone out.
    logger.warn("rate limiter unavailable, allowing the request", { limit: name, reason: String(error) });
    return open;
  }
}

/** True when Redis answers (used by the health check). Null when Redis is not configured. */
export async function pingRedis(): Promise<boolean | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    if (redis.status === "wait") await redis.connect();
    return (await redis.ping()) === "PONG";
  } catch {
    return false;
  }
}
