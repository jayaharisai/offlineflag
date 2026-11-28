# Offlineflag AI Development Guide

Read this file before making project changes. It records the conventions and design decisions that keep AI-assisted contributions consistent with the existing codebase. Follow the user's current request when it changes a detail documented here, and update the affected component, Storybook story, and this guide when a lasting convention changes.

## Project at a glance

- Offlineflag is a Next.js App Router application written in TypeScript.
- Use pnpm for installing packages and running scripts. Keep `pnpm-lock.yaml` in sync with `package.json`.
- DM Sans is the platform font. It is self-hosted through `@fontsource-variable/dm-sans` and loaded by both the app and Storybook.
- Storybook is the component workbench. Stories live in `src/stories`.
- `/signin` is the only auth page and `/` redirects to `/signin`. There is no signup page: the super admin configured in `.env.local` (template in `.env.example`) is the only user for now. Sign-in is the single admin read from the environment (`OFFLINEFLAG_TEMP_ADMIN_*`); it works in production too (see `docs/OPERATIONS.md`). The dashboard lives under `/dashboard`, with `/dashboard/flags` as its entry page, `/dashboard/sdk-integration` for SDK & Integration, and `/dashboard/settings` for Settings (`src/features/settings/SettingsView.tsx`: tabs Profile, Accounts, Projects, Environments, Access keys; the Projects tab turns the title into “Settings / account dropdown / All projects” (and filters the table to that account; clicking an account name opens Projects for it, and clicking a project name opens Environments with that account and project selected; names underline on hover), and the Environments and Access keys tabs into “Settings / account dropdown / project dropdown / All environments” or “… / All access keys” (Access keys lists the selected project's keys: name, masked key, description, created date); Accounts and Projects show tables built on the shared `SettingsTable` (with `getSelectLabel` it puts a top-aligned checkbox beside each first-column name and shows a Delete `OutlineButton` left of the Create button while any row is selected; it calls `onDeleteSelected`; the Accounts and Projects tables use it to open `SettingsDeleteDialog`, one item at a time) (search left, a Create button on the right that opens the shared `SettingsEntityDialog` described under Data storage — Name, a Key that fills in as a lowercase slug with dashes for spaces unless edited, and a Tags input where Enter adds removable tags; `#EAF2FF` square header, `#E6ECF2` box border); Profile uses `ProfileForm` (Username and Organization name autosave to the `profiles` table through `useAutosave` and the `saveProfileDetails` action; Email is read-only because it is the sign-in identity from the server settings; the sidebar user card shows the saved username; with `PrimaryInput`, plus a `description3` “Change password” button that reveals New and Confirm password fields; Save animates saving then saved and collapses back; no password is stored yet), Environments shows the stored environments of the selected project (name with its color dot and key, description, flags), colors taken in turn from `environmentColorPalette` in `src/features/environments/environment-types.ts`; Create environment opens `CreateEnvironmentDialog` (name, description, a `description` note) and is disabled with a Tooltip when there is no project; the signed-in user comes from `getCurrentUser()` in `src/lib/auth/current-user.ts` and fills the profile email and the sidebar user card).

## Required workflow for AI contributors

1. Read this guide and inspect the relevant component, page, styles, and story before editing. Check for existing user changes and preserve unrelated work.
2. Search for an existing component, typography variant, helper, or style that already solves the problem. Follow those APIs before adding another pattern or dependency.
3. Keep changes scoped to the request. Prefer shared components and variants over duplicating styling in a page.
4. For a new or changed reusable UI component, add or update its Storybook story in `src/stories`.
5. When a change introduces or revises a lasting implementation pattern, design convention, security rule, or workflow, update this guide in the same change. Keep the documented guidance aligned with the code that actually exists.
6. Before finishing, complete the review checklist below and fix any issues found.
7. Run the relevant checks below and report what passed. Do not claim a visual or browser check unless one was actually performed.
8. Do not add or run tests unless the user asks for tests or verification. There is no `test` script configured currently.

## Required final review

Before calling implementation work done, review the resulting diff and check:

- **Security:** Treat user input as untrusted; confirm validation happens at the server boundary for sensitive actions; keep secrets out of tracked files, logs, client bundles, and action responses; check authorization on protected routes and actions.
- **Component design:** Reuse existing shared components where they fit; keep props and exports typed; use semantic elements; update the relevant Storybook story for reusable UI changes.
- **Project consistency:** Match the established folder and naming conventions, typography variants, responsive scale, colors, spacing, and interaction behavior. Update this guide when a lasting convention changes.
- **CSS quality:** Search for existing styles before adding new ones. Reuse shared classes or tokens where appropriate, remove redundant declarations introduced by the change, and avoid copy-pasting styles across components or routes.
- **Accessibility and responsive behavior:** Check labels, keyboard operation, screen-reader names, focus behavior, reduced motion, and the intended desktop, tablet, and mobile layouts.
- **Regression and scope:** Review the full diff for accidental edits, stale documentation, broken links, unused code, or changes outside the request. Preserve unrelated user work.
- **Verification:** Run lint and the relevant Next.js or Storybook build. Use a browser or visual check when the change needs visual confirmation and the environment supports it; report clearly when it could not be performed.

If the request leaves a material design or behavior choice open, use an existing project convention when it is a close fit. Otherwise ask before making a choice that would significantly change the product.

## Folder structure

```text
src/
  app/                         Routes, layouts, global styles, route CSS modules
  components/
    layout/                    Components shared by the application shell
    ui/
      <component-name>/         One folder per reusable UI component
        ComponentName.tsx
        ComponentName.module.css
        index.ts
  features/
    <feature-name>/             Feature-owned components, hooks, logic, and types
  hooks/                        Hooks shared across features
  lib/                          Shared utilities and service clients
  stories/                      Storybook stories, separate from implementations
  types/                        Shared TypeScript types
.storybook/                     Storybook configuration
public/
  icons/                        Static icons
  images/                       Static image assets
  logo/                         Brand assets
```

- Put routes in `src/app`. Keep route-specific layout and styling beside the route; use CSS Modules such as `page.module.css`.
- Give each reusable UI component its own kebab-case folder under `src/components/ui`. Keep its component, component CSS Module, and `index.ts` exports together.
- Put a feature-only component or helper in `src/features/<feature-name>` instead of promoting it to shared UI prematurely.
- Put a Storybook story in `src/stories/<ComponentName>.stories.tsx`. Storybook configuration stays in `.storybook`.
- Put static assets in the appropriate `public` subfolder and reference them from the app by root-relative URL, such as `/images/background.svg`.
- Use the `@/*` alias for imports from `src` when practical. Component folder exports should be imported through that folder's `index.ts`.

## Naming and code style

- Use PascalCase for React component files and component names (`PrimaryInput.tsx`, `PrimaryInput`).
- Use kebab-case for component and feature folders (`primary-input`, `account-settings`).
- Use PascalCase plus `.stories.tsx` for Storybook files and `.module.css` for component or route CSS Modules.
- Use camelCase for TypeScript values, props, CSS Module class names, and exported variant names.
- Use TypeScript for application and component code. Give reusable component props a named exported type.
- Prefer semantic HTML and native elements. Keep inputs, buttons, and links keyboard-accessible and properly labeled.
- Use CSS Modules for component styling. Keep `src/app/globals.css` limited to platform-wide font and reset rules.
- Do not add a UI framework, icon package, or other dependency for a small component that can use the existing React, CSS, or inline SVG patterns.

## Design tokens (dashboard and sign-in)

- `src/app/globals.css` defines the platform tokens on `:root` (`--of-*`): brand lime and blues shared with the website, a light work area (`--of-page`, `--of-surface`, `--of-sunken`, `--of-border`, `--of-text`, `--of-text-2`, `--of-text-3`), hover/selection, icon filters, status colours, radii (10/14/20px), shadows, the focus ring and `--of-ease`.
- **Never hard-code a colour in dashboard CSS; use a token.** The look is a dark shell around a light work area: the `.of-dark` class redefines the same tokens with dark values, so any shared component inside it (the sidebar, code blocks) turns dark without its own variant. Black SVG icons follow the theme through `filter: var(--of-icon-filter)` (or `--of-icon-muted-filter`).
- Motion stays calm: short colour and border transitions, a press scale on buttons, a scale-in for dialogs and dropdown menus, all off under reduced motion.

## Typography and design system

Use the shared `Typography` component in `src/components/ui/typography`. Its `variant` prop selects a style and semantic default element. Use `as` when a different semantic element is needed. Use `typographyClasses` when an existing non-Typography element needs one of the shared styles.

Typography uses a responsive root scale: 16px at a 1920px viewport, scaling up to 32px at 3840px. Values below are the 1920px baseline. Use `rem` for dimensions that should scale with the layout; keep one-pixel borders crisp.

Current typography variants and key values:

| Variant | Current style |
| --- | --- |
| `title` | 28px, weight 600, black |
| `hugeText` | 70px, weight 600, zero letter spacing, 66px line height |
| `heading1` | 24px, weight 600, black |
| `logoText` | 18px, bold, black |
| `italic` | 45px, regular italic, white |
| `label` | 12px, weight 600, `#656564` |
| `dropdownText` | 14px, weight 500, `#656564` |
| `buttonText` | 14px, weight 600, inherits color |
| `linkText` | 14px, regular, `#0370FF` |
| `placeholder` | 12px, regular, `#656564` |
| `text` | 14px, regular, black |
| `description` | 14px, regular, `#646464` |
| `description2` | 12px, regular, `#646464` |
| `description3` | 12px, regular, black with a black underline |

These values reflect the current design decisions. Change them in `Typography.module.css` when requested; do not add page-local overrides to work around a shared variant unless the treatment is intentionally unique to that page.

DM Sans is imported in `src/app/layout.tsx` and `.storybook/preview.tsx`. Keep both surfaces on the same font. Do not add remote font requests or a second font family without direction.

## Existing shared components

- `PrimaryInput` lives in `src/components/ui/primary-input`. It takes a dynamic `label`, native input props, and a dynamic `placeholder`. Its field is 40px high, white, with a 10px radius, a 1px `--of-border` border (blue border and focus ring while focused) and a 5px label gap. Placeholder text uses the `placeholder` style and transitions to the `text` style as the user types. Password inputs show a visibility toggle only when `type="password"`. `hideLabel` keeps the label for screen readers but hides it (for an input inside a sentence or row, like the rollout percentage), and `width` sets the whole field's width, the same two options `DropDown` has. Never add a bare `<input>` for text or numbers; use `PrimaryInput`.
- `PrimaryTextarea` lives in `src/components/ui/primary-textarea`. It uses the same label, border, color, and typography conventions as `PrimaryInput`, starts at 100px high, and grows with its content. Its Storybook story lives in `src/stories/PrimaryTextarea.stories.tsx`.
- `RememberMe` lives in `src/components/ui/remember-me`. It renders a 15×15 checkbox (4px radius, lime with a dark tick when checked) and `description2` text. It accepts native checkbox props and an optional label.
- `ForgotPassword` lives in `src/components/ui/forgot-password`. It is a link using `description3`; callers provide its `href`.
- `PrimaryButton` lives in `src/components/ui/primary-button`. It is 40px high, lime (`--of-lime`) with dark `buttonText`, a 10px radius and a small press scale, and content-width by default. Its optional `width` prop accepts CSS width values such as `"100%"` or `240`.
- `SecondaryButton` lives in `src/components/ui/secondary-button`. It composes `PrimaryButton` and currently looks the same.
- `OutlineButton` lives in `src/components/ui/outline-button`. It composes `PrimaryButton` (same 40px height, typography and `width` prop) drawn as a 1px `--of-border-strong` border on white with dark text, darkening on hover. Use it for secondary actions that should not look filled, such as Delete in settings tables.
- `Popup` lives in `src/components/ui/popup`. Use it for centered modal dialogs with a shared white surface, blurred backdrop, open/close motion, and configurable width, height, padding, and content gap. `showCloseButton` adds an X button in the top-right corner. Keep page-specific content in its feature component.
- `SearchBar` lives in `src/components/ui/search-bar`. It uses the shared search icon, `placeholder` and `text` typography variants, a 40px height, 487px default width, and supports a custom width.
- `DataTable` lives in `src/components/ui/data-table`. It accepts typed columns and rows, uses `description` typography for header labels, a 40px `--of-sunken` header, white body rows with a bottom `--of-border` divider and a quiet hover highlight. The flags table and settings tables sit on a white, rounded, lightly shadowed card. Columns can add custom header content and actions. The dashboard flag table lives in `src/features/flags/FlagsTable.tsx` and is shown in Storybook. For wide tables, keep the first column pinned and let overflow scroll horizontally. In the flags table, Key collapses into a tag under Name as environments are added or the screen narrows; Maintainer collapses later. The table starts with no environment columns (a lone “+” picker adds the first; any column can be removed, including the last); the picker lists the environments of the project selected in the sidebar (not a fixed list; with none it says so and links to Settings → Environments) and scrolls when its option list is taller than 260px (it uses `position: fixed` from the button's position so a short table's scroll container cannot clip it, and closes on scroll or resize; the last row has no bottom border); after selection, the table scrolls to the newly added environment. Environment columns can be dragged to reorder with the mouse or moved with the keyboard; show the insertion edge during drag and animate all affected columns when adding, removing, or reordering, respecting reduced motion. Hovering an Environment header exposes the remove action, . Environment cells show each environment's On/Off state, percentage, and progress bar.
- `DropDown` lives in `src/components/ui/drop-down`. It uses a keyboard-accessible combobox and listbox (the list keeps focus on the trigger on mouse down so a click can select an option), has a dynamic `width` prop (100% by default), a 40px control height, a 5px label gap, and a 5px corner radius. Option icons are optional; use icons from `public/icons` when they apply.
- `Menu` lives in `src/components/ui/menu`. It accepts a nested item tree, displays a `Menu` label by default, and highlights the active item with `--of-selected` (lime text on a lime tint in the dark sidebar) and an 8px radius.
- `SideMenuBar` lives in `src/components/ui/side-menu-bar`. It is 270px wide at the 1920px baseline, with 15px horizontal padding and a 1px right border that leave 239px for dropdowns and other content. It is the dark shell: it carries the `of-dark` class, so the dropdowns, menu and user card inside it turn dark through the tokens. It stays sticky at the top of the viewport, fills the viewport height, and scrolls internally if its contents exceed that height. It uses a 30×35px logo, composes the shared dropdown and menu components, accepts company workspaces with per-company project arrays, and supports active/expanded menu item props. The dashboard shell applies the shared `DashboardPageTransition` to all route content, so new dashboard pages use the same animation automatically. `navigation-transition.ts` defines page order and navigation direction; the shared `dashboard-forward` and `dashboard-back` classes move pages vertically in 260ms. Flag list/detail links use `flag-detail-forward` and `flag-detail-back` for a horizontal 260ms slide. Keep the sidebar stationary and respect reduced motion. Which menu groups are expanded is remembered in the `offlineflag-menu-expanded` cookie (written by `DashboardShell` when a group is toggled, read and validated in `src/app/dashboard/layout.tsx`), so a refresh keeps them open or closed; without the cookie the active page's group opens. The platform ships with no sample data: the accounts and projects list is `src/features/workspaces/workspaces.ts` (empty until accounts and projects are stored), flags live in the in-memory `flag-store.ts` (the `FlagRow` type is in `flags-data.ts`), and tables show an empty message when there are no rows. Storybook-only samples live in `src/stories/sample-data.ts`; flag detail tabs and environment panels live in `src/features/flags/FlagDetailsTabs.tsx`. Environment cards show only the environment name, use fixed 250px width, and omit state, percentage, and progress; the targeting view places a `heading1` “Targeting configuration for” heading beneath the cards, followed by a full-width, content-height translucent (25px top and bottom padding) `#EAF2FF` card with a `#E6ECF2` border and 5px radius, aligned to both content edges. The card centers “All traffic”, two 48px vertical `#E0E1E1` connectors, a 70px-high white card (up to 1430px wide, shrinking with the screen) with a right-aligned Secondary Button labeled “Release” and the Offlineflag logo 10px before its text, and its fallback description on one axis. The fallback note below the card is followed by a right-aligned Secondary Button labeled “Review & Save”. The persistent dashboard shell lives in `src/features/dashboard/DashboardShell.tsx`.
- `EnvironmentCard` lives in `src/components/ui/environment-card`. It is a 250×40px toggle button with a colored dot and label (props `label`, `color`, `active`). Active: white background and a 1px border in the dot color. Inactive: `--of-sunken` with no border. The flag detail page uses it to select an environment (first selected by default); new flags have no environments yet, so the Targeting tab shows “No environments yet.”
- `ToggleSwitch` lives in `src/components/ui/toggle-switch`. It is a `role="switch"` button, 55×26px, with a 22×22px white knob; lime when on (dark On text) and `--of-border-strong` when off; the knob lands with a small spring. Props: `checked`, `onCheckedChange`. The flag detail rule card uses it after “Flag is”, followed by “Serving”, a 13×13px rhombus in the selected environment's color, `true`/`false`, and “to all traffic”.
- `DetailsSideBar` lives in `src/components/ui/details-side-bar`. It is a sticky, full-viewport-height right rail with a 1px left border and no hover or active background. A 15×15px Collapse icon button (`collapse.svg`) toggles it between 50px (collapsed) and 300px (expanded, 200ms width transition, none under reduced motion); optional `children` fill the drawer while expanded. The flag page fills it with `FlagDetailsPanel` (`label` style field names over `text` style values, no dividers; Key, Description and Created as plain text; Tags, Status and Variations as `#EAF2FF` 5px-radius tags, with a colored dot for Status and Variations). Controlled via `expanded` and `onExpandedChange`. The flag detail page renders it through `src/features/flags/FlagDetailsSideBar.tsx`, and the middle content flexes to the remaining width. The side panel has segmented tabs Details and Controls (remembered in `?panel=`): Details is `FlagDetailsPanel`; Controls (`FlagControlsPanel`) has a Status `ToggleSwitch` with a short explanation and a Delete flag button that opens the shared delete dialog and returns to the flags list. A flag's on/off status is stored on the flag (`enabled`, `setFlagStatus` action, shared across the page by `FlagStatusProvider` in `flag-status.tsx`, undone if saving fails); the Details Status chip follows it. The Targeting tab shows “This flag is off…” while the flag is off, otherwise the environment cards of the project selected in the sidebar with the targeting configuration below (or a link to Settings when the project has no environments).
- `Tabs` lives in `src/components/ui/tabs`. It is a controlled `role="tablist"` (`items`, `activeId`, `onChange`, `idPrefix`) with `text` labels, 0.75rem horizontal tab padding, and a 3px `--of-blue` underline on the active tab only that slides between tabs in 260ms (no slide on first load, none under reduced motion); arrow keys, Home and End move between tabs. `variant="segmented"` swaps the underline for equal-width tabs in a grey box with a white pill sliding behind the active one (used by the flag side panel). Wrap tab content in `TabPanel` (same `idPrefix`, `activeId`, `tabIds`), which sets the tabpanel semantics and slides/fades content in 260ms in the direction of travel (none on first load or under reduced motion). The same motion is available as `SlideTransition` (`activeId`, `order`) for non-tab content; the flag page uses it so the targeting section below the environment cards animates when another environment is selected. Flag details and Settings both use it, and remember the active tab across reloads in a `?tab=` query parameter via `useQueryTab` (`src/hooks/useQueryTab.ts`, which updates the URL with `router.replace` — a plain `window.history` write is undone when a Server Action refreshes the page); the page reads `searchParams` on the server and passes `initialTab` down, so there is no flash of the default tab.
- `Tooltip` lives in `src/components/ui/tooltip`. It wraps a trigger (`content`, `align`) and shows a near-black 8px-radius bubble under it on hover or keyboard focus with a 160ms fade and slide (CSS only, none under reduced motion); it works on disabled buttons. The Create Flag button uses it: it is disabled with “Create an account and a project to create flags.” until `getCreateFlagBlocker()` (`src/features/workspaces/workspaces.ts`) finds an account with a project, and the `createFlag` action enforces the same rule on the server.
- `Toast` lives in `src/components/ui/toast`. `ToastProvider` is mounted once in `src/app/layout.tsx`; call `useToast().showToast(message, { variant })` (`error` by default, or `success`). It shows one near-black 14px-radius rectangle with `text` typography in white, centered 50px above the bottom of the screen, sliding up in 260ms, staying 2–5 seconds depending on message length, then sliding down (fade only under reduced motion). It renders in the top layer (popover) so it also shows above modal dialogs. Use it for form errors and creation confirmations instead of inline error text; sign-in, Create Flag and the password change already do.
- `UserCard` lives in `src/components/ui/user-card` and is used at the bottom of the sidebar. It is one slim row: the user's `Avatar`, the name and role (truncated), then Settings (`/dashboard/settings`) and Help icon links. Its Storybook story, including an in-sidebar example, lives in `src/stories/UserCard.stories.tsx`.
- `Avatar` lives in `src/components/ui/avatar`. Choices are `avatarIds`: `initial` (the name's first letter, the default) and three small animated characters drawn as inline SVG: `spark` (lime blob with a swaying sprout), `bot` (blue robot, pulsing antenna) and `flag` (waving Offlineflag mascot). The characters blink now and then, and all motion stops under reduced motion. Users pick one in Settings → Profile (the picker in `ProfileForm`); the `saveAvatar` Server Action accepts only `avatarIds`, and the choice is stored in `profiles.avatar` (migration 0008). Story: `src/stories/Avatar.stories.tsx`.
- Keep each component's Storybook examples up to date when its visual contract or behavior changes.

## Shared building blocks (reuse these, do not copy them)

- **Lists:** `Pagination` (`src/components/ui/pagination`) shows "Showing 1–25 of 140" with Previous and Next; `SettingsTable` pages its rows 25 at a time on the client, flags page on the server. `Tag` (`src/components/ui/tag`) is the grey `--of-sunken` chip (optionally removable). `useQueryParamUpdater` changes `?name=` URL parameters through the router (used by `useQueryTab`, the flag search and paging).

- **Server Actions:** `src/lib/actions/action-result.ts` has `failure`, `isUuid`, `runSafely` (database errors become one safe message) and `runDelete` (the whole delete flow: session, id and typed-name checks, outcome messages, revalidate). Every delete action is a few lines around `runDelete`. `FormActionState` and `FormAction` live in the client-safe `src/lib/actions/form-state.ts`.
- **Database:** `deleteByIdAndName` in `src/lib/db/postgres.ts` backs all delete queries (`blockedWhen` is a fixed SQL condition for children). Always use parameterized `query()`.
- **Validation:** `src/lib/security/text-rules.ts` holds the name and description limits and the control-character checks; validators call `checkName`, `checkDescription`, `readText`. Flag keys are checked with `isValidFlagKey`.
- **Client hooks:** `useAutosave` (saves a form shortly after typing stops: serialized saves, status text, `flush`, saves pending changes when the form unmounts, asks before the page is left mid-save; used by Profile and the access key dialog), `useToastedFormAction` (form action plus the success and error toasts), `useDialogState` (open, item, `formKey` for a fresh form), `useDeleteDialog` (one-at-a-time delete dialog state for a table). `pluralize` and `writeCookie` are in `src/lib`.
- **Components:** `GuardedButton` (a Secondary Button that is disabled and explains why on hover), `SettingsPopup` (the settings dialogs' shared Popup), `EnvironmentPicker` (the flags table's "+" menu), `OutlineButton`, `Tooltip`.

## Production setup (read `docs/OPERATIONS.md`)

- **Schema:** only versioned SQL files in `migrations/` change the database (`pnpm migrate`, run automatically before `pnpm dev`). Never edit an applied file; add a new numbered one. The app never creates tables.
- **Config:** every environment setting is read through `src/lib/config.ts`; production refuses to start with missing or weak settings (`src/instrumentation.ts`). Redis rate limits live in `src/lib/security/rate-limit.ts` (`RATE_LIMITS`), `enforceRateLimit` / `rateLimitMessage` apply them in actions, and the audit log is `recordAudit` (`src/lib/audit.ts`, table `audit_events`). Log with `logger` (`src/lib/logger.ts`), never `console`.
- **Public API:** `GET /api/sdk/v1/flags` with `Authorization: Bearer <access key>` (hash lookup, per-key rate limit, records "last used"). `GET /api/health` reports database and Redis.
- **Headers and pages:** security headers and standalone output are in `next.config.ts`; `error.tsx`, `global-error.tsx` and `not-found.tsx` use `ErrorPanel`.
- **Deploy:** `Dockerfile`, `.github/workflows/ci.yml` (lint, build, types, migrate, Storybook, audit), `scripts/backup-postgres.sh` and `restore-postgres.sh`.

## Selected project and remembered table layout

- The account and project chosen in the sidebar are remembered in the `offlineflag-selected-project` cookie (`workspaceId:projectId`, written by `DashboardShell`, which then calls `router.refresh()`). Server pages call `getWorkspaceSelection()` (`src/features/workspaces/workspaces.ts`); the cookie is user-controlled, so `resolveSelection` (`selection.ts`) falls back to the first account and project when it is malformed or points at something deleted, and the layout passes the result to the sidebar. `getWorkspaces()` is cached per request.
- The flags page loads the selected project's environments (`listEnvironmentsForProject`) and the columns the user last chose for it (`flag_table_layouts`: per user and project, an ordered list of environment ids; `src/features/flags/flag-layout-store.ts`). Every add, remove and reorder in `FlagsTable` saves through the `saveFlagTableColumns` Server Action (session checked, ids validated and filtered to that project's environments, saves queued so an older one never wins). The table is keyed by project id, so switching project shows that project's remembered columns. Deleted environments drop out of a saved layout on read.

## Help page and SDK setup

- **Help** (`/dashboard/help`, opened by the question-mark icon beside Settings in `UserCard`): a docs home in the style of LaunchDarkly's: welcome and search, four quick-start cards, sections (what it is, why, get started in 7 steps, core concepts with a small diagram, features, how-to guides, using flags in your app, troubleshooting) and a sticky "On this page" index. Text lives in `src/features/help/HelpSections.tsx`; the search looks through `helpTopics` in `help-topics.ts`, so **add a topic there whenever you add a section, guide or FAQ answer, and keep each topic `id` equal to the element id on the page**. Guides and answers are `<details>` that open when a link or search result points at them. Keep the text true to what is built.
- **SDK & Integration** (`/dashboard/sdk-integration`): a setup wizard like LaunchDarkly's: a status banner, then numbered `Steps` (Choose your SDK with `FilterChips` and a card grid, Create an access key, Install, Initialize and use, Check the connection). The banner is real: it reads the selected project's access keys, shows "Connected" once any key has a `last_used_at`, and refreshes itself every 8 seconds while waiting. The flags page banner (`FlagsSdkCard`) follows the same state. Guides for 14 stacks are in `src/features/sdk/sdk-guides.ts`; every helper must decide a flag exactly the same way (see the comment at the top of that file, especially the bucket rule), because there are no published client libraries yet and each guide calls the HTTP API. Browser and mobile guides never hold an access key: they call the app's own server.
- New shared UI: `Steps` (numbered steps: active, done, locked), `FilterChips` (pill filters with counts), `CodeBlock` (code with a Copy button; its monospace font stack is the one allowed exception to DM Sans), all with Storybook stories.

## Public API v1

- Routes live in `src/app/api/v1/` (`me`, `environments`, `flags`, `flags/[key]`, `.../evaluate`, `.../logs`, `logs`, `openapi.json`), all GET, each built with `endpoint(scope, handler)` from `src/lib/api/handler.ts`, which does the Bearer token, rate limit (`RATE_LIMITS.api`), scope check, request id, `{data, meta}` / `{error:{code,message,request_id}}` shapes, ETag/304 and the in-flight cap. Never write a v1 route without it. Handlers return finished JSON (`envelope(...)`) so answers can be cached.
- A key belongs to one project (and its account); the token alone picks what is visible. Scopes: every key has `flags:read`; `logs:read` is opt-in (`access_keys.scopes`, toggled in `EditAccessKeyDialog`). Queries are in `src/features/api/api-data.ts`; parameter checks in `src/lib/api/params.ts`; evaluation (the same rules as the SDK guides, including the bucket rule) in `src/lib/api/evaluate.ts`.
- Speed comes from `TtlCache` (`src/lib/cache.ts`, with single-flight loading): key lookups (30 s), project version (1 s) and answers keyed by ETag. `project_versions` is bumped by database triggers (migration 0007), so **any new table that changes what the API returns needs a bump trigger**. `last_used_at` is written in batches (`markAccessKeyUsed`).
- `audit_events` now has `project_id` and `flag_id`; `recordAudit` fills them from the target (pass `projectId` explicitly when the target is already gone, as `runDelete` does).
- **Documentation lives on the website, not in the dashboard:** `/docs` (home, quick start, language guides) and `/docs/api` (`src/website/components/pages/ApiReference.tsx`, built from the OpenAPI spec; examples in `src/website/data/api-examples.ts`; `DocCode` is the dark code block). **Keep these in step when an endpoint changes:** `src/lib/api/openapi.ts`, those examples, and `docs/OPERATIONS.md`. Load test: `scripts/load-test/api-v1.js`.

## Targeting, flag editing and the audit log

- **Targeting tab** (`TargetingEditor`): pick an environment, then set its status, rollout percentage and rules. Edits are a draft; **Review & Save** opens `ReviewChangesDialog` listing exactly what changes per environment (`describeTargetingChange` in `targeting-types.ts`) and saves all changed environments together through `saveFlagTargetingChanges` (one transaction, validated by `validateTargetingChanges`, audited). **Release** (`ReleaseDialog`) is the shortcut that saves immediately: on at 100%, leaving saved rules alone. Rules (`TargetingRulesEditor`): attribute, operator, values, served variation; checked top to bottom, first match wins, then `percentage` of the remaining users get the "on" value (boolean: true; otherwise the first variation) and the rest the "off" value. Stored in `flag_environment_states.rules`; the SDK payload includes `enabled`, `percentage` and `rules` per environment key.
- **Flag editing:** the Controls tab has `FlagDetailsForm` (name, description, tags, maintainer; the key never changes), autosaved through `useAutosave` and `saveFlagDetails`. Tags use the shared `TagsInput` and are searchable.
- **Editing elsewhere:** environments (name and description, key fixed, names unique per project: `EnvironmentDialog`) and access keys (name and description: `EditAccessKeyDialog`) have an Edit action in their tables.
- **Audit log:** Settings → Audit log (`AuditLogTable`) lists the latest 500 events from `audit_events` with search; it is loaded only while that tab is open.

## Flag deletion

- Flags have the same selection and delete flow as the settings tables: a top-aligned checkbox beside each flag name (`FlagsTable`), and a Delete `OutlineButton` in the page heading left of Create Flag while a flag is ticked. `FlagsViewProvider` (`src/features/flags/flags-view.tsx`) shares the current page of flags and the ticked rows between the table and `DeleteFlagButton`. Search and paging are server-side and live in the URL: `FlagSearchBar` debounces `?q=` (every typed word must match name, key, description or maintainer, matched in `listFlags` with `%` and `_` treated as plain text) and `FlagsPagination` sets `?page=` (25 per page, a page past the end moves back to the last); only ticked flags on the current page count as selected so Delete never acts on a flag the user cannot see, which opens the shared `SettingsDeleteDialog` (type the flag name, Next, “Are you sure…”, Delete flag) one flag at a time. The `deleteFlag` Server Action checks the session, the key format and the typed name before `removeFlag` removes it from the in-memory store and revalidates `/dashboard/flags`.

## Flag creation

- The Create Flag dialog (`src/features/flags/CreateFlagButton.tsx`) submits the `createFlag` Server Action in `src/app/actions/flags.ts`. The action checks the temporary admin session, validates input with `src/lib/security/flag-input-security.ts` (name, key, description, variant) and rejects duplicate keys, then adds the flag to the temporary store (String, Number and JSON flags also take 2–10 distinct `variations`, edited with `VariationsEditor`, checked per type on the server and shown as chips in the details panel; Boolean always serves true/false) and revalidates `/dashboard/flags`.
- Flags are kept in the in-memory `src/features/flags/flag-store.ts` (on `globalThis`, newest first, seeded from `flags-data.ts`). They survive reloads and hot reloads but are lost when the dev server restarts, and are shared by everyone using that server. Replace it with real persistence and per-user authorization before production. The flags page and flag detail page read from the store, and `FlagsTable` takes its `rows` as a prop.

## Data storage and accounts

- Local databases run from `docker-compose.yml` (Postgres and Redis; one Dockerfile each in `services/`). Start them with `docker compose up -d --build`; passwords live in the git-ignored `.env` (names in `.env.example`). Next.js reads `.env` too, so the app connects to Postgres with the same `POSTGRES_*` variables (`POSTGRES_HOST`/`POSTGRES_PORT` optional) in `src/lib/db/postgres.ts`, which also creates the tables on first use. Always use its parameterized `query()`; add new tables to its `schema` string (it is re-applied when the schema changes, so no restart is needed).
- Accounts and projects are stored in Postgres. Stores: `src/features/accounts/account-store.ts` and `src/features/projects/project-store.ts` (a project belongs to an account, its key is unique per account, deleting an account deletes its projects). Both share `validateSettingsInput` (`src/lib/security/settings-input-security.ts`: name, key, up to 10 tags) and the Server Actions in `src/app/actions/accounts.ts` and `projects.ts` (session checked; key and account never change after creation). Settings → Accounts and Projects use `SettingsEntityDialog` (`kind`, create/update actions) to create and edit (name and tags; the key follows the name as a slug) with an Edit action per row; the Projects tab creates in the account selected in its heading, and its button is disabled with a Tooltip when there is no account. Deleting works like GitHub: `SettingsDeleteDialog` first blocks while children exist (an account with projects, a project with environments — delete those first), then asks the user to type the exact name and press Next, then shows “Are you sure…” with a Delete button; the `deleteAccount`/`deleteProject` Server Actions re-check the session, the typed name and (for accounts) that no projects remain. A project with environments or access keys is blocked in the dialog and by `deleteProject` on the server. `getWorkspaces()` (`src/features/workspaces/workspaces.ts`) turns accounts and projects into the sidebar and Settings dropdowns; the sidebar and Settings add the folder icon to accounts and `/icons/projects.svg` to projects themselves; it returns none when the database is down. Environments are stored too (`src/features/environments/environment-store.ts`, `validateEnvironmentInput`, `src/app/actions/environments.ts`): they belong to a project, the key is made from the name and is unique per project, and they can be created and deleted (no editing yet). Access keys are stored too (`src/features/access-keys`, `src/app/actions/access-keys.ts`, `validateAccessKeyDetails`): up to 20 per project, listed in Settings → Access keys. Create access key creates the key immediately on the server (`ofk_` + 32 random bytes; only its SHA-256 hash and an 8-character prefix are stored, so the full key can never be read again), and `CreateAccessKeyDialog` shows a “Creating…” animation, then the key once with a Copy button, a Name and a Description that autosave (600 ms debounce, saves are serialized) and a Done button that waits for pending saves; keys can be deleted with the type-the-name dialog. Flags are stored in Postgres (`flags`, `flag_environment_states`), belong to the project selected in the sidebar, and are shown by `src/features/flags/flag-store.ts`. `src/app/dashboard/layout.tsx` is `force-dynamic` so stored data is never baked into a build.

## Current login page conventions

- The login page is `src/app/signin/page.tsx` and uses the shared auth page styles in `src/app/auth-page.module.css`. The signup route was removed, so `/signup` returns 404; do not add a link to it.
- Auth page transitions use the shared `AuthPageTransition` component around only the form panel and 260ms horizontal `auth-forward`/`auth-back` view-transition classes. Keep the shared marketing image outside the transition and tag navigation links with the matching direction; reduced-motion preferences are handled in `src/app/globals.css`.
- On desktop screens wider than 1200px it uses a left form panel and a 36.1% / 63.9% split with `AuthShowcase` on the right. The right panel is 1227px wide at a 1920px viewport and scales with larger screens. At 1200px and below, the right panel is hidden and the form is centered.
- The left content is capped at 21.875rem (350px at the 1920px baseline). The logo is centered, sized 3.125×3.6875rem (50×59px at baseline), and comes from `public/logo/logo.svg`.
- The login heading uses `title`; copy uses the shared typography variants. Keep the existing spacing and layout unless a request changes a specific gap or dimension.
- The right panel is `AuthShowcase` (`src/features/auth/AuthShowcase.tsx`), styled in the marketing website's dark design. Its colours are local to its CSS Module, because the website's `--w-*` tokens only exist inside `.website`.
  - Layout: a "Back to website" link at the top. In the middle, a product scene with sample data: a `new-checkout` flag card with its rollout and environment bars, floating "Flags live" and audit cards, and lime and blue icon tiles. At the bottom, the website headline ("Ship with control. / Release without fear." in the lime-to-blue gradient) and three short points.
  - Motion is CSS only and stops under reduced motion.
  - On short screens the panel tightens, and below 760px high the environment bars are hidden so everything fits without scrolling.
  - Keep floating pieces clear of the card's switch and values.
- The sign-in form uses `src/features/auth/SecureAuthForm.tsx` and server actions in `src/app/actions/auth.ts`. Validation rules live in `src/lib/security/auth-input-security.ts`. The `admin` sign-in reads credentials from the environment (ignored `.env.local` locally), is rate limited and audited, and opens `/dashboard`; its signed session is checked at request time. The Settings page's Log out Server Action deletes the temporary session cookie and redirects to `/signin`. “Remember me” selects a 30-day local cookie instead of the default 8-hour cookie. The dashboard layout passes the session's expiry to `SessionExpiryGuard` (`src/features/dashboard`), which sends an open tab to `/signin` the moment the session ends (also re-checked when the tab regains focus), so users are signed out without reloading. Credentials are compared in constant time, and a missing `.env.local` value shows a setup hint. In production the cookie is `__Host-offlineflag-admin` (Secure), and changing the admin password or session secret signs everyone out. Forgot-password handling needs a real route before being treated as a functional flow.

## Security and privacy

- Never commit secrets, API keys, passwords, access tokens, or private user data. Keep environment-specific values in ignored `.env*` files and document only safe variable names in examples.
- Treat values from forms, URLs, APIs, and external services as untrusted. Validate them at the appropriate boundary; rely on React's normal escaping and avoid `dangerouslySetInnerHTML` unless content is sanitized with a reviewed approach.
- For auth form inputs, update the shared server validator in `src/lib/security/auth-input-security.ts` and keep both auth actions routed through it. Client-side attributes and checks improve feedback but are not a security boundary. Preserve passwords exactly as entered, never trim or log them, and do not return them in action state. Add rate limiting, authentication, authorization, and data handling before connecting these pages to a real account backend.
- Do not log passwords, tokens, or sensitive form values. Password visibility must remain an explicit user-controlled toggle; never reveal password fields by default.
- Use secure authentication and authorization checks on the server when real auth is added. Hiding a button or route in the UI is not access control.
- Review the purpose and maintenance of any new dependency. Do not hand-edit the lockfile; use pnpm so the manifest and lockfile stay consistent.
- Preserve user-provided assets. Do not replace or remove files in `public/` unless the request calls for it.
- Avoid destructive shell commands. Inspect exact targets before cleanup and do not overwrite user work unrelated to the requested change.

## Accessibility

- Associate each input with its visible label. Give icon-only controls an accessible name and keep decorative SVGs hidden from assistive technology.
- Use the appropriate element for each action: buttons for actions and anchors for navigation.
- Keep focus and disabled states understandable. The current design explicitly removes outlines from the primary input, Remember Me checkbox, and dropdown trigger; menu items keep a visible keyboard focus indicator. Do not remove focus indication from other interactive controls without a replacement and a clear request.
- Respect reduced-motion preferences when adding nonessential motion. Keep input transitions small and do not animate layout dimensions.

## Verification commands

Run checks appropriate to the change:

```sh
pnpm lint
pnpm build
pnpm build-storybook
```

- For reusable UI or Storybook changes, run lint and Storybook build. For route or app changes, run lint and Next.js build.
- There is no test script today. Do not report tests as passing unless a test command was actually run.
- Storybook may emit upstream Vite/Next.js chunk or directive warnings while still completing successfully. Report failures separately from nonfatal warnings.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Marketing website (`/`)

- Code lives in `src/website/` (`components/{ui,layout,navigation,footer,sections,pages,visualizations,templates}`, `data/`, `hooks/`, `config/site.ts`, `actions/submit-lead.ts`, `styles/website.css`); routes in `src/app/(website)/`, plus `src/app/sitemap.ts` and `robots.ts`. It uses CSS Modules and DM Sans (not Tailwind), with dark tokens (`--w-*`) scoped to `.website`; the dashboard keeps its own light design. The old `/` → `/signin` redirect is gone; every sign-in link points to `/signin`.
- **Edit content in `src/website/data/`**: `features.ts` (capabilities and the five `/features/[slug]` pages), `solutions.ts` (solutions and use cases), `content.ts` (the help center answers and the `contentPages` served by `/[page]`: about, open-source, security, status, privacy, terms, cookies), `navigation.ts` and `footer.ts` (menus and footer links). Add a page to `data/` and it appears in the routes and the sitemap automatically.
- **Open source:** the product is open source and free, so the website has no pricing, demo booking, customer stories, logo strip, careers or blog/webinar/video sections, and must not invent them. The menus are Platform, Solutions, Developers and Open source; `site.cta` has `docs` and `openSource` instead of a demo. Brand colours are lime `#d4ff2e` and the logo blues (`#0370ff`, `#2878f5`, `#5aa2ff`, `#8cc2ff`); do not use orange, pink or purple. The legal pages are templates and need review; `site.social` and `site.contactEmail` in `config/site.ts` are empty on purpose. Set `NEXT_PUBLIC_SITE_URL` in production for canonical links and the sitemap.
- **Hero grid:** `HeroGrid` (`components/sections`) redraws the hero's background grid on a canvas with an eased, rubber-like swell around the mouse; it is off for touch and reduced motion.
- **Scroll motion (home page):** every section has three layers: an entrance, a scroll-linked effect and a hand-off to the next section. Build them only from these pieces, with no animation library:
  - **Entrances:** `Reveal` (`components/ui`) plays once when the element scrolls into view, with `variant` set to `fadeUp`, `mask`, `scale`, `slideX`, `pop` or `flip`. `stagger` animates each direct child instead; children set `style={{ "--i": n }}` for their order. Its styles step aside after the entrance so hover transitions work again. Never put `clip-path` on the observed element itself, because a fully clipped element never counts as in view; `mask` wraps its content in an inner block for that reason.
  - **Scroll-linked values:** `useScrollProgress(ref, measures, onChange?)` in `hooks/useScrollProgress.ts`, or `<ScrollProgress as="section" measures={[...]}>` from a server component, writes `--enter`, `--leave`, `--exit`, `--through` or `--pin` (0 to 1) onto the element. All subscribers share one scroll listener per animation frame, and nothing is written under reduced motion. CSS must read each value with a resting fallback (for example `var(--exit, 0)`) that looks right without JavaScript, and must animate only `transform`, `opacity`, `clip-path` or background position.
  - **What each section does:** in the Hero, words rise out of masks; the copy drifts and fades and the collage tips back. Capabilities slides in as a clipped "sheet" and pins on desktop (`PIN_QUERY`, only when the list fits the screen), where scrolling opens each capability in turn. ProductOverview has a tile wave, a turning mark, drifting columns, a lime fill on "releases" and a centre glow. In the Footer the contents lag like a lifting curtain, and the `ScrollMarquee` speed and direction follow the scroll.
- **Smooth scrolling:** `SmoothScroll` (mounted once in the website layout, logic in `hooks/smoothScroll.ts`) eases mouse wheel and trackpad input toward a target using the browser's own scroll position. Sticky elements, keys, the scrollbar and links therefore keep working. It is skipped for touch, reduced motion, ctrl+wheel zoom, sideways gestures, a locked page, scrollable boxes that can still move, and anything marked `data-native-scroll`. Use `smoothScrollTo(y)` for scripted scrolling on the website, so it shares the same motion. The page progress line in the header's centre piece reuses `subscribeScroll`.
- **Touch screens:**
  - Put every website `:hover` rule inside `@media (hover: hover)`. On phones, hover sticks after a tap, and iOS can turn a first tap into a hover only.
  - `.website` sets `-webkit-tap-highlight-color: transparent` and `touch-action: manipulation`, so a tap shows no grey flash and acts at once. Keep focus rings on `:focus-visible` only.
  - `.website` also sets `overflow-x: clip` (not `hidden`, which would break sticky elements). Tilted or moving elements must never widen the page, because phones zoom out to fit it. 3D tilts lean the top edge away from the viewer for the same reason.
  - With the phone or tablet menu open, the header switches to `position: fixed` at the very top (`headerMenuOpen`).
  - On touch screens and windows narrower than 1024px, the `fadeUp`, `slideX` and `scale` reveals become a 3D tilt-up. The hero collage tilts with its own `--through` value, and an opening capability's window swings up in 3D.
- **Testing on a phone:** in development, `next.config.ts` adds this computer's own network addresses to `allowedDevOrigins`, so `http://<computer's IP>:3000` works on a phone or tablet on the same Wi-Fi. Without this, Next.js blocks the dev scripts for that address and buttons and menus do nothing. Restart `pnpm dev` after changing networks.
- Shared page pieces are in `components/pages/PageParts.tsx` (`PageHero`, `CardGrid`, `Steps`, `Block`, `Faq`, `CtaBand`, `Prose`); reuse them for new inner pages. Header: three floating pieces flush to the screen's top corners; the centre pill width is measured from the links, the wordmark folds into the logo tab on scroll, and the desktop menu shows from 1280px up. Forms (contact, newsletter) save to `website_leads` through `submitLead` (honeypot plus the `lead` rate limit).
- **GitHub Pages (public static copy):**
  - `.github/workflows/pages.yml` runs `pnpm build:pages` (`scripts/build-pages.mjs`) on every push to `main` and publishes `out/`. The repo needs Settings → Pages → Source: "GitHub Actions".
  - The build sets `NEXT_PUBLIC_STATIC_SITE=true`, and `next.config.ts` then exports static files under `NEXT_PUBLIC_BASE_PATH` (for example `/offlineflag`). The script runs only in CI, because it deletes the dashboard, sign-in, API and `instrumentation.ts` from the checkout and swaps `submitLead` for a stand-in that explains forms work when self-hosted.
  - On that copy every Sign in becomes a disabled button with a self-hosting tooltip. All sign-in links go through `SignInLink` (`src/website/components/ui`); the website `Button` and the footer route `/signin` hrefs to it automatically. Self-hosted builds are unchanged.
  - Use `withBasePath()` (`src/website/config/deployment.ts`) for `public/` files in `next/image` or plain `img` tags. Website pages must stay static: no cookies, headers or new server actions without a static fallback.
- **404s:** `src/app/not-found.tsx` is the website's "under construction" page (big 404, `UnderConstruction`, with header and footer, links home); `src/app/dashboard/not-found.tsx` keeps the dashboard's own "Go to flags" panel for missing dashboard pages.
