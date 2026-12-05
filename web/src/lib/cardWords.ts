import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { CardWords } from "@/components/listing/UnitCard";
import { siteTexts, text } from "@/lib/core";

/** The card's words in one language, read on the server and handed to cards rendered in the browser too. */
export async function cardWords(locale: Locale): Promise<CardWords> {
  const [t, u, texts] = await Promise.all([getTranslations({ locale, namespace: "listing.card" }), getTranslations({ locale, namespace: "listing.unit" }), siteTexts("listing", locale)]);

  return {
    verified: t("verified"),
    deal: t("deal"),
    reserved: t("reserved"),
    projectImage: t("projectImage"),
    contractPrice: t("contractPrice"),
    similarToday: t("similarToday"),
    payOwner: t("payOwner"),
    remaining: t("remaining"),
    ownerFrom: t("ownerFrom"),
    installments: t("installments"),
    open: t("open"),
    delivery: t("delivery"),
    facade: t("facade"),
    sides: { north: t("sides.north"), east: t("sides.east"), south: t("sides.south"), west: t("sides.west") },
    egp: t("egp"),
    photosReview: text(texts, "listing.photos_review"),
    bedrooms: t("bedrooms"),
    size: u("size"),
  };
}
