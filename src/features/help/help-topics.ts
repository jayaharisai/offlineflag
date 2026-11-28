/** The sections of the help page, in order, and the flat list of topics the search looks through. */
export const helpSections = [
  { id: "overview", label: "What is Offlineflag?" },
  { id: "why", label: "Why use feature flags" },
  { id: "get-started", label: "Get started" },
  { id: "concepts", label: "Core concepts" },
  { id: "features", label: "Features" },
  { id: "guides", label: "How-to guides" },
  { id: "sdk", label: "Use flags in your app" },
  { id: "faq", label: "Troubleshooting" },
] as const;

export type HelpSectionId = (typeof helpSections)[number]["id"];

export type HelpTopic = {
  /** The id of the element on the page this topic scrolls to. */
  id: string;
  section: HelpSectionId;
  title: string;
  summary: string;
  keywords: string;
};

export const sectionLabel = (id: HelpSectionId) => helpSections.find((section) => section.id === id)?.label ?? "";

export const helpTopics: HelpTopic[] = [
  { id: "overview", section: "overview", title: "What is Offlineflag?", summary: "A place to switch features on or off, or show them to some users, without deploying code.", keywords: "product about introduction feature flag toggle" },
  { id: "why", section: "why", title: "Why use feature flags", summary: "Release safely, roll back in seconds, roll out gradually and target the right users.", keywords: "benefits reasons safe release rollback" },
  { id: "step-account", section: "get-started", title: "1. Create an account", summary: "An account is your company or team. Everything else lives inside it.", keywords: "onboarding first start company team" },
  { id: "step-project", section: "get-started", title: "2. Create a project", summary: "A project is one product or app, with its own environments, flags and keys.", keywords: "onboarding app product" },
  { id: "step-environment", section: "get-started", title: "3. Add environments", summary: "Environments are stages such as Development, Staging and Production.", keywords: "development staging production stage" },
  { id: "step-flag", section: "get-started", title: "4. Create a flag", summary: "Give it a name and a key, and choose true/false, text, number or JSON values.", keywords: "new flag variants variation" },
  { id: "step-turn-on", section: "get-started", title: "5. Turn it on", summary: "Switch the flag on, then set each environment's status and rollout in the Targeting tab.", keywords: "enable status targeting rollout review save" },
  { id: "step-key", section: "get-started", title: "6. Create an access key", summary: "Your app uses a key to read flags. It is shown once, so copy it right away.", keywords: "api token secret" },
  { id: "step-app", section: "get-started", title: "7. Read flags in your app", summary: "Call the HTTP API with the key, or follow the setup guide for your language.", keywords: "sdk integration code install" },
  { id: "concept-account", section: "concepts", title: "Account", summary: "Your company or team; it holds projects.", keywords: "workspace organization" },
  { id: "concept-project", section: "concepts", title: "Project", summary: "One product or app; it holds environments, flags and access keys.", keywords: "app product" },
  { id: "concept-environment", section: "concepts", title: "Environment", summary: "A stage of your project. A flag can be on in one and off in another.", keywords: "development staging production" },
  { id: "concept-flag", section: "concepts", title: "Flag", summary: "A switch in your code with a key, a name and the values it can give.", keywords: "feature toggle switch key" },
  { id: "concept-variation", section: "concepts", title: "Variation", summary: "A value a flag can serve: true/false, text, a number or JSON.", keywords: "boolean string number json value variant" },
  { id: "concept-status", section: "concepts", title: "Status", summary: "The master switch of a flag. Off means off everywhere.", keywords: "on off enabled disabled" },
  { id: "concept-rollout", section: "concepts", title: "Rollout percentage", summary: "The share of users who get the new value, from 0% to 100%.", keywords: "percent gradual traffic 50 canary" },
  { id: "concept-rule", section: "concepts", title: "Targeting rule", summary: "Picks specific users, for example country is India, and says what they get.", keywords: "target attribute segment condition" },
  { id: "concept-key", section: "concepts", title: "Access key", summary: "The secret your app uses to read a project's flags.", keywords: "api token secret" },
  { id: "concept-audit", section: "concepts", title: "Audit log", summary: "A record of who changed what, and when.", keywords: "history activity changes" },
  { id: "feature-list", section: "features", title: "The flags list", summary: "Search, page through flags, and choose which environments to show.", keywords: "search table columns environments" },
  { id: "feature-details", section: "features", title: "Flag details and controls", summary: "Edit a flag, see its details, switch its status or delete it.", keywords: "edit tags maintainer description side panel" },
  { id: "feature-targeting", section: "features", title: "Targeting, Review & Save and Release", summary: "Set status, rollout and rules per environment, review changes, release in one click.", keywords: "percentage rules release save" },
  { id: "feature-keys", section: "features", title: "Access keys", summary: "Create keys per project, see when each was last used, edit or delete them.", keywords: "last used revoke" },
  { id: "feature-audit", section: "features", title: "Audit log", summary: "See every change with who made it and when.", keywords: "history search" },
  { id: "feature-safe", section: "features", title: "Safe deleting", summary: "You type the name to confirm, and nothing is deleted while it still holds other things.", keywords: "delete confirm protect" },
  { id: "guide-gradual", section: "guides", title: "Roll out a feature gradually", summary: "Start small, watch for problems, then raise the percentage.", keywords: "percentage canary 5 25 50" },
  { id: "guide-rules", section: "guides", title: "Show a feature to certain users only", summary: "Use a targeting rule such as plan is pro or country is IN.", keywords: "rules attribute beta testers" },
  { id: "guide-release", section: "guides", title: "Release to everyone", summary: "Use Release to turn an environment fully on after a confirm.", keywords: "100 percent launch" },
  { id: "guide-rollback", section: "guides", title: "Roll back a problem", summary: "Turn the environment or the flag off; apps follow within moments.", keywords: "undo kill switch disable" },
  { id: "guide-tags", section: "guides", title: "Organise flags with tags", summary: "Add tags such as checkout or beta, then search by them.", keywords: "labels group find" },
  { id: "guide-rotate", section: "guides", title: "Replace an access key", summary: "Create a new key, switch your app to it, then delete the old one.", keywords: "rotate leaked secret" },
  { id: "guide-audit", section: "guides", title: "Find out who changed something", summary: "Open Settings, then Audit log, and search.", keywords: "history who when" },
  { id: "sdk-request", section: "sdk", title: "The API request", summary: "GET /api/sdk/v1/flags with your access key.", keywords: "curl http endpoint bearer" },
  { id: "sdk-decision", section: "sdk", title: "How a flag is decided", summary: "Flag off, then environment off, then rules, then the rollout percentage.", keywords: "evaluate order percentage bucket" },
  { id: "sdk-example", section: "sdk", title: "A ready-made helper", summary: "A short JavaScript helper that applies those steps for one user.", keywords: "code example node isOn" },
  { id: "faq-create-flag", section: "faq", title: "Create Flag is greyed out", summary: "You need an account and a project selected in the sidebar.", keywords: "disabled button" },
  { id: "faq-targeting-off", section: "faq", title: "Targeting says the flag is off", summary: "Turn on the status in the Controls tab of the side panel.", keywords: "controls status" },
  { id: "faq-lost-key", section: "faq", title: "I lost my access key", summary: "It cannot be shown again. Create a new one and delete the old one.", keywords: "forgot secret" },
  { id: "faq-delete", section: "faq", title: "I cannot delete an account or project", summary: "Delete what is inside it first: flags, keys, environments, projects.", keywords: "blocked still has" },
  { id: "faq-columns", section: "faq", title: "No environment columns in the flags list", summary: "Add them with the + button in the table header; they are remembered.", keywords: "plus picker table" },
  { id: "faq-limits", section: "faq", title: "Too many requests or sign-in attempts", summary: "There are limits to protect the service; wait a little and try again.", keywords: "rate limit locked" },
  { id: "faq-password", section: "faq", title: "How do I change my password or email?", summary: "Sign-in is set in the server settings, not in the app.", keywords: "profile credentials admin" },
];
