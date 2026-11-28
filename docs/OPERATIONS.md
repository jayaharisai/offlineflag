# Running Offlineflag in production

## What you need

- Node 22 (or the Docker image), Postgres 15+ and Redis 6+.
- HTTPS in front of the app (a reverse proxy or your platform's load balancer). The app sets the
  session cookie `Secure` and sends HSTS in production, so it must be served over HTTPS.
- The proxy must set `X-Forwarded-For` (used for sign-in rate limiting) and forward the public host
  in `X-Forwarded-Host` (Server Actions compare it with the browser's `Origin`).

## Settings

All settings are environment variables; `.env.example` lists them. Production refuses to start when
a required one is missing or weak (see `assertProductionConfig` in `src/lib/config.ts`):

| Variable | Notes |
| --- | --- |
| `DATABASE_URL` or `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_SSL=true` as needed |
| `OFFLINEFLAG_TEMP_ADMIN_EMAIL`, `OFFLINEFLAG_TEMP_ADMIN_PASSWORD` | the one admin; password at least 12 characters |
| `OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET` | at least 32 random characters (`openssl rand -hex 32`) |
| `REDIS_URL` (or `REDIS_HOST` + `REDIS_PASSWORD`) | rate limiting |
| `LOG_LEVEL` | `debug`, `info` (default), `warn`, `error` |

The variable names keep the `TEMP_ADMIN` prefix from the first version; renaming them would break
existing `.env` files. This is the sign-in for this version: one admin read from the environment.

To end every session at once, change the session secret or the admin password and restart.

## Deploying a new version

1. Build the image: `docker build -t offlineflag .`
2. Apply database changes **before** starting the new version:
   `node scripts/migrate.mjs` (inside the image) or `pnpm migrate`. It runs each file in
   `/migrations` once, in order, and refuses to continue if an applied file was edited. Change the
   schema only by adding a new numbered file.
3. Start the app: `node server.js` (the image does this). Check `GET /api/health`: it returns 200
   when the database answers and 503 when it does not; Redis shows as `ok`, `down` or `not configured`.

On one machine: `docker compose --profile app up -d --build` runs the databases, the migration
step and the app.

## Backups

- `./scripts/backup-postgres.sh [folder]` writes a compressed dump and deletes ones older than
  `KEEP_DAYS` (default 14). Schedule it and copy the files to storage outside the server.
- `./scripts/restore-postgres.sh <file>` replaces the database content (asks you to type the
  database name first).
- Try a restore on a spare database at least once; a backup you have never restored is a guess.

## What is recorded

- **Logs:** one JSON line per event on stdout/stderr (`level`, `time`, `message`, fields). Unhandled
  request errors are logged with their path and digest. Passwords, keys and tokens are never logged.
- **Audit log:** table `audit_events` records sign-ins (and failures, and rate-limit hits), creates,
  edits and deletes of accounts, projects, environments, flags and access keys, and flag switches.
  Read it with SQL, for example `select * from audit_events order by at desc limit 100;`.
- **Rate limits** (Redis; if Redis is down requests are allowed and a warning is logged):
  sign-in 5 per 15 minutes per address, edits 60 per minute, deletes 20 per minute, access keys 10
  per hour, and 600 SDK reads per minute per access key.

## Using an access key (SDK API)

```
GET /api/sdk/v1/flags
Authorization: Bearer ofk_...
```

Returns the flags of the key's project. Each flag has `enabled` and, per environment (keyed by the
environment's key), `enabled`, `percentage` and `rules`: check the rules in order (first match wins),
then serve the "on" value to `percentage` percent of users and the "off" value to the rest. 401 for a missing or unknown key, 429 when over the limit. The key is shown
only once when it is created; the database holds only its hash. "Last used" in Settings → Access
keys updates (at most once a minute) when an SDK uses a key.

## The public API (v1) and running it at scale

`GET /api/v1/...` with `Authorization: Bearer <access key>`; the full reference is in the dashboard
the website's API reference (`/docs/api`) and as OpenAPI at `/api/v1/openapi.json`. The key decides the account and project.
Endpoints: `me`, `environments`, `flags`, `flags/{key}`, `flags/{key}/evaluate`, `flags/{key}/logs`
and `logs`. Reading logs needs the key's "Read the audit log" permission (Settings → Access keys →
Edit). `/api/sdk/v1/flags` still works for the existing language guides.

How it stays fast under many simultaneous callers:

- **Nothing on the hot path hits the database.** A key's lookup is remembered for about 30 seconds
  (10 for unknown keys), a project's change version for about 1 second, and finished answers per
  version for a minute. Concurrent misses share one query, so 5000 simultaneous cold requests cost
  a handful of queries. A change (flag, rollout, rules, environment) bumps the project's version
  through database triggers (migration 0007), so every server serves fresh data within about a second.
- **ETag / 304:** list and detail answers carry an ETag; clients that send `If-None-Match` get an
  empty 304 while nothing changed.
- **"Last used"** is saved in batches every few seconds, not on every request.
- **Overload protection:** a server answers 503 with `Retry-After` once `API_MAX_IN_FLIGHT`
  (default 10000) requests are being worked on, instead of queueing without end.
- **Rate limit:** 30000 calls per minute per key by default (`RATE_LIMITS.api`), shared through
  Redis, and open if Redis is down.
- **Scale out, not up:** the app is stateless. Run at least 3 identical instances behind a load balancer
  (health check `GET /api/health`), keep keep-alive on, and size `POSTGRES_POOL_MAX` per instance
  (10 is plenty, since the database is only touched on cache misses and writes). A deleted key stops
  working everywhere within about 30 seconds.
- **Load test:** `k6 run -e BASE_URL=... -e KEY=ofk_... scripts/load-test/api-v1.js` ramps to 5000
  simultaneous users and fails above 100 ms at the 95th percentile or 0.1% errors. Run it against a
  copy, not a shared production system.

## Known limits

- One admin from the environment; no per-user accounts or roles.
- Flags are searched and paged on the server (25 per page). Settings lists (accounts and projects up to 500, environments 200, access keys 100) are loaded whole and paged in the browser.
- The rules and rollout are stored and returned by the API, but evaluating them for a user is the SDK's job.
