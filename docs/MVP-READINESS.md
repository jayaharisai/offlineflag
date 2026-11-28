# Offlineflag: first-release readiness report

Audit of the whole project (dashboard, API, website, docs, ops). Sources: five code reviews (security, backend/data, dashboard product, code consistency; the website review was still running when this was written, so that section is partial), plus `lint`, `tsc`, `next build` and `pnpm audit` (all clean, no known vulnerabilities).

**Size today:** about 17,000 lines in 291 TypeScript files, 74 CSS modules, 34 Storybook stories, 7 migrations. **0 tests. 1 git commit (all work uncommitted). No LICENSE file.**

How to read this: work through the steps in order. Every step lists what must be true before moving on. Severity: **B** = blocks a public release, **S** = should fix before release, **L** = later.

---

## Step 0. Protect the work (do first, one hour)

| # | Item | Why |
| --- | --- | --- |
| 0.1 B | Commit everything in logical chunks and push to a private remote | Only `Initial commit from Create Next App` exists. One disk failure loses the product. CI has never run. |
| 0.2 B | Add a `LICENSE` (the website says "open source" but names no license) and `SECURITY.md`, `CONTRIBUTING.md` | Open source without a license is legally "all rights reserved". |
| 0.3 S | Delete `public/icons/Neon Code Architect Portrait.png` (2.2 MB, unused). It is your asset, so confirm first. | Weight in the repo and image. |

**Done when:** work is in git with CI green on a remote.

---

## Step 1. Security blockers

| # | Sev | Finding | Fix |
| --- | --- | --- | --- |
| 1.1 | B | **Anonymous ReDoS on the public lead form.** The email regex runs before the length check (`src/website/actions/submit-lead.ts:14,40`). Measured: 40k characters = 2.8 s of blocked event loop; a ~1 MB body could stall the whole app (dashboard and API share the process). | Check length first, use a linear email pattern, cap every field before any regex, and run the rate limit before validation. |
| 1.2 | B | **Dashboard pages do not check the session themselves.** Only `dashboard/layout.tsx` does. Next 16 docs say layouts do not re-run on navigation and do not stop pages rendering into the RSC payload. Settings pages hold the audit log, keys' metadata and flags. | Add `requireSession()` to every dashboard page and data loader (`listAuditEvents`, `listFlags`, `listAccessKeysForProject`, …). Optionally add `proxy.ts` to redirect when the cookie is missing. |
| 1.3 | B | **"Change password" pretends to save** (`ProfileForm.tsx:60-66` shows "Password saved successfully"; nothing is stored) and **"Forgot password" is a dead link** (`signin/page.tsx:59`). | Remove the fake section until accounts exist, or replace it with "Set in server settings". Replace the link with real reset guidance. |
| 1.4 | S | Rate limits trust the left-most `X-Forwarded-For` (spoofable); without a proxy everyone shares one bucket (`auth.ts:28`, `submit-lead.ts:53`). | Use a configured trusted-proxy hop count; add a global cap or CAPTCHA to the lead form. |
| 1.5 | S | Rate limiter **fails open** when Redis is down, including sign-in. Health still says 200. | Fail closed (or use an in-memory limiter) for `signIn`, `signInEmail`, `lead`; health returns 503 when Redis is configured but down. |
| 1.6 | S | Unauthenticated API requests are not rate limited. A flood of random well-formed keys costs one DB query each and evicts valid keys from the cache. | Per-IP limit before authentication; keep misses in a separate cache. |
| 1.7 | S | Audit-log flooding by anyone: every rate-limited or failed sign-in writes a row with an attacker-chosen actor. | Do not audit rate-limited attempts; add retention for `audit_events`. |
| 1.8 | S | Logout does not revoke the cookie (stateless HMAC, up to 30 days with "remember me"). | Server-side session id with delete on logout, or a "valid after" timestamp. |
| 1.9 | S | App connects to Postgres as the superuser. | Create a least-privilege app role; keep the owner role for migrations. |
| 1.10 | L | Revoked key works on other instances up to 30 s; logs API exposes the admin email and key prefix; CSP allows `unsafe-inline`; rule evaluator reads prototype properties (`constructor`, `toString`); tag de-dup is quadratic; `/api/health` is public and uncached; CI has no `permissions:` block and unpinned actions; Redis password visible in `ps`; backups unencrypted. | See the security notes at the end. |

**Known and fine today, fatal later:** Server Actions check the session but not ownership of ids (IDOR). Fine with one admin; must be fixed before multi-user.

**Done well:** HMAC session with `__Host-` cookie, constant-time compare, parameterized SQL everywhere, hashed keys shown once, strict input validation, security headers, production refuses weak config.

---

## Step 2. Correctness blockers (API and data)

| # | Sev | Finding | Fix |
| --- | --- | --- | --- |
| 2.1 | B | **The old SDK endpoint, which all 7 server guides call, hits Postgres on every request** (key lookup, full flag aggregate, "last used" update; 600/min per key). A fleet polling each second gets 429s; 5000 concurrent callers exhaust the pool of 10. | Point the guides at `/api/v1/flags` (ETag, cached), or put the old route behind the same cache and drop the per-request write. Decide whether `/api/sdk/v1` is deprecated. |
| 2.2 | B | **Guides only decide boolean flags.** String, number and JSON flags return `false` in the guides, while the server serves `variations[0]`/`[1]`. The "off" value is always the second variation, not chosen by the user. | Add a typed `variation()` helper to every guide mirroring `evaluate.ts`, or point guides at `/evaluate`. Add a per-flag off-variation setting. |
| 2.3 | B | **Rule values are comma-split but single-value operators use only the first.** "country is US, CA" silently matches only US. | Validate on the server (reject several values for single-value operators), or make them match any; use a chip input. |
| 2.4 | B | **Two confusing "on" switches.** Flag Status (kill switch) vs per-environment "Flag enabled"; the Controls copy says SDKs "serve the default in your code" but the server serves the off value. The flags list can show "On 100%" for a flag that is switched off. New flags start off with no inline way to turn them on. | Rename ("Kill switch" vs "Serving in production"), fix the copy, grey the list cells when the flag is off, add a "Turn on" button to the dead-end message. |
| 2.5 | B | **Deleting an environment silently deletes all targeting for it** (cascade, no warning; help text claims the opposite). | Show affected flags and last key use in the delete dialog; block if flags are enabled there; fix the help. |
| 2.6 | S | Evaluate endpoint trims `user_id`; guides do not, so the same user can bucket differently. Missing `user_id` behaves differently per language. | Do not trim; document "missing id = off" in every guide. |
| 2.7 | S | Environment names can produce keys with dots; the API rejects dots (`v1.2` cannot be queried). | Align `slugify-key` and the API pattern. |
| 2.8 | S | Possible deadlock between trigger lock orders in `0007` (state write vs flag details autosave on the same flag). | Always touch `flags.updated_at` before bumping the project version (new migration, never edit 0007). |
| 2.9 | S | Overload cap (10,000) vs pool of 10; unbounded pool queue gives 500s after 5 s instead of fast 503s. `answerCache` limited by entries, not bytes, FIFO. | Cap in-flight to a few hundred, bound the pool queue, limit the cache by bytes with LRU. |
| 2.10 | S | Two flag read paths with near-identical SQL; evaluation exists in `evaluate.ts` and as strings in 14 guides with no shared test vectors. | One read path; shared test-vector JSON that `evaluate.ts` and every guide must pass. |
| 2.11 | L | Concurrent edits: last save wins (targeting and details); access-key limit can be exceeded by a race; no unique index on environment name; weak UUID check reports "database down"; "last used" lost on 304/restart; no graceful shutdown; log paging by id can skip late commits; timestamps without zone read in server time; search differs between dashboard and API; orphan `project_versions` rows; migrate script inside the image may not find `pg` (verify with `docker compose --profile app`). | Details in the backend notes at the end. |

---

## Step 3. Product completeness for a first release

Must have (dashboard review):

1. **First-run onboarding checklist** (account → project → environments → flag → access key → connect) built from the same blockers that disable buttons today; inline key creation inside the SDK wizard. SDK page test snippet also still calls the old endpoint.
2. **Visible "database unreachable" state.** Today an outage shows empty tables and "Create an account", which looks like data loss.
3. **Do not lose work:** unsaved targeting draft is discarded on tab switch, project switch, status change and session expiry; autosave has no retry and the leave-page warning only covers "saving", not "error".
4. **Per-flag change history** with before/after (the audit log keeps only a rule count) and **flags list filters** (status, tag, environment state, maintainer).
5. **Bulk actions and archive instead of delete.** Emptying a project of 50 flags takes about 150 clicks.
6. **Audit noise:** every autosave pause writes `flag.updated`; combine or audit on blur.
7. **Keyboard focus:** the dropdown trigger and every text field remove their outline with no replacement (fails WCAG 2.4.7); the dropdown overrides its label with `aria-label`, hiding the selected value from screen readers.
8. **Small screens:** the dashboard has no responsive layout (sidebar always 270px; phones are unusable). Either build a collapsible sidebar or state "desktop only for v1".
9. **Flag link works only in the currently selected project** (404 otherwise); Log out only inside Settings → Profile; Monitoring tab is a placeholder (hide it).
10. **Terminology:** "Workspace" (sidebar) vs "Account" (settings) vs "company" (help); the Profile "Organization name" is unrelated.

Nice to have for v1.1: copy targeting between environments, project settings with default environments, per-environment keys, rollout box that accepts partial typing, shared checkbox component.

---

## Step 4. Reliability and operations

1. **Tests (B).** None exist. Add Vitest and cover first: `src/lib/security/*`, `src/lib/api/evaluate.ts` (with the shared vectors), the session code, `runDelete`, API handlers (the scratch tests used earlier are a good start). Add `pnpm test` to CI.
2. **Durable queue / outbox** for audit rows (today best effort, after commit, outside the transaction), batched usage and change events; graceful shutdown (flush "last used", drain the pool).
3. **Run the production image once** (`docker compose --profile app up`) and confirm migrate works inside it; run the k6 test (`scripts/load-test/api-v1.js`) against a copy; run 3 instances behind a load balancer.
4. **Retention** for `audit_events`; encrypted backups with `umask 077`.
5. Redis AOF persistence; cache/limit headroom per instance documented.

---

## Step 5. Docs, website and content

Documentation that contradicts the code (fix in one pass):

- `AGENTS.md:11` and `README.md:23`: say `/` redirects to `/signin`. It serves the marketing site. README also says the sign-in is "disabled in production builds"; it works in production.
- `AGENTS.md:124,180,185`: flags are "in memory, seeded, lost on restart". They are in Postgres.
- `AGENTS.md:189`: "`postgres.ts` creates tables from a schema string". Only migrations do.
- `AGENTS.md:190` and `:11`: environments "cannot be edited" / `CreateEnvironmentDialog`. Editing exists (`EnvironmentDialog`). A project is also blocked from deletion while it has flags.
- `AGENTS.md` Public API sections and the dashboard Help page document only the old `/api/sdk/v1/flags`; they never mention `/api/v1`, scopes (`logs:read`) or `openapi.json`.
- `docs/OPERATIONS.md`: omits the `signInEmail` and `lead` limits; claims nothing on the hot path hits the database (logs, unknown keys and the old route do); says "last used" updates once a minute (v1 flushes every 5 s and ignores 304s); says rule evaluation "is the SDK's job" (the server can evaluate).
- `src/components/ui/README.md` lists 8 of 29 components.

**Website and docs (full review).** All internal links resolve (no 404s). Security-page claims, API-reference fields, error codes, scopes and contrast checked out. Findings:

Blockers
- **No repository link and no license** anywhere (`site.social` empty, no LICENSE, `package.json` is `"private": true`), yet the copy says "open an issue in the repository".
- **No path from the website to a running install.** `/get-started` sends visitors to `/signin` ("use the administrator account"). The open-source page says "the Documentation page lists every step"; `/docs` has no install steps. Rewrite Get started as a self-host quick start (clone, `.env.example`, `docker compose up -d --build`, `pnpm migrate`, `pnpm dev`) that matches `docker-compose.yml` and `docs/OPERATIONS.md`.
- **The marketing site ships inside every self-hosted install** (including public forms that write to that install's database). Decide: gate it behind an env flag (for example redirect `/` to `/signin` unless set) or deploy it separately.
- **Newsletter and contact form promise replies that nobody sends.** Both only insert into `website_leads`; no mail, no admin view, no unsubscribe. Remove them or link to GitHub Discussions. Lead data also has no retention, deletion path or privacy notice at the forms.
- **The 14 language guides are not on the website.** The `/docs` cards are not links and every `/integrations` card loops back to `/docs`. Add `/docs/guides/[id]` pages from `sdkGuides`.
- **Placeholder pages:** `/status` ("Replace this text…") is linked in the nav and footer; privacy and terms are visible templates ("Add your terms…"). Rewrite, or remove the status page and the forms.
- **`NEXT_PUBLIC_SITE_URL`** is missing from `.env.example`, the settings table and the config checks, so canonical links, the sitemap and robots silently use localhost. It is also fixed at build time.
- **Logo link focus outline removed** (`Navigation.module.css:94-96`): delete the rule (the global lime focus ring applies).

Should fix
- Copy that is not true: "an environment cannot be deleted while it holds things" (`features.ts:120`); several-user wording and mockups (alex@/sam@) when there is one admin; the hero collage shows error metrics, charts and "last 7d" that the product does not have; "Instant rollback in seconds" depends on how often an app polls.
- The old `/api/sdk/v1/flags` is still documented (features page, keys mockup, guides, OPERATIONS). Move to `/api/v1`.
- API reference says every answer carries `X-RateLimit-*`; errors and 304s do not. Evaluate has no ETag; `meta.version` is undocumented. Undocumented: 30 s key-cache delay, first-value-only operators, attribute limits.
- Help center answers have no body (detail pages show only a title); `sample()` hard-codes `sample:false`.
- No Open Graph/Twitter image although `summary_large_image` is set; no JSON-LD.
- Cookie policy says the announcement bar uses a cookie (it uses localStorage); the banner offers Accept/Reject though no optional cookies exist.
- Off-brand colours in `FeatureVisual.tsx:67-69` (purple, orange, green); footer card classes still named `purple` and `orange`.
- Footer says "All rights reserved" for an open-source product; `LeadForm` still has a `demo` kind; unused `featured` menu data points to `/#demo`; cookie banner is `role="dialog"` without focus handling, mobile menu has no focus trap; sitemap lists thin pages (status, templates, empty help answers).
- Missing docs: self-hosting guide, concepts page (projects, environments, variations, bucketing), changelog, CONTRIBUTING, CODE_OF_CONDUCT, SECURITY.md. README is stale (says `/` redirects to `/signin`, sign-in is disabled in production, demo data).

---

## Step 6. Code quality and consistency

- **Colour tokens:** the dashboard hard-codes hex values (`#0370ff` 51 times, `#e6ecf2` 40) with near-duplicates (`#eaf2ff`/`#eaf3ff`, `#646464`/`#656564`, `#e0e1e1`/`#e1e1e1`). Add `:root` tokens and merge.
- **Dead code:** delete `ProductDashboard`, `InteractiveTabs`, `MetricCounter` (website, unused), the `demo` lead kind, the `sample` helper/field, and rename `flags-data.ts` to `flag-types.ts` (it only holds a type).
- **Duplication:** two design systems share copy-to-clipboard logic (`CodeBlock` vs `DocCode`) and a `Steps` name; both tables duplicate checkbox CSS and use bare native checkboxes; dialog Cancel buttons are copy-pasted; rule arrows use text glyphs instead of icons; the website imports `features/sdk` (move the guide data to a shared place).
- **Guards and tooling:** add `import "server-only"` to db/config/audit/store modules; add Prettier + lint-staged (formatting differs between files); add stories for `SlideTransition`, `SettingsTable`, `SettingsPopup`, `EnvironmentPicker`, `SettingsDeleteDialog`.
- **Large files to split later:** `sdk-guides.ts` (719 lines, one file per language), `FlagsTable.tsx` (453), `CreateFlagButton.tsx` (a whole dialog).

---

## Step 7. After the first release (not blockers)

Real user accounts with hashed passwords, roles and invites (and ownership checks on every action); segments; prerequisite flags; scheduled changes; approval step for production; webhooks; streaming (SSE); write API; copy settings between environments; multi-variation rollouts; per-environment keys; SSO; data export; stale-flag reports; real SDK libraries; Redis-shared key revocation; nonce-based CSP.

---

## Release checklist (all must be true)

- [ ] Step 0 and Step 1 (1.1 to 1.3) done; 1.4 to 1.9 done or consciously accepted
- [ ] Step 2.1 to 2.5 done; guides pass shared test vectors
- [ ] Step 3 items 1 to 8 done (or "desktop only" documented)
- [ ] Tests exist and run in CI; load test and image run verified
- [ ] Docs contradictions fixed; README describes a working install
- [ ] LICENSE, repo link, self-hosting guide, contact address in place; legal pages reviewed

## Notes

**Security, lower severity:** key revocation reaches other servers in up to 30 s (share through Redis); `/api/v1/logs` returns the actor email and key prefix to any key with `logs:read`; CSP `unsafe-inline` for scripts; `Object.hasOwn` for rule attributes and restrict attribute names to `^[A-Za-z0-9_.-]{1,64}$`; reject `values.length > MAX_TAGS*2` before de-duplicating; cache `/api/health` for a few seconds; add `permissions: contents: read` and pin action SHAs in CI; move the Redis password out of the command line; sign-in reveals when the admin env vars are missing.

**Backend, lower severity:** serialize concurrent edits with a version column; lock the project row when counting access keys; add a unique `(project_id, lower(name))` index on environments; use the strict UUID pattern and map Postgres 22P02/23514 to their own messages; mark keys as used before handling and re-queue on flush failure; require a timezone in `since`/`until`; index `(project_id, key)`; CHECK constraints on `variant` and `scopes`; page or error past 5000 flags in the old payload; .NET guide should use ordinal string comparison; document that attributes must be strings (Python `True`, PHP `1`).
