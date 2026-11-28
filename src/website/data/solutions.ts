export type Solution = {
  slug: string;
  group: "problem" | "team";
  title: string;
  hero: string;
  audience: string;
  challenges: string[];
  overview: string;
  capabilities: { title: string; text: string }[];
  workflow: { title: string; text: string }[];
  outcomes: string[];
  related: string[];
};

export const solutions: Solution[] = [
  {
    slug: "progressive-delivery",
    group: "problem",
    title: "Progressive delivery",
    hero: "Release to a few users first, then more, as confidence grows.",
    audience: "Teams that want to limit the impact of a bad release.",
    challenges: ["A new feature reaches everyone at once.", "Problems are found by customers, not by you.", "A release cannot be paused halfway."],
    overview: "Set a rollout percentage per environment and raise it step by step. The same user stays on the same side, so nobody flips between old and new.",
    capabilities: [
      { title: "Percentage rollout", text: "From 0% to 100% per environment." },
      { title: "Review & Save", text: "Check every change before it goes live." },
      { title: "Release", text: "Go to 100% in one confirmed click." },
    ],
    workflow: [{ title: "Ship the code off", text: "Deploy with the flag off." }, { title: "Start small", text: "Switch on at a low percentage." }, { title: "Watch", text: "Check your app's own monitoring." }, { title: "Raise", text: "Increase the percentage, or release." }],
    outcomes: ["Fewer users affected by a problem.", "Releases that can be paused at any step.", "A calmer release day."],
    related: ["targeting-and-rollouts", "feature-flags"],
  },
  {
    slug: "instant-rollback",
    group: "problem",
    title: "Instant rollback",
    hero: "Turn a problem off in seconds, without a new deploy.",
    audience: "Teams on call for production.",
    challenges: ["A fix needs a build, a review and a deploy.", "Every minute of a bad release costs trust."],
    overview: "Switch the flag, or one environment, off. Apps pick up the change the next time they read their flags.",
    capabilities: [{ title: "Master switch", text: "Off everywhere with one control." }, { title: "Per-environment off", text: "Turn off only production." }, { title: "Audit log", text: "See who turned what off." }],
    workflow: [{ title: "Notice", text: "Something is wrong." }, { title: "Switch off", text: "Turn the flag or environment off." }, { title: "Confirm", text: "Your app reads the change." }, { title: "Investigate", text: "Fix with the pressure off." }],
    outcomes: ["A short path from problem to relief.", "Less pressure to rush a fix."],
    related: ["feature-flags", "audit-log"],
  },
  {
    slug: "targeted-releases",
    group: "problem",
    title: "Targeted releases",
    hero: "Show a feature to exactly the people it is meant for.",
    audience: "Product teams running betas and regional launches.",
    challenges: ["Beta testers need access before everyone.", "Some features are for one plan or country."],
    overview: "Rules match on any attribute your app sends, such as country or plan. The first matching rule decides the value.",
    capabilities: [{ title: "Rules", text: "Seven operators including is one of." }, { title: "Ordered", text: "First match wins; reorder as needed." }, { title: "Rollout fallback", text: "A percentage for everyone else." }],
    workflow: [{ title: "Decide the group", text: "For example plan is pro." }, { title: "Add a rule", text: "Attribute, operator and values." }, { title: "Save", text: "Review & Save." }],
    outcomes: ["Betas without a separate build.", "Launches that follow your plan or region."],
    related: ["targeting-and-rollouts"],
  },
  {
    slug: "multi-environment-control",
    group: "problem",
    title: "Multi-environment control",
    hero: "One flag, every stage, set separately.",
    audience: "Teams with development, staging and production.",
    challenges: ["Settings drift between stages.", "No one knows what is live where."],
    overview: "Each environment has its own status, rollout and rules, shown side by side in the flags list.",
    capabilities: [{ title: "Environment columns", text: "See the stages you care about." }, { title: "Independent state", text: "On in staging, off in production." }, { title: "Remembered layout", text: "Your columns stay as you left them." }],
    workflow: [{ title: "Create environments", text: "Add your stages." }, { title: "Set each flag", text: "Per environment." }, { title: "Promote", text: "Release in the next stage." }],
    outcomes: ["One place to check what is on where.", "Safer promotion between stages."],
    related: ["environments"],
  },
  {
    slug: "engineering-teams",
    group: "team",
    title: "Engineering teams",
    hero: "Merge small and often. Decide later when it goes live.",
    audience: "Developers and platform engineers.",
    challenges: ["Long-lived branches.", "Big, risky releases."],
    overview: "Keep unfinished work in the main branch behind a flag, and read flags from any language with one HTTP request.",
    capabilities: [{ title: "HTTP API", text: "One endpoint, an access key." }, { title: "14 guides", text: "Server, web and mobile." }, { title: "Setup check", text: "See when your app connects." }],
    workflow: [{ title: "Create a key", text: "In Settings." }, { title: "Follow the guide", text: "Pick your language." }, { title: "Ship behind a flag", text: "Release when ready." }],
    outcomes: ["Smaller changes.", "Code that deploys without being released."],
    related: ["access-keys-and-api", "feature-flags"],
  },
  {
    slug: "product-teams",
    group: "team",
    title: "Product teams",
    hero: "Decide when a feature goes live, without waiting for a release.",
    audience: "Product managers and owners.",
    challenges: ["Launch timing tied to release schedules.", "No clear view of what is live."],
    overview: "Switch features on in the dashboard, roll them out to a share of users, and read the audit log to see what changed.",
    capabilities: [{ title: "Dashboard control", text: "No code needed to change a flag." }, { title: "Tags and owners", text: "Maintainer and tags on every flag." }, { title: "Audit log", text: "Who did what, when." }],
    workflow: [{ title: "Agree the plan", text: "Who gets it, and when." }, { title: "Set it up", text: "Rollout and rules." }, { title: "Review", text: "Check the change list and save." }],
    outcomes: ["Launches on your schedule.", "A shared record of changes."],
    related: ["targeting-and-rollouts", "audit-log"],
  },
];

export const findSolution = (slug: string) => solutions.find((solution) => solution.slug === slug);

export const useCases = [
  { title: "Hide unfinished work", text: "Merge code early and keep it off until it is ready." },
  { title: "Gradual rollouts", text: "5%, then 25%, then 100%." },
  { title: "Kill switches", text: "Turn off a risky feature quickly." },
  { title: "Beta programmes", text: "Rules for a list of users or a plan." },
  { title: "Regional launches", text: "Turn a feature on for one country first." },
  { title: "Configuration without a deploy", text: "Change text, numbers or JSON values." },
];
