import type { MetadataRoute } from "next";
import { site } from "@/website/config/site";

// Built once at build time, so it also works on the static GitHub Pages copy.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/signin", "/api"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
