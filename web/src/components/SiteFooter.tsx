import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { company } from "@/lib/company";
import { siteTexts, text } from "@/lib/core";
import { footerColumns, paths } from "@/lib/nav";
import { ChatIcon, MailIcon, PhoneIcon, PinIcon } from "./Icons";
import { LanguageLink } from "./LanguageLink";
import { Wordmark } from "./Wordmark";

/**
 * Michael's developer credit (review round 2026-12-05, note 9; D254): his site is not live yet, so the credit opens a
 * WhatsApp chat with him, in a new tab, rel="noopener" as he asked.
 */
const CREDIT_URL = "https://wa.me/201274550956";

/**
 * The site footer (review round 2026-12-05, note 9): a clear structure on one surface. The logo and the site's line;
 * four link columns under hairline heads; a contact block (the address, both numbers each with a call and a WhatsApp
 * link, the e-mail); and a bottom bar with the rights, the legal links and the language, and the developer credit.
 */
export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const [t, tf, tc, texts, c] = await Promise.all([getTranslations("nav"), getTranslations("footer"), getTranslations("company"), siteTexts("footer", locale), company(locale)]);
  const email = text(texts, "footer.email");
  const chip = "inline-flex min-h-8 items-center gap-1.5 rounded-sm bg-surface-2 px-2.5 text-[0.8125rem] text-text-1 hover:bg-surface-3";

  return (
    <footer data-site-chrome className="border-t border-line bg-bg-1">
      <div className="grid gap-x-8 gap-y-10 px-gutter-mobile pt-12 pb-10 md:px-gutter lg:grid-cols-[minmax(0,3fr)_minmax(0,6fr)_minmax(0,3.5fr)]">
        <div className="flex flex-col items-start gap-4">
          <Wordmark className="h-20 md:h-24" />
          <p className="max-w-[22rem] text-[0.875rem] leading-[1.8] text-text-2">{text(texts, "footer.about")}</p>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
          {footerColumns.map((column) => (
            <div key={column.title} className="flex flex-col gap-1">
              <span className="mb-1.5 border-b border-line pb-2.5 text-annotation font-normal text-text-3">{tf(column.title)}</span>
              {column.items.map((key) => (
                <Link key={key} href={paths[key]} className="inline-flex min-h-control-md items-center text-[0.875rem] text-text-1 hover:opacity-82 md:min-h-9">
                  {t(key)}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <address className="flex flex-col gap-4 rounded-lg bg-surface-1 p-5 text-[0.875rem] not-italic text-text-2">
          <span className="border-b border-line pb-2.5 text-annotation font-normal text-text-3">{t("contact")}</span>
          {c.address ? (
            <span className="flex items-start gap-2.5">
              <PinIcon className="mt-1 text-text-3" />
              <span className="flex flex-col">
                <span className="sr-only">{tc("address")}</span>
                <span className="text-text-1">{c.address}</span>
              </span>
            </span>
          ) : null}
          {c.phones.length > 0 ? (
            <ul className="flex flex-col gap-2.5">
              <li className="sr-only">{tc("phone")}</li>
              {c.phones.map((p) => (
                <li key={p.display} className="flex flex-wrap items-center gap-2">
                  <span className="w-full font-mono text-text-1 tabular" dir="ltr">
                    {p.display}
                  </span>
                  <a href={p.tel} className={chip} aria-label={`${tc("call")} ${p.display}`}>
                    <PhoneIcon className="size-3.5 text-text-2" />
                    {tc("call")}
                  </a>
                  <a href={p.whatsapp} target="_blank" rel="noopener noreferrer" className={chip} aria-label={`${tc("whatsapp")} ${p.display}`}>
                    <ChatIcon className="size-3.5 text-text-2" />
                    {tc("whatsapp")}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
          <a href={`mailto:${email}`} className="flex min-h-8 items-center gap-2.5 text-text-1 hover:opacity-82">
            <MailIcon className="text-text-3" />
            <span className="sr-only">{tc("email")}</span>
            <span dir="ltr" className="font-mono">
              {email}
            </span>
          </a>
        </address>
      </div>

      <div className="mx-gutter-mobile flex flex-col gap-x-8 gap-y-1 border-t border-line py-4 text-[0.8125rem] text-text-2 md:mx-gutter lg:flex-row lg:items-center lg:justify-between">
        <span className="flex flex-wrap items-center gap-x-6">
          <span>
            {tf("rights", { year: new Date().getFullYear() })} · {text(texts, "footer.city")}
          </span>
          <Link href={paths.privacy} className="inline-flex min-h-control-md items-center hover:text-text-1">
            {t("privacy")}
          </Link>
          <Link href={paths.terms} className="inline-flex min-h-control-md items-center hover:text-text-1">
            {t("terms")}
          </Link>
          <LanguageLink label={t("switchLanguage")} title={t("switchLanguageLabel")} className="inline-flex min-h-control-md items-center hover:text-text-1" />
        </span>
        <a href={CREDIT_URL} target="_blank" rel="noopener" className="inline-flex min-h-control-md items-center text-text-2 hover:text-text-1">
          {tf("credit")}
          <span className="sr-only"> {tf("newTab")}</span>
        </a>
      </div>
    </footer>
  );
}
