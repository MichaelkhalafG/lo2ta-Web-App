import { hreflang, type Locale } from "../i18n/routing.ts";
import { localizedPath, siteUrl } from "./seo.ts";

/** The company facts the Organization carries (lib/company.ts), passed in so this stays a plain function. */
export type OrgFacts = { legalName: string; address: string; phones: { e164: string }[]; founded: string };

/*
 * Structured data (PLAN 5.2 point 5, phase 8.4): Organization and WebSite on the home page (H4: the names, the site
 * address and the logo; phone, postal address, legal name and founding year when the client supplies them),
 * BreadcrumbList on every page below home, FAQPage on the FAQ, ItemList on the listing and compound pages. The unit
 * page's RealEstateListing is built on that page. Only what the page itself shows; no SearchAction (handover 5.3).
 */

type Node = Record<string, unknown>;

const NAMES: Record<Locale, { name: string; alternateName: string }> = {
  ar: { name: "لقطه", alternateName: "Lokta" },
  en: { name: "Lokta", alternateName: "لقطه" },
};

const url = (path: string, locale: Locale) => siteUrl() + localizedPath(path, locale);

export function organization(locale: Locale, facts?: OrgFacts): Node {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl()}/#organization`,
    ...NAMES[locale],
    url: url("/", locale),
    logo: `${siteUrl()}/logo.png`,
    ...(facts
      ? {
          legalName: facts.legalName,
          foundingDate: facts.founded,
          address: { "@type": "PostalAddress", streetAddress: facts.address, addressCountry: "EG" },
          ...(facts.phones[0] ? { telephone: facts.phones[0].e164 } : {}),
          contactPoint: facts.phones.map((p) => ({ "@type": "ContactPoint", telephone: p.e164, contactType: "customer service", areaServed: "EG", availableLanguage: ["ar", "en"] })),
        }
      : {}),
  };
}

export function website(locale: Locale): Node {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl()}/#website`,
    ...NAMES[locale],
    url: url("/", locale),
    inLanguage: hreflang[locale],
    publisher: { "@id": `${siteUrl()}/#organization` },
  };
}

/** Home first, then each [name, path]; the last item is the page itself. */
export function breadcrumbs(items: [string, string][], locale: Locale): Node {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: url(path, locale) })),
  };
}

/** Plain text for an answer: the site texts' light markup (headings, bold leads, list marks) removed. */
export function plain(text: string): string {
  return text
    .split("\n")
    .map((line) => line.replace(/^#{1,6}\s+/, "").replace(/^(\d+\.|-)\s+/, "").replace(/\*\*/g, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function faqPage(pairs: [string, string][]): Node {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: pairs.map(([q, a]) => ({ "@type": "Question", name: plain(q), acceptedAnswer: { "@type": "Answer", text: plain(a) } })),
  };
}

export function itemList(paths: string[], locale: Locale): Node {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: paths.map((path, i) => ({ "@type": "ListItem", position: i + 1, url: url(path, locale) })),
  };
}

/** JSON for a script tag: "<" escaped so a text can never close the tag. */
export function jsonLdText(data: Node | Node[]): string {
  // The left-to-right isolates of lib/bidi.ts are for display only: structured data gets the plain names.
  return JSON.stringify(data).replace(/[\u2066-\u2069]/g, "").replace(/</g, "\\u003c");
}
