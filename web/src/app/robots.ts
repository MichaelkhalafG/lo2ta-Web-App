import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

/**
 * robots.txt (PLAN 5.2 point 4): everything may be crawled except the site's own API; no prefix rules that could catch
 * a public page. Filtered and private pages say noindex in the page itself (H2), so they are not blocked here, or
 * a search engine could not read it. Before launch every page says noindex (H1).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
