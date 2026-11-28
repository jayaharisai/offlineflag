import type { SiteLink } from "../config/site";

export const footerColumns: { heading: string; links: SiteLink[] }[] = [
  {
    heading: "Platform",
    links: [
      { label: "Overview", href: "/platform" },
      { label: "Feature flags", href: "/features/feature-flags" },
      { label: "Targeting & rollouts", href: "/features/targeting-and-rollouts" },
      { label: "Environments", href: "/features/environments" },
      { label: "Access keys & API", href: "/features/access-keys-and-api" },
      { label: "Audit log", href: "/features/audit-log" },
    ],
  },
  {
    heading: "Solutions",
    links: [
      { label: "Progressive delivery", href: "/solutions/progressive-delivery" },
      { label: "Instant rollback", href: "/solutions/instant-rollback" },
      { label: "Targeted releases", href: "/solutions/targeted-releases" },
      { label: "Use cases", href: "/use-cases" },
    ],
  },
  {
    heading: "Developers",
    links: [
      { label: "Documentation", href: "/docs" },
      { label: "API reference", href: "/docs/api" },
      { label: "Integrations", href: "/integrations" },
      { label: "Architecture", href: "/architecture" },
      { label: "Help center", href: "/resources/help" },
      { label: "Status", href: "/status" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Open source", href: "/open-source" },
      { label: "Security", href: "/security" },
      { label: "Sign in", href: "/signin" },
    ],
  },
];

export const legalLinks: SiteLink[] = [
  { label: "Privacy policy", href: "/privacy" },
  { label: "Terms of service", href: "/terms" },
  { label: "Cookie policy", href: "/cookies" },
];
