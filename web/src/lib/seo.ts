import { hreflang, routing, type Locale } from "../i18n/routing.ts";

/** Absolute site origin, server-side only. Set SITE_URL in the process for every build. */
export function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://127.0.0.1:3000").trim().replace(/\/+$/, "");
}

/** Path for a locale under the "as-needed" scheme: Arabic at the root, English under /en. */
export function localizedPath(path: string, locale: Locale): string {
  const clean = path === "/" ? "" : path.replace(/\/+$/, "");
  return locale === routing.defaultLocale ? clean || "/" : `/${locale}${clean}`;
}

/** Canonical (self) plus hreflang for every language and x-default (Arabic). */
export function alternates(path: string, locale: Locale) {
  const languages: Record<string, string> = {};
  for (const l of routing.locales) {
    languages[hreflang[l]] = siteUrl() + localizedPath(path, l);
  }
  languages["x-default"] = siteUrl() + localizedPath(path, routing.defaultLocale);

  return { canonical: siteUrl() + localizedPath(path, locale), languages };
}

/**
 * H1 (Michael 2026-11-28): search engines may index the site only when SITE_INDEXABLE is "true", set in production at
 * launch (a phase 9 step). Every other build (local, preview, scratch) stays noindex.
 */
export function indexable(env: Record<string, string | undefined> = process.env): boolean {
  return (env.SITE_INDEXABLE ?? "").trim() === "true";
}

/**
 * public: an indexable page. variant: the same page with a filter, a sort, a view or a panel opened from the query
 * string (H2: noindex, follow, with a canonical to the clean page). private: account, selling and sign-in pages.
 */
export type PageKind = "public" | "variant" | "private";

export function robotsFor(kind: PageKind, env: Record<string, string | undefined> = process.env) {
  if (kind === "private" || !indexable(env)) {
    return { index: false, follow: false };
  }

  return kind === "variant" ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" as const };
}

/** A page with any query parameter other than `page` is a variant (H2). */
export function isVariant(query: Record<string, string | string[] | undefined>): boolean {
  return Object.entries(query).some(([key, value]) => key !== "page" && value !== undefined && value !== "");
}

export type SocialImage = { url: string; width: number; height: number };

/** The static Open Graph image of a language (H3), drawn from the site's fonts and colours. */
export function defaultImage(locale: Locale): SocialImage {
  return { url: `${siteUrl()}/og/lokta-${locale}.png`, width: 1200, height: 630 };
}

const SITE_NAME: Record<Locale, string> = { ar: "لقطة", en: "Lokta" };
const OG_LOCALE: Record<Locale, string> = { ar: "ar_EG", en: "en_US" };

/** Open Graph and the large Twitter card for a page; a unit or compound page passes its own photo (H3). */
export function social(path: string, locale: Locale, title: string, description: string, image?: SocialImage) {
  const picture = image ?? defaultImage(locale);
  const other = routing.locales.filter((l) => l !== locale).map((l) => OG_LOCALE[l]);

  return {
    openGraph: {
      type: "website" as const,
      url: siteUrl() + localizedPath(path, locale),
      siteName: SITE_NAME[locale],
      title,
      description,
      locale: OG_LOCALE[locale],
      alternateLocale: other,
      images: [picture],
    },
    twitter: { card: "summary_large_image" as const, title, description, images: [picture.url] },
  };
}

/** Cuts a title at a word boundary so it fits `max` characters with "…"; short titles stay as they are. */
export function fitTitle(title: string, max: number): string {
  if (title.length <= max) {
    return title;
  }
  const cut = title.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");

  return `${(space > max / 2 ? cut.slice(0, space) : cut).replace(/[\s,،·:-]+$/, "")}…`;
}
