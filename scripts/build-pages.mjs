/**
 * Builds the public marketing website as static files for GitHub Pages (output in `out/`).
 *
 * GitHub Pages has no server, so this build leaves out everything that needs one: the dashboard,
 * sign-in, the API and the server start-up checks. The website's forms get a stand-in that explains
 * they work on a self-hosted copy, and every Sign in button is disabled with a tooltip
 * (NEXT_PUBLIC_STATIC_SITE=true).
 *
 * It removes those files from the working tree, so it only runs in CI (a throwaway checkout).
 * To try it locally, run it in a copy of the project: `CI=true node scripts/build-pages.mjs`.
 */
import { execSync } from "node:child_process";
import { existsSync, rmSync, writeFileSync } from "node:fs";

if (!process.env.CI) {
  console.error("build-pages removes the server-only routes from the working tree. Run it in CI or in a copy of the project (CI=true).");
  process.exit(1);
}

const serverOnly = ["src/app/dashboard", "src/app/signin", "src/app/api", "src/instrumentation.ts"];
for (const path of serverOnly) {
  if (existsSync(path)) rmSync(path, { recursive: true, force: true });
}

writeFileSync(
  "src/website/actions/submit-lead.ts",
  `import type { FormActionState } from "@/lib/actions/form-state";

/** The static website cannot store messages; this stands in for the server action. */
export async function submitLead(_previous: FormActionState, _formData: FormData): Promise<FormActionState> {
  return {
    errors: {},
    message: "This copy of the site cannot send messages. Run Offlineflag yourself (clone the repo and start it with Docker) to use this form.",
  };
}
`,
);

execSync("next build", {
  stdio: "inherit",
  env: { ...process.env, NEXT_PUBLIC_STATIC_SITE: "true" },
});

// Without this file GitHub Pages hides folders that start with an underscore, such as _next.
writeFileSync("out/.nojekyll", "");
console.log("Static website written to out/");
