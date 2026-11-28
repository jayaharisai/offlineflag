/**
 * Product configuration for the marketing website. Change a value here and it changes everywhere
 * (navigation, hero, metadata, footer). Anything the product does not offer yet must not be claimed
 * in the copy; use a clearly marked placeholder instead.
 */
export const site = {
  name: "Offlineflag",
  category: "Feature flag platform",
  tagline: "Ship with control. Release without fear.",
  description:
    "Offlineflag is a feature flag platform. Switch features on or off, roll them out to a percentage of users, target specific users, and see who changed what.",
  audience: "Engineering and product teams that ship software",
  problem: "Releasing a feature should not mean releasing a risk.",
  /** The public address, used for canonical links and the sitemap. Set NEXT_PUBLIC_SITE_URL in production. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Where the primary buttons go. */
  cta: {
    primary: { label: "Get Started", href: "/get-started" },
    docs: { label: "Read the Docs", href: "/docs" },
    openSource: { label: "Open source", href: "/open-source" },
    secondary: { label: "Explore Platform", href: "/platform" },
    signIn: { label: "Sign In", href: "/signin" },
  },
  /** Social profiles. Only the ones filled in are shown, so nothing links nowhere. */
  social: [] as { label: string; href: string }[],
  contactEmail: "",
} as const;

export type SiteLink = { label: string; href: string };
