import type { SiteLink } from "../config/site";

export type MegaMenuLink = SiteLink & { description: string };

export type MegaMenuGroup = { heading: string; links: MegaMenuLink[] };

export type MegaMenu = {
  /** What the dropdown is about, shown at its top. */
  heading: string;
  description: string;
  groups: MegaMenuGroup[];
  featured: { eyebrow: string; title: string; text: string; href: string; cta: string };
};

export type NavItem = { id: string; label: string; href: string; menu?: MegaMenu };

export const navigation: NavItem[] = [
  {
    id: "platform",
    label: "Platform",
    href: "/platform",
    menu: {
      heading: "Platform",
      description: "Everything you need to release features safely.",
      groups: [
        {
          heading: "Capabilities",
          links: [
            { label: "Feature flags", href: "/features/feature-flags", description: "True/false, text, number and JSON values." },
            { label: "Targeting & rollouts", href: "/features/targeting-and-rollouts", description: "Percentages and rules per environment." },
            { label: "Environments", href: "/features/environments", description: "Development, staging and production side by side." },
            { label: "Access keys & API", href: "/features/access-keys-and-api", description: "Read flags from any language." },
            { label: "Audit log", href: "/features/audit-log", description: "Who changed what, and when." },
          ],
        },
        {
          heading: "Explore",
          links: [
            { label: "Platform overview", href: "/platform", description: "How the pieces fit together." },
            { label: "Architecture", href: "/architecture", description: "How flags are stored and delivered." },
            { label: "Integrations", href: "/integrations", description: "Languages and frameworks." },
            { label: "Security", href: "/security", description: "How keys and access are protected." },
          ],
        },
      ],
      featured: { eyebrow: "New here?", title: "See the platform in action", text: "Try the interactive preview on the home page.", href: "/#demo", cta: "Open the preview" },
    },
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "/solutions",
    menu: {
      heading: "Solutions",
      description: "Match Offlineflag to the problem you are solving.",
      groups: [
        {
          heading: "By problem",
          links: [
            { label: "Progressive delivery", href: "/solutions/progressive-delivery", description: "Release to a few users, then more." },
            { label: "Instant rollback", href: "/solutions/instant-rollback", description: "Turn a problem off in seconds." },
            { label: "Targeted releases", href: "/solutions/targeted-releases", description: "Show features to the right users." },
            { label: "Multi-environment control", href: "/solutions/multi-environment-control", description: "One flag, every stage." },
          ],
        },
        {
          heading: "By team",
          links: [
            { label: "Engineering teams", href: "/solutions/engineering-teams", description: "Ship small and often." },
            { label: "Product teams", href: "/solutions/product-teams", description: "Decide when a feature goes live." },
            { label: "Use cases", href: "/use-cases", description: "Common ways teams use flags." },
          ],
        },
      ],
      featured: { eyebrow: "Use cases", title: "How teams use feature flags", text: "Gradual rollouts, kill switches, beta programmes and more.", href: "/use-cases", cta: "See use cases" },
    },
  },
  {
    id: "developers",
    label: "Developers",
    href: "/docs",
    menu: {
      heading: "Developers",
      description: "Everything you need to connect an app.",
      groups: [
        {
          heading: "Build",
          links: [
            { label: "Documentation", href: "/docs", description: "Concepts, quick start and API." },
            { label: "API reference", href: "/docs/api", description: "Every endpoint, with examples." },
            { label: "Language guides", href: "/integrations", description: "14 languages and frameworks." },
          ],
        },
        {
          heading: "Operate",
          links: [
            { label: "Architecture", href: "/architecture", description: "How it works under the hood." },
            { label: "Help center", href: "/resources/help", description: "Answers to common questions." },
            { label: "Status", href: "/status", description: "Service health." },
          ],
        },
      ],
      featured: { eyebrow: "Developers", title: "One request, every flag", text: "Read, evaluate and audit flags with one access key.", href: "/docs/api", cta: "See the API" },
    },
  },
  { id: "open-source", label: "Open source", href: "/open-source" },
];
