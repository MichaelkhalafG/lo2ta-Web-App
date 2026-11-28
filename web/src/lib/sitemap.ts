import { hreflang, routing, type Locale } from "../i18n/routing.ts";
import { localizedPath, siteUrl } from "./seo.ts";

/*
 * Sitemaps (PLAN 5.2 point 3, phase 8.4): an index at /sitemap.xml and one file per type and language
 * (/sitemaps/pages-ar.xml, units-en.xml, ...). Each entry carries its alternates (hreflang) and, for units and
 * compounds, the real date of its last change; unit entries list their public listing photos (handover 5.1).
 * Static pages carry no date: none is invented. Only pages a visitor can open and a search engine may index.
 */

/** The indexable static pages (private, sign-in and selling pages are never listed). */
export const STATIC_PAGES = ["/", "/opportunities", "/compounds", "/calculator", "/how-it-works", "/faq", "/about", "/buyers", "/sell", "/developers", "/reports", "/contact", "/privacy", "/terms"] as const;

export const KINDS = ["pages", "units", "compounds"] as const;
export type SitemapKind = (typeof KINDS)[number];

export type SitemapData = {
  units: { slug: string; updated_at: string | null; images: string[] }[];
  compounds: { slug: string; updated_at: string; units: number }[];
};

export function xmlEscape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

/** "units-en.xml" → ["units", "en"]; anything else → null. */
export function parseName(name: string): [SitemapKind, Locale] | null {
  const match = /^(pages|units|compounds)-(ar|en)\.xml$/.exec(name);

  return match ? [match[1] as SitemapKind, match[2] as Locale] : null;
}

export function fileNames(): string[] {
  return KINDS.flatMap((kind) => routing.locales.map((locale) => `${kind}-${locale}.xml`));
}

function entry(path: string, locale: Locale, lastmod: string | null, images: string[]): string {
  const alternates = [...routing.locales.map((l) => [hreflang[l], localizedPath(path, l)] as const), ["x-default", localizedPath(path, routing.defaultLocale)] as const]
    .map(([lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${xmlEscape(siteUrl() + href)}"/>`)
    .join("");
  const date = lastmod ? `<lastmod>${xmlEscape(lastmod)}</lastmod>` : "";
  const pictures = images.map((src) => `<image:image><image:loc>${xmlEscape(src)}</image:loc></image:image>`).join("");

  return `<url><loc>${xmlEscape(siteUrl() + localizedPath(path, locale))}</loc>${alternates}${date}${pictures}</url>`;
}

/** One sitemap file: the entries of one kind in one language. */
export function urlset(kind: SitemapKind, locale: Locale, data: SitemapData): string {
  const entries =
    kind === "pages"
      ? STATIC_PAGES.map((path) => entry(path, locale, null, []))
      : kind === "units"
        ? data.units.map((u) => entry(`/units/${u.slug}`, locale, u.updated_at, u.images))
        : data.compounds.filter((c) => c.units > 0).map((c) => entry(`/compounds/${c.slug}`, locale, c.updated_at, []));

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${entries.join("")}</urlset>\n`;
}

/** The index: every file, with the latest date of its entries where there is one. */
export function sitemapIndex(data: SitemapData): string {
  const latest = (dates: (string | null)[]) => dates.filter((d): d is string => Boolean(d)).sort().at(-1) ?? null;
  const dates: Record<SitemapKind, string | null> = {
    pages: null,
    units: latest(data.units.map((u) => u.updated_at)),
    compounds: latest(data.compounds.map((c) => c.updated_at)),
  };
  const items = fileNames().map((name) => {
    const kind = parseName(name)![0];
    const date = dates[kind] ? `<lastmod>${xmlEscape(dates[kind]!)}</lastmod>` : "";

    return `<sitemap><loc>${xmlEscape(`${siteUrl()}/sitemaps/${name}`)}</loc>${date}</sitemap>`;
  });

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items.join("")}</sitemapindex>\n`;
}
