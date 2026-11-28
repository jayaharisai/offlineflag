import type { MetadataRoute } from "next";
import { site } from "@/website/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/signin", "/api"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
