import type { PoolConfig } from "pg";

/**
 * All environment-based settings in one place (server only). Local development reads them from
 * `.env` and `.env.local`; production injects them from the host or a secret manager.
 */
export const isProduction = process.env.NODE_ENV === "production";

const toNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

/** `DATABASE_URL`, or the `POSTGRES_*` variables docker-compose also uses. */
export function getDatabaseConfig(): PoolConfig {
  const env = process.env;
  const ssl = ["true", "require"].includes(env.POSTGRES_SSL ?? "")
    ? { rejectUnauthorized: env.POSTGRES_SSL_REJECT_UNAUTHORIZED !== "false" }
    : undefined;

  const connection: PoolConfig = env.DATABASE_URL
    ? { connectionString: env.DATABASE_URL }
    : {
        host: env.POSTGRES_HOST ?? "localhost",
        port: toNumber(env.POSTGRES_PORT, 5432),
        user: env.POSTGRES_USER,
        password: env.POSTGRES_PASSWORD,
        database: env.POSTGRES_DB,
      };

  return {
    ...connection,
    ssl,
    max: toNumber(env.POSTGRES_POOL_MAX, 10),
    // Fail fast instead of hanging a request when the database is slow or unreachable.
    connectionTimeoutMillis: toNumber(env.POSTGRES_CONNECT_TIMEOUT_MS, 5_000),
    idleTimeoutMillis: 30_000,
    statement_timeout: toNumber(env.POSTGRES_STATEMENT_TIMEOUT_MS, 10_000),
    application_name: "offlineflag",
  };
}

/** The Redis address used for rate limiting, or null when Redis is not configured. */
export function getRedisUrl(): string | null {
  const env = process.env;
  if (env.REDIS_URL) return env.REDIS_URL;
  if (!env.REDIS_HOST && !env.REDIS_PASSWORD) return null;
  const password = env.REDIS_PASSWORD ? `:${encodeURIComponent(env.REDIS_PASSWORD)}@` : "";
  return `redis://${password}${env.REDIS_HOST ?? "localhost"}:${toNumber(env.REDIS_PORT, 6379)}`;
}

/**
 * Stops a production server from starting with missing or weak settings, so a bad deploy fails
 * loudly instead of running half-configured. Development is not checked.
 */
export function assertProductionConfig() {
  if (!isProduction) return;
  const env = process.env;
  const problems: string[] = [];

  if (!env.DATABASE_URL && !(env.POSTGRES_USER && env.POSTGRES_PASSWORD && env.POSTGRES_DB)) {
    problems.push("DATABASE_URL (or POSTGRES_USER, POSTGRES_PASSWORD and POSTGRES_DB) is not set");
  }
  if (!env.OFFLINEFLAG_TEMP_ADMIN_EMAIL) problems.push("OFFLINEFLAG_TEMP_ADMIN_EMAIL is not set");
  if ((env.OFFLINEFLAG_TEMP_ADMIN_PASSWORD ?? "").length < 12) {
    problems.push("OFFLINEFLAG_TEMP_ADMIN_PASSWORD must be at least 12 characters");
  }
  if ((env.OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET ?? "").length < 32) {
    problems.push("OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET must be at least 32 characters (openssl rand -hex 32)");
  }
  if (!getRedisUrl()) {
    problems.push("REDIS_URL (or REDIS_HOST) is not set, so rate limiting would be off");
  }

  if (problems.length > 0) {
    throw new Error(`Invalid production configuration:\n- ${problems.join("\n- ")}`);
  }
}
