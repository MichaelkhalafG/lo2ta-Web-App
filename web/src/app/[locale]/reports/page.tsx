import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Body } from "@/components/ContentPage";
import { Crumbs } from "@/components/JsonLd";
import { ValuesList } from "@/components/tools/ValuesList";
import { indicators, marketValues, publicSettings, siteTexts, text } from "@/lib/core";
import { money } from "@/lib/listing";
import { describe, pageLocale, pageMetadata } from "@/lib/page";
import { monthYear, type Indicator } from "@/lib/tools";

export const revalidate = 300;

const PATH = "/reports";

export async function generateMetadata({ params }: PageProps<"/[locale]/reports">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const texts = await siteTexts("reports", locale);

  return pageMetadata(PATH, locale, text(texts, "reports.title"), await describe(locale, "reports"));
}

function indicatorValue(item: Indicator): string {
  const value = Number(item.value);
  const plain = Number.isInteger(value) ? money(value) : new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value);

  return item.unit === "pct" ? `${plain}%` : plain;
}

/**
 * Reports and indicators (PLAN 1.2; Phase 6, J9, J10): the values the calculator uses, each with its range and the
 * month it was checked, without sources; then the client's indicators, hidden until the first one is published;
 * then the methodology (our text for the client to review, PLAN 6 row 13).
 */
export default async function ReportsPage({ params }: PageProps<"/[locale]/reports">) {
  const locale = await pageLocale(params);
  const [texts, market, items, settings, t] = await Promise.all([siteTexts("reports", locale), marketValues(locale), indicators(locale), publicSettings(locale), getTranslations("tools")]);
  const deepLossBp = typeof settings.deep_loss_ratio_bp === "number" ? settings.deep_loss_ratio_bp : null;

  return (
    <article className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-16 md:pb-section">
      <Crumbs locale={locale} trail={[[text(texts, "reports.title"), PATH]]} />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <header className="flex flex-col gap-5">
          <span className="font-mono text-annotation text-text-3" dir="ltr">
            LK-T2
          </span>
          <h1 className="text-display-m md:text-[4rem] md:leading-[1.3]">{text(texts, "reports.title")}</h1>
          <p className="text-lead text-text-2">{text(texts, "reports.intro")}</p>
        </header>

        <div className="lk-sc-up flex max-w-[46rem] flex-col gap-16">
          {items.length > 0 ? (
            <section aria-labelledby="indicators-title" className="flex flex-col gap-4">
              <h2 id="indicators-title" className="text-h2-m md:text-h2">
                {t("indicators.title")}
              </h2>
              <ul className="grid gap-4 sm:grid-cols-2">
                {items.map((item) => (
                  <li key={`${item.title}-${item.as_of}`} className="lk-panel flex flex-col gap-2 rounded-xl p-6">
                    <span className="text-small text-text-2">{item.title}</span>
                    <span className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-h2-m text-text-1 tabular md:text-h2" dir="ltr">
                        {indicatorValue(item)}
                      </span>
                      {item.unit === "egp" || item.unit === "months" || item.unit === "years" ? <span className="text-small text-text-2">{t(`indicators.units.${item.unit}`)}</span> : null}
                    </span>
                    {item.note ? <span className="text-small text-text-3">{item.note}</span> : null}
                    <span className="text-micro text-text-3">{t("indicators.asOf", { month: monthYear(item.as_of, locale) })}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <ValuesList values={market.values} locale={locale} deepLossBp={deepLossBp} />

          <section aria-labelledby="method-title" className="lk-content flex flex-col gap-3 text-text-2">
            <h2 id="method-title" className="text-h2-m text-text-1 md:text-h2">
              {t("methodTitle")}
            </h2>
            <Body text={text(texts, "reports.methodology")} headingLevel={3} />
          </section>
        </div>
      </div>
    </article>
  );
}
