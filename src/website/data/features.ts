/** The product capabilities. Every statement here describes something the product really does. */
export type VisualKind = "flags" | "rollout" | "environments" | "keys" | "audit";

export type Capability = {
  id: string;
  number: string;
  title: string;
  text: string;
  href: string;
  visual: VisualKind;
};

export const capabilities: Capability[] = [
  { id: "flags", number: "01", title: "Feature flags for every kind of value", text: "Create flags that give true or false, text, numbers or JSON. Search them, tag them, and switch them on or off from one list.", href: "/features/feature-flags", visual: "flags" },
  { id: "rollout", number: "02", title: "Roll out to a percentage, or to the right people", text: "Release to 5% of users, then 25%, then everyone. Add rules to target by country, plan or any attribute your app sends.", href: "/features/targeting-and-rollouts", visual: "rollout" },
  { id: "environments", number: "03", title: "Every environment, side by side", text: "A flag can be on in staging and off in production. Choose which environments to see and change each one on its own.", href: "/features/environments", visual: "environments" },
  { id: "keys", number: "04", title: "Read flags from any language", text: "Create an access key and call one HTTP endpoint. Keys are shown once and stored only as a hash, and you can see when each was last used.", href: "/features/access-keys-and-api", visual: "keys" },
  { id: "audit", number: "05", title: "A record of every change", text: "See who changed what, and when. Sign-ins, edits, deletes and rollouts are all recorded.", href: "/features/audit-log", visual: "audit" },
];

export type ProductPage = {
  slug: string;
  name: string;
  hero: { eyebrow: string; title: string; text: string };
  visual: VisualKind;
  explanation: string;
  problem: { problem: string; solution: string };
  capabilities: { title: string; text: string }[];
  workflow: { title: string; text: string }[];
  /** How the feature is used day to day, what it improves, and why it matters. No implementation details. */
  inProduction: { how: string; helps: string; matters: string };
  useCases: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  related: string[];
};

export const productPages: ProductPage[] = [
  {
    slug: "feature-flags",
    name: "Feature flags",
    hero: { eyebrow: "Platform · Feature flags", title: "A switch for every feature.", text: "Create flags, give them values, and control them without a deploy." },
    visual: "flags",
    explanation: "A feature flag is an on/off switch for a feature. You set it in Offlineflag; your app just asks for the answer.",
    problem: { problem: "Shipping code and releasing a feature happen together, so every release is a risk.", solution: "Code ships turned off. You choose when, and for whom, it goes live." },
    capabilities: [
      { title: "Four kinds of value", text: "True/false, text, numbers or JSON, with two or more values for the non-boolean kinds." },
      { title: "Search and tags", text: "Find a flag by name, key, description, maintainer or tag; the list is paged on the server." },
      { title: "Edit in place", text: "Change a flag's name, description, tags and maintainer; changes save by themselves." },
      { title: "A master switch", text: "Turn a flag off everywhere with one control." },
    ],
    workflow: [
      { title: "Create", text: "Give the flag a name and a key. The key stays fixed." },
      { title: "Choose values", text: "Pick true/false, text, number or JSON." },
      { title: "Switch on", text: "Turn the flag on and set it per environment." },
      { title: "Clean up", text: "Delete a flag when its work is done." },
    ],
    inProduction: {
      how: "Merge unfinished work behind a flag and ship it turned off. When the team is ready, switch it on from the dashboard. No new deploy is needed.",
      helps: "Releases become small and calm. If a feature misbehaves, one switch turns it off before most people notice.",
      matters: "Deploying code and launching a feature stop being the same risky moment.",
    },
    useCases: [
      { title: "Hide unfinished work", text: "Merge code early, keep it off until it is ready." },
      { title: "Kill switch", text: "Turn off a risky feature if something goes wrong." },
      { title: "Configuration", text: "Change text, numbers or JSON values without a release." },
    ],
    faqs: [
      { question: "What can a flag's value be?", answer: "True or false, a piece of text, a number, or JSON." },
      { question: "Can I change a flag's key?", answer: "No. The key is fixed once the flag is created, so apps never lose track of it." },
      { question: "Do I need to deploy to change a flag?", answer: "No. Your app reads the current value, so a change applies the next time it reads its flags." },
    ],
    related: ["targeting-and-rollouts", "environments"],
  },
  {
    slug: "targeting-and-rollouts",
    name: "Targeting & rollouts",
    hero: { eyebrow: "Platform · Targeting", title: "Release to the right users, at the right pace.", text: "Roll out by percentage, target with rules, review every change before it goes live." },
    visual: "rollout",
    explanation: "Set a flag's status, rollout percentage and rules for each environment.",
    problem: { problem: "Giving a new feature to everyone at once means every bug reaches every user.", solution: "Start with a small share of users, watch, and raise the percentage only while things look healthy." },
    capabilities: [
      { title: "Percentage rollout", text: "A share of users from 0% to 100%. The same user always gets the same answer." },
      { title: "Targeting rules", text: "Match on any attribute with is, is not, contains, starts with, ends with, is one of, or is not one of." },
      { title: "Review & Save", text: "See exactly what will change in each environment before saving." },
      { title: "Release", text: "Turn an environment fully on in one click, after a confirmation." },
    ],
    workflow: [
      { title: "Pick an environment", text: "Each environment has its own settings." },
      { title: "Set status and rollout", text: "Switch on and choose a percentage." },
      { title: "Add rules", text: "Optionally target specific users." },
      { title: "Review & Save", text: "Check the list of changes and save." },
    ],
    inProduction: {
      how: "Start with 5% of users or a group such as beta testers, watch how it behaves, then raise the percentage step by step.",
      helps: "A problem reaches a few people instead of everyone, and rules keep each audience on the right version.",
      matters: "Gradual release is how teams launch safely without slowing down.",
    },
    useCases: [
      { title: "Gradual rollout", text: "5%, then 25%, then 100%." },
      { title: "Beta programmes", text: "Rules for a list of users or a plan." },
      { title: "Regional launches", text: "Turn a feature on for one country first." },
    ],
    faqs: [
      { question: "What does 50% mean?", answer: "Half of your users get the new value and half keep the old one. A user stays on the same side every time." },
      { question: "Which wins, a rule or the percentage?", answer: "Rules are checked first, top to bottom, and the first match decides. The percentage applies to everyone else." },
    ],
    related: ["feature-flags", "audit-log"],
  },
  {
    slug: "environments",
    name: "Environments",
    hero: { eyebrow: "Platform · Environments", title: "Development to production, in one view.", text: "Control a flag separately in every stage of your project." },
    visual: "environments",
    explanation: "Every flag has its own state in each environment, such as development, staging and production.",
    problem: { problem: "Settings scattered across config files drift apart, and no one knows what is live where.", solution: "See every environment as a column and change each one deliberately." },
    capabilities: [
      { title: "Per-project environments", text: "Create the stages you use, each with a colour and a key." },
      { title: "Choose your columns", text: "Show the environments you care about; your choice is remembered per project." },
      { title: "Independent settings", text: "On in staging, off in production." },
      { title: "Safe changes", text: "An environment cannot be deleted while it holds things you still need." },
    ],
    workflow: [
      { title: "Create environments", text: "Add development, staging, production or your own." },
      { title: "Set each flag", text: "Choose status, rollout and rules per environment." },
      { title: "Promote", text: "When ready, release in the next stage." },
    ],
    inProduction: {
      how: "Try a change in development and staging, check it there, then turn it on in production on its own schedule.",
      helps: "Each stage has its own settings, so a test value never leaks into production by accident.",
      matters: "Everyone can see what is live where, which ends the \u201cit worked in staging\u201d surprises.",
    },
    useCases: [
      { title: "Test before release", text: "Turn a feature on in staging first." },
      { title: "Per-customer stages", text: "Add environments for special cases." },
    ],
    faqs: [
      { question: "How many environments can I have?", answer: "Create as many as you need for a project, within the limits in the documentation." },
      { question: "Can I rename an environment?", answer: "Yes. Its key stays the same, so your app keeps working." },
    ],
    related: ["feature-flags", "access-keys-and-api"],
  },
  {
    slug: "access-keys-and-api",
    name: "Access keys & API",
    hero: { eyebrow: "Developers · API", title: "One request. Every flag.", text: "Connect any app with an access key and a single HTTP endpoint." },
    visual: "keys",
    explanation: "Your app sends an access key and gets back the project's flags.",
    problem: { problem: "Connecting a new app should not need a heavy library or a long setup.", solution: "A plain HTTP API and short helpers you can read, in the language you already use." },
    capabilities: [
      { title: "Keys shown once", text: "A key is displayed when created and never again. Only a hash is stored." },
      { title: "Last used", text: "See when each key was last used, to spot unused or unexpected keys." },
      { title: "Rate limited", text: "The API limits requests per key to protect the service." },
      { title: "14 guides", text: "Server, web and mobile guides with working helpers." },
    ],
    workflow: [
      { title: "Create a key", text: "In Settings, for your project." },
      { title: "Store it safely", text: "Put it in your server's environment." },
      { title: "Request flags", text: "Call GET /api/sdk/v1/flags." },
      { title: "Decide", text: "Apply status, rules and rollout for the user." },
    ],
    inProduction: {
      how: "Create a key for a project and give it to your app. The app asks for its flags when it starts or whenever it needs them.",
      helps: "It works from any language, and a lost key is easy to replace: delete it and create a new one.",
      matters: "Your app always follows the dashboard, so changing a flag really changes production.",
    },
    useCases: [
      { title: "Backend services", text: "Read flags from your server." },
      { title: "Web and mobile", text: "Ask your own server for the decision; never ship a key in an app." },
    ],
    faqs: [
      { question: "Is there an SDK package?", answer: "Not yet. Each guide includes a short helper written for that language that calls the HTTP API." },
      { question: "What if I lose a key?", answer: "It cannot be shown again. Create a new key and delete the old one." },
    ],
    related: ["environments", "audit-log"],
  },
  {
    slug: "audit-log",
    name: "Audit log",
    hero: { eyebrow: "Platform · Governance", title: "Know who changed what.", text: "Every important action is recorded, with who did it and when." },
    visual: "audit",
    explanation: "Every change is recorded and searchable.",
    problem: { problem: "When something changes in production, the first question is who and when.", solution: "The audit log answers it in seconds." },
    capabilities: [
      { title: "Searchable", text: "Filter by person, action or item." },
      { title: "Complete", text: "Includes failed sign-ins and rate-limit hits." },
      { title: "Safe by design", text: "Secrets such as access keys are never written to it." },
    ],
    workflow: [
      { title: "Something changes", text: "A person edits a flag or a setting." },
      { title: "It is recorded", text: "The action, the item and the time are saved." },
      { title: "You review", text: "Open Settings, then the audit log, and search." },
    ],
    inProduction: {
      how: "Open the log to see who changed which flag, in which environment, and when. Search by name or person.",
      helps: "After an incident you can trace what changed just before it, in minutes instead of hours.",
      matters: "A clear record lets teams move fast, because every change is accountable.",
    },
    useCases: [
      { title: "Incident review", text: "Find what changed before a problem." },
      { title: "Accountability", text: "Show who released a feature." },
    ],
    faqs: [
      { question: "How long are events kept?", answer: "They stay in your database until you remove them." },
      { question: "Can I export the log?", answer: "It is a table in PostgreSQL, so you can query or export it with standard tools." },
    ],
    related: ["targeting-and-rollouts", "feature-flags"],
  },
];

export const findProductPage = (slug: string) => productPages.find((page) => page.slug === slug);
