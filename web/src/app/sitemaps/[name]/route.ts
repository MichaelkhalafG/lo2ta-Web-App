import { sitemapData } from "@/lib/core";
import { fileNames, parseName, urlset } from "@/lib/sitemap";

/** One sitemap file: pages, units or compounds, in Arabic or English (PLAN 5.2 point 3). */
export const revalidate = 300;
export const dynamicParams = false;

export function generateStaticParams() {
  return fileNames().map((name) => ({ name }));
}

export async function GET(_request: Request, { params }: RouteContext<"/sitemaps/[name]">): Promise<Response> {
  const parsed = parseName((await params).name);
  if (!parsed) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(urlset(parsed[0], parsed[1], await sitemapData()), { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
