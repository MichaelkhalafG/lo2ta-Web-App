import type { Locale } from "@/i18n/routing";
import { siteTexts, text } from "./core";
import { phoneLinks, type PhoneLinks } from "./phone";

/**
 * The company's facts (sent by the client 2026-12-04; site texts of the group "company", editable in the dashboard):
 * the legal name (the English is our translation, for the client to confirm), the address, the two numbers for calls
 * and WhatsApp, the founding year. Shown in the footer, on the contact, privacy and terms pages and in the
 * Organization structured data.
 */
export type Company = { legalName: string; address: string; phones: PhoneLinks[]; founded: string };

export async function company(locale: Locale): Promise<Company> {
  const texts = await siteTexts("company", locale);
  const phones = ["company.phone_1", "company.phone_2"].map((k) => text(texts, k)).filter((n) => /\d{6,}/.test(n));

  return {
    legalName: text(texts, "company.legal_name"),
    address: text(texts, "company.address"),
    phones: phones.map(phoneLinks),
    founded: text(texts, "company.founded"),
  };
}
