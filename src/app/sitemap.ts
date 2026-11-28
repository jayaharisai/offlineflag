import type { MetadataRoute } from "next";
import { site } from "@/website/config/site";

// Built once at build time, so it also works on the static GitHub Pages copy.
export const dynamic = "force-static";
import { contentPages, resources, resourceTypes, type ResourceType } from "@/website/data/content";
import { productPages } from "@/website/data/features";
import { solutions } from "@/website/data/solutions";

/** Every public marketing page. The dashboard and sign-in are left out on purpose. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/platform",
    "/solutions",
    "/use-cases",
    "/integrations",
    "/architecture",
    "/contact",
    "/get-started",
    "/docs",
    "/docs/api",
    "/resources",
    ...productPages.map((page) => `/features/${page.slug}`),
    ...solutions.map((solution) => `/solutions/${solution.slug}`),
    ...contentPages.map((page) => `/${page.path}`),
    ...(Object.keys(resourceTypes) as ResourceType[]).flatMap((type) => [`/resources/${type}`, ...resources[type].map((item) => `/resources/${type}/${item.slug}`)]),
  ];
  return paths.map((path) => ({ url: `${site.url}${path}` }));
}
