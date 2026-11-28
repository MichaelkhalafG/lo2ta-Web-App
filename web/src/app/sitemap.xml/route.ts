import { sitemapData } from "@/lib/core";
import { sitemapIndex } from "@/lib/sitemap";

/** The sitemap index (PLAN 5.2 point 3): one file per type and language. Rebuilt at most every 5 minutes. */
export const revalidate = 300;

export async function GET(): Promise<Response> {
  return new Response(sitemapIndex(await sitemapData()), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
