import { networkInterfaces } from "node:os";
import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy. Next.js needs inline scripts and styles without a per-request nonce, so
 * those are allowed from this site only; everything else (other origins, frames, plugins) is not.
 * `unsafe-eval` and websockets are only for the development server's hot reload.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${isDevelopment ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  // Tells browsers to use HTTPS only; sent in production, where the site is served over HTTPS.
  ...(isDevelopment
    ? []
    : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]),
];

/**
 * This computer's own network addresses (such as 192.168.0.4), so a phone or tablet on the same Wi-Fi
 * can open the dev server at http://<address>:3000. Without them Next.js blocks the dev scripts for
 * that address and the page never becomes interactive (menus and buttons do nothing). Development only;
 * read at start-up, so restart `pnpm dev` after changing networks.
 */
const localNetworkAddresses = isDevelopment
  ? Object.values(networkInterfaces())
      .flat()
      .filter((address) => address && address.family === "IPv4" && !address.internal)
      .map((address) => address!.address)
  : [];

/**
 * The public website on GitHub Pages is a static export (see scripts/build-pages.mjs): no server, so
 * no headers, no image optimisation, and it lives under the repository's path (NEXT_PUBLIC_BASE_PATH).
 */
const isStaticSite = process.env.NEXT_PUBLIC_STATIC_SITE === "true";

const staticSiteConfig: NextConfig = {
  output: "export",
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

const nextConfig: NextConfig = isStaticSite ? staticSiteConfig : {
  allowedDevOrigins: localNetworkAddresses,
  // A small self-contained server for Docker (see the Dockerfile).
  output: "standalone",
  // Do not advertise the framework in every response.
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Responses with account data must never be stored by a browser or shared cache.
      { source: "/dashboard/:path*", headers: [{ key: "Cache-Control", value: "no-store" }] },
    ];
  },
};

export default nextConfig;
