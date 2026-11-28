import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternates, fitTitle, robotsFor, social, type PageKind, type SocialImage } from "./seo";

/** Resolves the [locale] segment of a page: 404 on an unknown language, and static rendering on a known one. */
export async function pageLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return locale;
}

/**
 * A page's metadata (PLAN 5.2, phase 8.4): title, description, canonical and hreflang, Open Graph and the Twitter card
 * (the language's static image unless the page has its own, H3), and robots by the page's kind (H1, H2).
 */
export function pageMetadata(path: string, locale: Locale, title: string, longDescription: string, options: { image?: SocialImage; kind?: PageKind; absolute?: boolean } = {}): Metadata {
  // 160 characters at most (a unit's or compound's description is built from its own names and figures).
  const description = fitTitle(longDescription, 160);

  return {
    // absolute: without the site-name suffix (a unit title that would not fit 60 characters with it).
    title: options.absolute ? { absolute: title } : title,
    description,
    alternates: alternates(path, locale),
    ...social(path, locale, title, description, options.image),
    robots: robotsFor(options.kind ?? "public"),
  };
}

/** Our meta description of a page (H9: in the message files, ours, for the client to review). */
export async function describe(locale: Locale, key: string, values?: Record<string, string>): Promise<string> {
  const t = await getTranslations({ locale, namespace: "meta.descriptions" });

  return t(key, values);
}
