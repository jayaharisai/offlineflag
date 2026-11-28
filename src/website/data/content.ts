/** Written content for the website. Everything here describes what the product really does. */
export type ResourceType = "help";

export type ResourceItem = { slug: string; title: string; description: string; tag: string; date: string; sample: boolean };

export const resourceTypes: Record<ResourceType, { label: string; singular: string; intro: string }> = {
  help: { label: "Help center", singular: "answer", intro: "Answers to common questions." },
};

const sample = (slug: string, title: string, description: string, tag: string, date: string): ResourceItem => ({ slug, title, description, tag, date, sample: false });

export const resources: Record<ResourceType, ResourceItem[]> = {
  help: [
    sample("create-first-flag", "How do I create my first flag?", "Open Flags, choose Create Flag, give it a name and a key.", "Basics", "2026-01-01"),
    sample("lost-access-key", "I lost my access key", "A key is shown only once. Create a new one and delete the old one.", "Access keys", "2026-01-01"),
    sample("cannot-delete", "Why can't I delete a project?", "Delete the flags, environments and access keys inside it first.", "Basics", "2026-01-01"),
  ],
};

export type ContentPage = {
  path: string;
  title: string;
  description: string;
  eyebrow: string;
  /** Marks legal text that is a template and must be reviewed before use. */
  template?: boolean;
  sections: { heading: string; body: string[] }[];
};

export const contentPages: ContentPage[] = [
  {
    path: "about",
    title: "About us",
    description: "Why Offlineflag exists and what it is for.",
    eyebrow: "Company",
    sections: [
      { heading: "Why we built it", body: ["Releasing a feature should not mean releasing a risk. Offlineflag lets teams separate deploying code from turning features on, so they can ship small and decide later."] },
      { heading: "What we believe", body: ["Changes should be easy to make, easy to undo and easy to explain afterwards. That is why every flag change can be reviewed before it is saved and is recorded in an audit log."] },
      { heading: "The team", body: ["Offlineflag is an open source project. It is built and maintained by its contributors, and anyone can take part."] },
    ],
  },
  {
    path: "open-source",
    title: "Open source",
    description: "Offlineflag is open source: run it yourself, read the code and help improve it.",
    eyebrow: "Open source",
    sections: [
      { heading: "Yours to run", body: ["Offlineflag is open source. You run it on your own servers with your own PostgreSQL and Redis, so your flags and your data stay with you. There is nothing to buy and no plan to choose."] },
      { heading: "Get it running", body: ["Start the databases with Docker Compose, apply the migrations, set the values in the example environment file and start the app. The Documentation page lists every step, and the operations guide in the repository covers production setup, backups and upgrades."] },
      { heading: "Read the code", body: ["Every part of the product is in the repository: the dashboard, the public flag API and the database migrations. If you want to know how a flag is decided, you can read it."] },
      { heading: "Help improve it", body: ["Bug reports, fixes, documentation and ideas are all welcome. Open an issue in the repository to start a conversation before a larger change."] },
    ],
  },
  {
    path: "security",
    title: "Security",
    description: "How Offlineflag protects access keys, sign-ins and your data.",
    eyebrow: "Trust",
    sections: [
      { heading: "Access keys", body: ["A key is shown only once, when it is created. Only a SHA-256 hash and the first few characters are stored, so a key cannot be read back from the database."] },
      { heading: "Sign-in and sessions", body: ["Sign-in attempts are rate limited and recorded. In production the session cookie is HttpOnly, Secure and SameSite=Strict, and changing the admin password or session secret ends every session."] },
      { heading: "Protection in the application", body: ["Inputs are validated on the server, database queries use parameters, responses carry security headers (a content security policy, HSTS and frame protection), and the public API is rate limited per key."] },
      { heading: "Accountability", body: ["Sign-ins, edits, deletes, rollouts and failed attempts are written to an audit log. Secrets are never written to it."] },
      { heading: "What is not available yet", body: ["Single sign-on, role-based access control and independent security certifications are not available. We list them here so you can plan around them."] },
    ],
  },
  {
    path: "status",
    title: "Status",
    description: "Service health for Offlineflag.",
    eyebrow: "Operations",
    sections: [
      { heading: "Current status", body: ["A live status page has not been connected yet. Replace this text with a link to your status provider."] },
      { heading: "Checking your own installation", body: ["If you run Offlineflag yourself, open /api/health on your server. It reports whether the database and Redis are reachable."] },
    ],
  },
  {
    path: "privacy",
    title: "Privacy policy",
    description: "How we handle personal information.",
    eyebrow: "Legal",
    template: true,
    sections: [
      { heading: "Template notice", body: ["This page is a template. Have a qualified legal professional write or review it before the website goes live."] },
      { heading: "What the website collects", body: ["Messages you send through the contact and newsletter forms are stored with your name, email and company so we can reply. The site uses only the cookies it needs to work."] },
      { heading: "Your choices", body: ["Add how people can ask for their information to be removed, who to contact, and how long data is kept."] },
    ],
  },
  {
    path: "terms",
    title: "Terms of service",
    description: "The terms for using Offlineflag.",
    eyebrow: "Legal",
    template: true,
    sections: [
      { heading: "Template notice", body: ["This page is a template. Have a qualified legal professional write or review it before the website goes live."] },
      { heading: "Using the service", body: ["Add your terms: acceptable use, accounts, availability, liability and how either side can end the agreement."] },
    ],
  },
  {
    path: "cookies",
    title: "Cookie policy",
    description: "Which cookies this website uses.",
    eyebrow: "Legal",
    template: true,
    sections: [
      { heading: "Template notice", body: ["This page is a template. Have a qualified legal professional review it before the website goes live."] },
      { heading: "Cookies we use", body: ["Essential: a cookie that remembers your answer in the cookie banner. The signed-in dashboard also uses a session cookie, and the website remembers the announcement bar if you close it."] },
      { heading: "Optional cookies", body: ["None are used today. If analytics or marketing cookies are added, they will respect the choice made in the cookie banner."] },
    ],
  },
];

export const findContentPage = (path: string) => contentPages.find((page) => page.path === path);
