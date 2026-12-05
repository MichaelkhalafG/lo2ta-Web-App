/**
 * An Egyptian number as written by the client (01043144431) to its call and WhatsApp links: the national 0 becomes
 * the country code 20. Only digits are kept, so spaces or dashes in the site text do not matter.
 */
export type PhoneLinks = { display: string; tel: string; whatsapp: string; e164: string };

export function phoneLinks(written: string): PhoneLinks {
  const digits = written.replace(/\D/g, "");
  const international = digits.startsWith("20") ? digits : digits.startsWith("0") ? `20${digits.slice(1)}` : `20${digits}`;

  return { display: digits, tel: `tel:+${international}`, whatsapp: `https://wa.me/${international}`, e164: `+${international}` };
}
