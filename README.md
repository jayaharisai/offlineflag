# Offlineflag

Offlineflag is an open-source feature flag dashboard built with Next.js, TypeScript, and pnpm. The current UI includes a sign-in page, a dashboard shell, feature flags, SDK setup, and reusable Storybook components.

## Getting started

```sh
pnpm install
cp .env.example .env.local
```

Open `.env.local` and set the super admin sign-in:

- `OFFLINEFLAG_TEMP_ADMIN_EMAIL` and `OFFLINEFLAG_TEMP_ADMIN_PASSWORD`: the email and password you will sign in with.
- `OFFLINEFLAG_TEMP_ADMIN_SESSION_SECRET`: a long random value, for example from `openssl rand -hex 32`.

Then start the server and sign in:

```sh
pnpm dev
```

Open `http://localhost:3000`; it redirects to `/signin`. Sign in with the email and password you put in `.env.local` and you land on the dashboard. There is no sign-up page: the super admin is the only user for now.

This temporary sign-in is for development only (`pnpm dev`); it is disabled in production builds. `.env.local` is ignored by git, so use private values and never commit it. See [collaboration/security.md](collaboration/security.md) for current protections and limitations.

## Project structure

```text
src/
  app/                 Routes, layouts, server actions, and global styles
  components/ui/       Shared reusable UI components
  features/            Feature-specific UI, data, and logic
  hooks/               Shared React hooks
  lib/                 Shared utilities and security helpers
  stories/             Storybook stories
  types/               Shared TypeScript types
.storybook/            Storybook configuration
public/                Static icons, images, and logos
```

Keep feature-specific code in `src/features/<feature>/`; promote components to `src/components/ui` when they are shared. Read [AGENTS.md](AGENTS.md) before contributing for implementation, design, and security conventions.

## Checks and Storybook

```sh
pnpm lint
pnpm build
pnpm storybook
pnpm build-storybook
```

Storybook stories live in `src/stories`. The current app uses demonstration data; authentication, account storage, and flag persistence are not connected to production services.
