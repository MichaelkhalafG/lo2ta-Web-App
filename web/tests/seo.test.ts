// Phase 8.4 (PLAN 2.8, 5.2): the indexing switch (H1), variants (H2), titles, structured data and the sitemaps.
import { test } from "node:test";
import assert from "node:assert/strict";
import { breadcrumbs, faqPage, itemList, jsonLdText, organization, plain } from "../src/lib/jsonLd.ts";
import { fitTitle, indexable, isVariant, robotsFor, social } from "../src/lib/seo.ts";
import { fileNames, parseName, sitemapIndex, urlset, xmlEscape, type SitemapData } from "../src/lib/sitemap.ts";

const ON = { SITE_INDEXABLE: "true" };
const OFF = {};

test("H1: nothing is indexed unless SITE_INDEXABLE is exactly true", () => {
  assert.equal(indexable(OFF), false);
  assert.equal(indexable({ SITE_INDEXABLE: "1" }), false);
  assert.equal(indexable(ON), true);
  for (const kind of ["public", "variant", "private"] as const) {
    assert.deepEqual(robotsFor(kind, OFF), { index: false, follow: false });
  }
});

test("H2: after launch a variant is noindex, follow; a private page is never indexed", () => {
  assert.deepEqual(robotsFor("public", ON), { index: true, follow: true, "max-image-preview": "large" });
  assert.deepEqual(robotsFor("variant", ON), { index: false, follow: true });
  assert.deepEqual(robotsFor("private", ON), { index: false, follow: false });
  assert.equal(isVariant({}), false);
  assert.equal(isVariant({ page: "2" }), false);
  assert.equal(isVariant({ tab: "buyer" }), true);
  assert.equal(isVariant({ request: "1", page: "2" }), true);
  assert.equal(isVariant({ sort: "" }), false);
});

test("a long title is cut at a word with an ellipsis; a short one is kept", () => {
  assert.equal(fitTitle("Apartment with 3 bedrooms", 40), "Apartment with 3 bedrooms");
  const cut = fitTitle("Office / administrative unit in Third Settlement", 36);
  assert.ok(cut.length <= 36, cut);
  assert.ok(cut.endsWith("…") && cut.startsWith("Office / administrative unit"), cut);
});

test("Open Graph carries the page and the language's own image unless one is given", () => {
  const og = social("/faq", "en", "FAQ", "Answers").openGraph;
  assert.match(og.url, /\/en\/faq$/);
  assert.match(og.images[0]!.url, /\/og\/lokta-en\.png$/);
  assert.equal(og.locale, "en_US");
  assert.deepEqual(og.alternateLocale, ["ar_EG"]);
  const photo = { url: "https://x/units/a.webp", width: 1600, height: 1200 };
  assert.deepEqual(social("/units/a", "ar", "t", "d", photo).openGraph.images, [photo]);
});

test("structured data: names, breadcrumbs, FAQ in plain text, item lists, and no way to close the script tag", () => {
  const org = organization("ar");
  assert.equal(org.name, "لقطة");
  assert.equal(org.alternateName, "Lokta");
  assert.match(String(org.logo), /\/logo\.png$/);
  const crumbs = breadcrumbs([["Home", "/"], ["FAQ", "/faq"]], "en") as { itemListElement: { position: number; item: string }[] };
  assert.deepEqual(crumbs.itemListElement.map((i) => i.position), [1, 2]);
  assert.match(crumbs.itemListElement[1]!.item, /\/en\/faq$/);
  assert.equal(plain("## Fees\n1. **Sellers:** pay 0%.\n- Buyers pay 1%."), "Fees\nSellers: pay 0%.\nBuyers pay 1%.");
  const faq = faqPage([["Q?", "**A.**"]]) as { mainEntity: { acceptedAnswer: { text: string } }[] };
  assert.equal(faq.mainEntity[0]!.acceptedAnswer.text, "A.");
  assert.equal((itemList(["/units/a", "/units/b"], "ar") as { itemListElement: unknown[] }).itemListElement.length, 2);
  assert.equal(jsonLdText({ name: "</script><script>alert(1)</script>" }).includes("</script>"), false);
});

const DATA: SitemapData = {
  units: [{ slug: "a-lk-nc-0001", updated_at: "2026-11-20T10:00:00+00:00", images: ["https://core/storage/units/x.webp?a=1&b=2"] }],
  compounds: [
    { slug: "full", updated_at: "2026-11-21T10:00:00+00:00", units: 2 },
    { slug: "empty", updated_at: "2026-11-22T10:00:00+00:00", units: 0 },
  ],
};

test("sitemaps: one file per type and language, alternates, real dates only, photos escaped, no empty compound", () => {
  assert.deepEqual(fileNames(), ["pages-ar.xml", "pages-en.xml", "units-ar.xml", "units-en.xml", "compounds-ar.xml", "compounds-en.xml"]);
  assert.deepEqual(parseName("units-en.xml"), ["units", "en"]);
  assert.equal(parseName("../units-en.xml"), null);
  assert.equal(parseName("units-fr.xml"), null);

  const pages = urlset("pages", "en", DATA);
  assert.ok(pages.includes("/en/faq</loc>"));
  assert.ok(pages.includes('hreflang="ar-EG"') && pages.includes('hreflang="x-default"'));
  assert.equal(pages.includes("<lastmod>"), false);
  assert.equal(pages.includes("/account"), false);

  const units = urlset("units", "ar", DATA);
  assert.ok(units.includes("/units/a-lk-nc-0001</loc>") && units.includes("<lastmod>2026-11-20T10:00:00+00:00</lastmod>"));
  assert.ok(units.includes("<image:loc>https://core/storage/units/x.webp?a=1&amp;b=2</image:loc>"));

  const compounds = urlset("compounds", "ar", DATA);
  assert.ok(compounds.includes("/compounds/full<"));
  assert.equal(compounds.includes("/compounds/empty"), false);

  const index = sitemapIndex(DATA);
  assert.equal((index.match(/<sitemap>/g) ?? []).length, 6);
  assert.ok(index.includes("/sitemaps/units-en.xml</loc><lastmod>2026-11-20T10:00:00+00:00</lastmod>"));
  assert.equal(xmlEscape(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;");
});
