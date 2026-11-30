import type { Locale } from "@/i18n/routing";
import { isolateNumbers } from "./bidi";
import { coreConfig, coreUrl } from "./coreConfig";

/*
 * Server-side reads from the core API (handover 2.2): the server key travels in X-Api-Key and never reaches the
 * browser (no NEXT_PUBLIC_ prefix). Answers are cached with ISR for 5 minutes. A missing setting or a failed call
 * throws, so a build or a revalidation fails loudly instead of rendering an empty page.
 */

const REVALIDATE_SECONDS = 300;

/*
 * Names that come from data (compounds, developers, places, unit titles, choice labels) get their joined numbers
 * isolated as they are read, so "مشروع 1-2" never shows as "2-1" in Arabic (lib/bidi.ts). Public reads only: the
 * signed-in reads (lib/account.ts) feed forms whose values go back to core, and stay untouched. Structured data
 * strips the marks again (jsonLdText).
 */
const NAME_KEYS = new Set(["name", "title", "label"]);

function reviveNames(key: string, value: unknown): unknown {
  if (typeof value === "string" && NAME_KEYS.has(key)) return isolateNumbers(value);
  if (key === "place" && Array.isArray(value)) return value.map((v) => (typeof v === "string" ? isolateNumbers(v) : v));

  return value;
}

async function readJson<T>(response: Response): Promise<T> {
  return JSON.parse(await response.text(), reviveNames) as T;
}

async function coreGet<T>(path: string, locale: Locale, tags: string[]): Promise<T> {
  const { base, key } = coreConfig();
  const response = await fetch(coreUrl(base, path, locale), {
    headers: { "X-Api-Key": key, Accept: "application/json" },
    next: { revalidate: REVALIDATE_SECONDS, tags },
  });
  if (!response.ok) {
    throw new Error(`Core API ${path} answered ${response.status}.`);
  }

  return readJson<T>(response);
}

/**
 * A read that may legitimately find nothing (a unit off the market, an unknown compound): null on 404, cached like
 * coreGet; any other failure still throws.
 */
export async function coreFind<T>(path: string, locale: Locale, tags: string[], revalidate = REVALIDATE_SECONDS): Promise<T | null> {
  const { base, key } = coreConfig();
  const response = await fetch(coreUrl(base, path, locale), {
    headers: { "X-Api-Key": key, Accept: "application/json" },
    next: { revalidate, tags },
  });
  // 404: not there; 422: a value from a crafted URL (an unknown area slug) that core refused. Both mean "nothing".
  if (response.status === 404 || response.status === 422) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`Core API ${path} answered ${response.status}.`);
  }

  return readJson<T>(response);
}

/** Site texts of one group, keyed by text key. */
export type Texts = Record<string, string | null>;

export async function siteTexts(group: string, locale: Locale): Promise<Texts> {
  const body = await coreGet<{ data: Texts }>(`site-texts?group=${encodeURIComponent(group)}`, locale, [
    `site-texts:${group}`,
  ]);

  return body.data;
}

export type AreaTree = {
  slug: string;
  name: string;
  areas: { slug: string; code: string | null; name: string; districts: { slug: string; name: string }[] }[];
}[];
export type CompoundItem = { slug: string; name: string; developer: string | null; area: string | null };
export type Choices = Record<"main_types" | "installment_frequencies" | "delivery_preferences", { code: string; label: string }[]>;

/** Governorate > area > district, active only (PLAN 3.3). */
export async function areaTree(locale: Locale): Promise<AreaTree> {
  return (await coreGet<{ data: AreaTree }>("areas", locale, ["places"])).data;
}

export async function compoundList(locale: Locale): Promise<CompoundItem[]> {
  return (await coreGet<{ data: CompoundItem[] }>("compounds", locale, ["places"])).data;
}

export async function choices(locale: Locale): Promise<Choices> {
  return (await coreGet<{ data: Choices }>("choices", locale, ["choices"])).data;
}

/** The choices with the seller form's lists and the sub-type field matrix (PLAN 2.2.3). */
export async function sellChoices(locale: Locale): Promise<import("./sell").SellChoices> {
  return (await coreGet<{ data: import("./sell").SellChoices }>("choices", locale, ["choices"])).data;
}

export async function developerList(locale: Locale): Promise<import("./sell").DeveloperItem[]> {
  return (await coreGet<{ data: import("./sell").DeveloperItem[] }>("developers", locale, ["places"])).data;
}

export async function featureList(locale: Locale): Promise<import("./sell").FeatureItem[]> {
  return (await coreGet<{ data: import("./sell").FeatureItem[] }>("features", locale, ["places"])).data;
}

export async function publicSettings(locale: Locale): Promise<Record<string, number | boolean | string>> {
  return (await coreGet<{ data: Record<string, number | boolean | string> }>("settings", locale, ["settings"])).data;
}

/** One text, or its key when missing, so a gap shows on the page instead of disappearing. */
export function text(texts: Texts, key: string): string {
  return texts[key] ?? key;
}

/** The market values the calculator and the reports page show (no developer names: K6). */
export async function marketValues(locale: Locale): Promise<import("./tools").MarketValues> {
  return (await coreGet<{ data: import("./tools").MarketValues }>("market-values", locale, ["tools"])).data;
}

/** The client's published indicators for the reports page (J9); empty until the first one is published. */
export async function indicators(locale: Locale): Promise<import("./tools").Indicator[]> {
  return (await coreGet<{ data: import("./tools").Indicator[] }>("indicators", locale, ["tools"])).data;
}

/** The sitemaps' data (phase 8.4): public slugs, dates and public photo copies only. */
export async function sitemapData(): Promise<import("./sitemap").SitemapData> {
  return (await coreGet<{ data: import("./sitemap").SitemapData }>("sitemap", "ar", ["units", "places"])).data;
}
