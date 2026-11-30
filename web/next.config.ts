import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { securityHeaders } from "./src/lib/securityHeaders.ts";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Pages use ISR (handover 2.2). Cache Components stay off until decided separately.
  poweredByHeader: false,
  // Metadata (title, description, canonical, hreflang, Open Graph) always in the head of the server HTML, for every
  // visitor: Next streams it into the body for user agents it does not know as bots, and many crawlers read only
  // the raw HTML (handover 5.1; phase 8.4 crawl).
  htmlLimitedBots: /.*/,
  async headers() {
    const production = process.env.NODE_ENV === "production";
    // The seller's private files (/api/seller/...) carry core's sandbox policy through the site (L4): this rule leaves
    // them without a policy of its own; every other path gets the frame-ancestors policy as before.
    return [
      { source: "/((?!api/seller/).*)", headers: securityHeaders(production) },
      { source: "/api/seller/:path*", headers: securityHeaders(production, { policy: false }) },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
