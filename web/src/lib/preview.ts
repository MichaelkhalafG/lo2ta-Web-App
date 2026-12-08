import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { CardWords } from "@/components/listing/UnitCard";
import { cardWords } from "./cardWords";
import { siteTexts, text } from "./core";
import { coreConfig, coreUrl } from "./coreConfig";
import type { ListMeta, UnitCard } from "./listing";
import { unitList } from "./listingServer";
import { percent, type BuyerResult, type SellerResult } from "./tools";

/*
 * The design round's preview pages (A3, 2026-12-06; /preview/a, /b, /c; D, the merge of B with the live design, and E,
 * the same merge on the live dark base with the numbers first, 2026-12-07; Arabic only, noindex, out of the sitemap).
 * Everything they show is real: approved texts, the live unit count and cards, and a worked example computed by the
 * exit calculator's engine in core (the public calculator's own endpoints) from the current settings, so no rate is
 * written into a page. The example's inputs are illustrative and the page says so.
 */

/** The worked example's inputs: a unit of EGP 6,000,000, of which 1,500,000 paid over 3 years, nothing overdue. */
export const EXAMPLE = { total_price: 6_000_000, paid_amount: 1_500_000, years_paid: 3, overdue_amount: 0 };

/** Preview D's hero sheet: the live home's illustrative figures (app/[locale]/page.tsx, EXAMPLE), labelled as an example. */
export const HERO_SHEET = { contract: 4_848_000, today: 6_900_000, code: "LK-NC-0124" };

/** One POST to the calculator, cached for an hour (the inputs are fixed, so it is one call an hour at most). */
async function calc<T>(path: string, body: Record<string, number>, locale: Locale): Promise<T> {
  const { base, key } = coreConfig();
  const response = await fetch(coreUrl(base, path, locale), {
    method: "POST",
    headers: { "X-Api-Key": key, Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "force-cache",
    next: { revalidate: 3600, tags: ["preview"] },
  });
  if (!response.ok) {
    throw new Error(`Core API ${path} answered ${response.status}.`);
  }

  return ((await response.json()) as { data: T }).data;
}

export type Rule = { label: string; value: string };

export type PreviewData = {
  seller: SellerResult;
  buyer: BuyerResult;
  remaining: number;
  /** The six rules, worded from the approved texts with the engine's current values. */
  rules: Rule[];
  units: UnitCard[];
  meta: ListMeta;
  words: CardWords;
  hero: {
    title: [string, string, string];
    lead: string;
    primary: string;
    /** home.hero.cta_secondary, exactly as approved (Michael 2026-12-07: never reworded, previews included). */
    secondary: string;
    exampleNote: string;
    contract: string;
    find: string;
    today: string;
    stamp: string;
    sheet: string;
    currency: string;
  };
  /** The home's seller band, approved texts as they are (home.seller.body included, never reworded). */
  sellerBand: { kicker: string; title: string; body: string; cta: string; note: string; steps: { title: string; text: string }[] };
  nav: { opportunities: string; compounds: string; calculator: string; buyers: string; sell: string; login: string; home: string; skip: string; menu: string };
  opportunities: { title: string; intro: string; count: string; types: { code: string; label: string }[] };
  fees: string;
  /** "عمولة لقطه (1%)", from the buyer tab's words and the engine's rate. */
  buyerFeeLabel: string;
  /** Lokta's own rates, from the engine: the seller's (its lokta_fee on the example, 0) and the buyer's (fee_bp). */
  rates: { seller: string; buyer: string };
  result: Record<"cancelTitle" | "sellTitle" | "paid" | "deduction" | "basisTotal" | "refund" | "refundLump" | "receive" | "transferFee" | "transferFeeNote" | "loktaFee" | "net" | "difference", string>;
  labels: Record<"cancellation" | "refund" | "late_fee" | "transfer_fee", string>;
};

export async function previewData(locale: Locale): Promise<PreviewData> {
  const [seller, buyer, list, words, home, faq, opp, t, tv, tb, nav, page, common, unit] = await Promise.all([
    calc<SellerResult>("calculator/seller", EXAMPLE, locale),
    // The buyer's fee on the same contract price (the buyer tab; its "price today" input is not used here).
    calc<BuyerResult>("calculator/buyer", { contract_price: EXAMPLE.total_price, price_today: EXAMPLE.total_price }, locale),
    unitList({}, locale, 3),
    cardWords(locale),
    siteTexts("home", locale),
    siteTexts("faq", locale),
    siteTexts("opportunities", locale),
    getTranslations({ locale, namespace: "tools.result" }),
    getTranslations({ locale, namespace: "tools.values" }),
    getTranslations({ locale, namespace: "tools.buyer.result" }),
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "listing.page" }),
    getTranslations({ locale, namespace: "common" }),
    getTranslations({ locale, namespace: "listing.unit" }),
  ]);
  const s = seller.settings;
  const bp = (k: string) => (typeof s[k] === "number" ? (s[k] as number) : 0);
  const cancellation =
    bp("penalty_min_bp") === bp("penalty_max_bp")
      ? tv(s.penalty_basis === "paid" ? "text.cancellationOnePaid" : "text.cancellationOneTotal", { rate: percent(bp("penalty_min_bp")) })
      : tv(s.penalty_basis === "paid" ? "text.cancellationPaid" : "text.cancellationTotal", { min: percent(bp("penalty_min_bp")), max: percent(bp("penalty_max_bp")) });
  const refund = s.refund_rule === "lump" ? tv("text.refundLump") : s.refund_rule === "fixed" ? tv("text.refundFixed", { years: bp("refund_years_fixed") }) : tv("text.refundMirror");
  const transfer = s.transfer_fee_mode === "fixed" ? tv("text.transferFeeFixed", { amount: new Intl.NumberFormat("en-US").format(bp("transfer_fee_fixed")) }) : tv("text.transferFee", { rate: percent(bp("transfer_fee_bp")) });

  return {
    seller,
    buyer,
    remaining: EXAMPLE.total_price - EXAMPLE.paid_amount,
    rules: [
      { label: tv("labels.cancellation"), value: cancellation },
      { label: tv("labels.refund"), value: refund },
      { label: tv("labels.transfer_fee"), value: transfer },
      { label: tv("labels.late_fee"), value: tv("text.lateFee", { rate: percent(bp("late_fee_bp")) }) },
    ],
    units: list.data,
    meta: list.meta,
    words,
    hero: {
      title: [text(home, "home.hero.title_1"), text(home, "home.hero.title_2"), text(home, "home.hero.title_3")],
      lead: text(home, "home.hero.lead"),
      primary: text(home, "home.hero.cta_primary"),
      secondary: text(home, "home.hero.cta_secondary"),
      exampleNote: text(home, "home.hero.example_note"),
      contract: text(home, "home.hero.contract_label"),
      find: text(home, "home.hero.find_label"),
      today: text(home, "home.hero.today_label"),
      stamp: text(home, "home.trust.stamp"),
      sheet: unit("code"),
      currency: common("currency"),
    },
    sellerBand: {
      kicker: text(home, "home.seller.kicker"),
      title: text(home, "home.seller.title"),
      body: text(home, "home.seller.body"),
      cta: text(home, "home.seller.cta"),
      note: text(home, "home.seller.note"),
      steps: [1, 2, 3, 4, 5, 6].map((n) => ({ title: text(home, `home.seller.step${n}`), text: text(home, `home.seller.step${n}_text`) })),
    },
    nav: {
      opportunities: nav("opportunities"),
      compounds: nav("compounds"),
      calculator: nav("calculator"),
      buyers: nav("buyers"),
      sell: nav("sell"),
      login: nav("login"),
      home: nav("homeLink"),
      skip: nav("skip"),
      menu: nav("menu"),
    },
    opportunities: {
      title: text(opp, "opportunities.title"),
      intro: text(opp, "opportunities.intro"),
      count: page("count", { count: list.meta.total }),
      types: (["residential", "commercial", "administrative", "land"] as const).map((code) => ({ code, label: page(`type.${code}`) })),
    },
    fees: text(faq, "faq.a1"),
    buyerFeeLabel: tb("fee", { rate: percent(buyer.fee_bp) }),
    rates: { seller: percent(Math.round((seller.transfer.lokta_fee * 10_000) / EXAMPLE.total_price)), buyer: percent(buyer.fee_bp) },
    result: {
      cancelTitle: t("cancelTitle"),
      sellTitle: t("sellTitle"),
      paid: t("paid"),
      deduction: t("deduction"),
      basisTotal: t("basisTotal"),
      refund: t("refund"),
      refundLump: t("refundLump"),
      receive: t("receive"),
      transferFee: t("transferFee"),
      transferFeeNote: t("transferFeeNote"),
      loktaFee: t("loktaFee"),
      net: t("net"),
      difference: t("difference"),
    },
    labels: { cancellation: tv("labels.cancellation"), refund: tv("labels.refund"), late_fee: tv("labels.late_fee"), transfer_fee: tv("labels.transfer_fee") },
  };
}
