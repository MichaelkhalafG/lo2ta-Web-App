import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { siteTexts, text } from "@/lib/core";
import { footerColumns, paths } from "@/lib/nav";
import { CompanyFacts } from "./CompanyFacts";
import { LanguageLink } from "./LanguageLink";
import { Wordmark } from "./Wordmark";

/** The site footer (REV 5 boards): the wordmark and the site's line, four link columns under hairline heads, and the
 * legal row on one hairline. */
export async function SiteFooter() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("nav");
  const tf = await getTranslations("footer");
  const texts = await siteTexts("footer", locale);
  const email = text(texts, "footer.email");

  return (
    <footer data-site-chrome className="bg-bg-0">
      <div className="grid grid-cols-2 gap-x-8 gap-y-12 px-gutter-mobile pt-14 pb-12 md:grid-cols-[minmax(0,4fr)_repeat(4,minmax(0,2fr))] md:px-gutter md:pt-16">
        <div className="col-span-2 flex flex-col items-start gap-5 md:col-span-1">
          <Wordmark className="h-24 md:h-28" />
          <p className="max-w-[340px] text-[0.875rem] leading-[1.85] text-text-2">{text(texts, "footer.about")}</p>
          <span className="flex flex-col gap-1.5 font-mono text-[0.8125rem]" dir="ltr">
            <span className="text-text-1">loktaeg.com</span>
            <a href={`mailto:${email}`} className="text-text-2 hover:text-text-1">
              {email}
            </a>
          </span>
          <CompanyFacts locale={locale} variant="footer" />
        </div>
        {footerColumns.map((column) => (
          <div key={column.title} className="flex flex-col gap-2">
            <span className="border-b border-line pb-3 text-annotation font-normal text-text-3">{tf(column.title)}</span>
            {column.items.map((key) => (
              <Link key={key} href={paths[key]} className="inline-flex min-h-control-md items-center text-[0.875rem] text-text-1 hover:opacity-82 md:min-h-9">
                {t(key)}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="mx-gutter-mobile flex flex-col gap-1 border-t border-line py-5 text-[0.8125rem] text-text-2 md:mx-gutter md:flex-row md:items-center md:justify-between md:gap-8">
        <span>
          {tf("rights", { year: new Date().getFullYear() })} · {text(texts, "footer.city")}
        </span>
        <span className="flex flex-wrap items-center gap-x-8">
          <Link href={paths.privacy} className="inline-flex min-h-control-md items-center hover:text-text-1">
            {t("privacy")}
          </Link>
          <Link href={paths.terms} className="inline-flex min-h-control-md items-center hover:text-text-1">
            {t("terms")}
          </Link>
          <LanguageLink label={t("switchLanguage")} title={t("switchLanguageLabel")} className="inline-flex min-h-control-md items-center hover:text-text-1" />
        </span>
      </div>
    </footer>
  );
}
