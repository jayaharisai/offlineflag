// Applies the SQL files in /migrations, in order, once each. Run it on every deploy: `pnpm migrate`.
// It is plain Node (no build step) so it can run from CI, a release command or the app image.
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";

const migrationsDir = fileURLToPath(new URL("../migrations/", import.meta.url));
const env = process.env;

// Same settings the app reads (src/lib/config.ts): DATABASE_URL, or the POSTGRES_* variables.
const ssl = ["true", "require"].includes(env.POSTGRES_SSL ?? "")
  ? { rejectUnauthorized: env.POSTGRES_SSL_REJECT_UNAUTHORIZED !== "false" }
  : undefined;
const client = new pg.Client(
  env.DATABASE_URL
    ? { connectionString: env.DATABASE_URL, ssl }
    : {
        host: env.POSTGRES_HOST ?? "localhost",
        port: Number(env.POSTGRES_PORT ?? 5432),
        user: env.POSTGRES_USER,
        password: env.POSTGRES_PASSWORD,
        database: env.POSTGRES_DB,
        ssl,
      },
);

const checksum = (sql) => createHash("sha256").update(sql).digest("hex");

try {
  await client.connect();
  // One migrator at a time, even if two deploys start together.
  await client.query("select pg_advisory_lock(727274)");
  await client.query(`create table if not exists schema_migrations (
    name text primary key,
    checksum text not null,
    applied_at timestamptz not null default now()
  )`);

  const applied = new Map(
    (await client.query("select name, checksum from schema_migrations")).rows.map((row) => [row.name, row.checksum]),
  );
  const files = (await readdir(migrationsDir)).filter((name) => name.endsWith(".sql")).sort();

  let count = 0;
  for (const name of files) {
    const sql = await readFile(migrationsDir + name, "utf8");
    const sum = checksum(sql);
    if (applied.has(name)) {
      // A migration that was already applied must never be edited; add a new file instead.
      if (applied.get(name) !== sum) throw new Error(`Migration ${name} was changed after it was applied.`);
      continue;
    }
    await client.query("begin");
    try {
      await client.query(sql);
      await client.query("insert into schema_migrations (name, checksum) values ($1, $2)", [name, sum]);
      await client.query("commit");
    } catch (error) {
      await client.query("rollback");
      throw new Error(`Migration ${name} failed: ${error.message}`);
    }
    console.log(`applied ${name}`);
    count += 1;
  }
  console.log(count === 0 ? "database is up to date" : `${count} migration(s) applied`);
} catch (error) {
  // A refused connection has an empty message, so say what it means instead of printing nothing.
  const refused = error.code === "ECONNREFUSED" || error.errors?.some?.((inner) => inner.code === "ECONNREFUSED");
  console.error(
    refused
      ? "Cannot reach PostgreSQL. Start Docker Desktop, then run: docker compose up -d"
      : error.message || error.code || String(error),
  );
  process.exitCode = 1;
} finally {
  await client.end().catch(() => undefined);
}
