import { Pool } from "pg";
import { getDatabaseConfig } from "@/lib/config";

/**
 * Shared Postgres connection pool (server only), created once per process. The tables are created
 * by the SQL files in /migrations (`pnpm migrate`), never by the app.
 */
const globalDb = globalThis as typeof globalThis & { __offlineflagPool?: Pool };

export function getPool(): Pool {
  if (!globalDb.__offlineflagPool) {
    const pool = new Pool(getDatabaseConfig());
    // An idle connection that drops must not crash the process; the next query opens a new one.
    pool.on("error", () => undefined);
    globalDb.__offlineflagPool = pool;
  }
  return globalDb.__offlineflagPool;
}

/** Runs a parameterized query. Always pass user values as parameters, never inside the SQL text. */
export async function query<Row extends Record<string, unknown>>(
  text: string,
  values: unknown[] = [],
): Promise<Row[]> {
  const result = await getPool().query<Row>(text, values);
  return result.rows;
}

/**
 * Runs several queries as one unit: they all happen, or (if anything throws) none of them do.
 * The function you pass gets a `run` that works like `query` but on the same connection.
 */
export async function transaction<Result>(
  work: (run: <Row extends Record<string, unknown>>(text: string, values?: unknown[]) => Promise<Row[]>) => Promise<Result>,
): Promise<Result> {
  const client = await getPool().connect();
  try {
    await client.query("begin");
    const result = await work(async (text, values = []) => (await client.query(text, values)).rows as never);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}

/** True when a query failed because a unique value already exists. */
export function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

export type DeleteOutcome = "deleted" | "not-found" | "name-mismatch" | "blocked";

type NamedTable = "accounts" | "projects" | "environments" | "access_keys" | "flags";

/**
 * Deletes a row only when its name was typed exactly. `blockedWhen` is a fixed SQL condition
 * (written in code, never from users) that stops the delete while children exist; the table is
 * aliased `t`. Returns why nothing was deleted so the user gets the right message.
 */
export async function deleteByIdAndName(
  table: NamedTable,
  id: string,
  confirmName: string,
  blockedWhen?: string,
): Promise<DeleteOutcome> {
  const deleted = await query<{ id: string }>(
    `delete from ${table} t where t.id = $1 and t.name = $2
       ${blockedWhen ? `and not (${blockedWhen})` : ""} returning t.id`,
    [id, confirmName],
  );
  if (deleted.length > 0) return "deleted";

  const [row] = await query<{ name: string }>(`select name from ${table} where id = $1`, [id]);
  if (!row) return "not-found";
  return row.name === confirmName ? "blocked" : "name-mismatch";
}
