import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { company } from "@/lib/company";

/**
 * The company's legal name, address and numbers (client, 2026-12-04), each number with a call link and a WhatsApp
 * link. `footer`: compact, in the footer's first column. `page`: a block under the text of the contact, privacy and
 * terms pages.
 */
export async function CompanyFacts({ locale, variant }: { locale: Locale; variant: "footer" | "page" }) {
  const [c, t] = await Promise.all([company(locale), getTranslations({ locale, namespace: "company" })]);
  const footer = variant === "footer";
  const link = "inline-flex min-h-6 items-center underline decoration-line-measure underline-offset-4 hover:text-text-1 hover:decoration-current";

  return (
    <address className={`not-italic ${footer ? "flex flex-col gap-3 text-[0.8125rem] text-text-2" : "flex flex-col gap-5 text-body text-text-2"}`}>
      {footer ? null : <span className="text-h3 text-text-1">{c.legalName}</span>}
      <span className="flex flex-col gap-1">
        <span className="text-annotation text-text-3">{t("address")}</span>
        <span className="text-text-1">{c.address}</span>
      </span>
      <span className="flex flex-col gap-1.5">
        <span className="text-annotation text-text-3">{t("phone")}</span>
        <ul className="flex flex-col gap-2">
          {c.phones.map((p) => (
            <li key={p.display} className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="font-mono text-text-1 tabular" dir="ltr">
                {p.display}
              </span>
              <a href={p.tel} className={link} aria-label={`${t("call")} ${p.display}`}>
                {t("call")}
              </a>
              <a href={p.whatsapp} target="_blank" rel="noopener noreferrer" className={link} aria-label={`${t("whatsapp")} ${p.display}`}>
                {t("whatsapp")}
              </a>
            </li>
          ))}
        </ul>
      </span>
    </address>
  );
}
