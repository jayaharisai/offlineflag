/**
 * Where the marketing site is running. Both values are fixed at build time.
 *
 * - The public copy on GitHub Pages is static (`NEXT_PUBLIC_STATIC_SITE=true`): there is no server,
 *   so sign-in and the forms are switched off and explain how to run Offlineflag yourself.
 * - A self-hosted copy (Docker or `pnpm start`) has everything switched on.
 */
export const isStaticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "true";

/** The path the site is served under: "/offlineflag" on GitHub Pages, "" when self-hosted. */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Adds the base path to a file in `public/` (next/image does not add it by itself). */
export const withBasePath = (path: string) => `${basePath}${path}`;

export const repositoryUrl = "https://github.com/jayaharisai/offlineflag";

/** Shown on every Sign in button of the static site. */
export const selfHostHint = "Sign in works on your own copy: clone the repo and run it with Docker, then sign in.";
