import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Arrow } from "@/components/Arrow";
import { Body } from "@/components/ContentPage";
import { PartnershipForm } from "@/components/forms/PublicForms";
import { BuildingIcon, ChatIcon, CheckIcon, PhoneIcon } from "@/components/Icons";
import { Crumbs } from "@/components/JsonLd";
import { textPageMetadata } from "@/components/TextPage";
import { company } from "@/lib/company";
import { publicSettings, siteTexts, text } from "@/lib/core";
import { unitFacets } from "@/lib/listingServer";
import { pageLocale } from "@/lib/page";

export const revalidate = 300;

const PATH = "/developers";
const FORM_ID = "partnership";

export async function generateMetadata({ params }: PageProps<"/[locale]/developers">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("developers", PATH, locale);
}

/** A site text's paragraphs (the seed joins them with a blank line). */
const paragraphs = (value: string) => value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

/**
 * For developers (PLAN 1.2, 5.1 point 10; a B2B page since the review round of 2026-12-05, note 12): what Lokta
 * offers a developer, how a deal goes, and the partnership form beside our contact details. Every sentence is an
 * approved site text (the page's intro and body, the deal part of "how it works"); the new words are labels only.
 * The figures are counted from the listed units; no unit data and no developer is named.
 */
export default async function DevelopersPage({ params }: PageProps<"/[locale]/developers">) {
  const locale = await pageLocale(params);
  const [settings, forms, t, texts, how, facets, facts, tc] = await Promise.all([
    publicSettings(locale),
    getTranslations("forms"),
    getTranslations("developers"),
    siteTexts("developers", locale),
    siteTexts("how", locale),
    unitFacets(locale),
    company(locale),
    getTranslations("company"),
  ]);
  const max = typeof settings.form_message_max === "number" ? settings.form_message_max : 2000;
  const body = paragraphs(text(texts, "developers.body"));
  const deal = paragraphs(text(how, "how.deal_body"));
  const offers = [
    { title: t("offer1"), text: body[0] ?? "" },
    { title: t("offer2"), text: body[1] ?? "" },
    { title: t("offer3"), text: deal[0] ?? "" },
  ].filter((o) => o.text);
  const figures: [number, string][] = [
    [facets.total, t("units")],
    [facets.compounds.length, t("compounds")],
    [facets.developers.length, t("developers")],
  ];
  const steps = [t("step1"), t("step2"), t("step3"), t("step4")];

  return (
    <>
      <section className="border-b border-line px-gutter-mobile pt-6 pb-section-m lg:px-gutter">
        <Crumbs locale={locale} trail={[[text(texts, "developers.title"), PATH]]} />
        <div className="grid gap-8 pt-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-12">
          <div className="flex flex-col items-start gap-5">
            <span className="font-mono text-annotation text-text-3" dir="ltr">
              LK-P3
            </span>
            <h1 className="text-display-m md:text-display">{text(texts, "developers.title")}</h1>
            <p className="max-w-2xl text-lead text-text-2">{text(texts, "developers.intro")}</p>
            <a href={`#${FORM_ID}`} className="lk-btn lk-btn-gold mt-1">
              {t("cta")}
              <Arrow />
            </a>
          </div>
          {facets.total > 0 ? (
            <dl aria-label={t("figures")} className="grid grid-cols-3 overflow-hidden rounded-lg bg-surface-1">
              {figures.map(([n, word], i) => (
                <div key={word} className={`flex flex-col-reverse justify-end gap-1 px-4 py-5 md:px-5 ${i > 0 ? "border-s border-line" : ""}`}>
                  <dt className="text-small text-text-2">{word}</dt>
                  <dd className="text-[1.75rem] leading-tight font-light text-text-1 tabular md:text-[2rem]" dir="ltr">
                    {n.toLocaleString("en")}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="dev-offer" className="flex flex-col gap-6 px-gutter-mobile py-section-m lg:px-gutter">
        <h2 id="dev-offer" className="text-section-m md:text-section">
          {t("offerTitle")}
        </h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {offers.map((o, i) => (
            <li key={o.title} className="flex flex-col gap-3 rounded-lg bg-surface-1 p-5 md:p-6">
              <span className="grid size-9 place-items-center rounded-sm bg-surface-3 text-gold">{[<CheckIcon key="c" />, <BuildingIcon key="b" />, <ArrowGlyph key="a" />][i]}</span>
              <h3 className="text-h3 font-medium text-text-1">{o.title}</h3>
              <p className="text-small text-text-2">{o.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="dev-how" className="flex flex-col gap-6 bg-bg-1 px-gutter-mobile py-section-m lg:px-gutter">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-end lg:gap-12">
          <h2 id="dev-how" className="text-section-m md:text-section">
            {t("howTitle")}
          </h2>
          {deal[1] ? <p className="text-body text-text-2">{deal[1]}</p> : null}
        </div>
        {/* A deal's stages in order, drawn as one dimension line with a tick at each stage. */}
        <ol className="grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step} className="relative flex flex-col gap-2 border-t border-line-strong pt-4">
              <span aria-hidden="true" className={`absolute -top-1.5 start-0 h-3 w-px ${i === steps.length - 1 ? "bg-gold" : "bg-text-2"}`} />
              <span className="font-mono text-annotation text-text-3" dir="ltr">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[1.0625rem] font-medium text-text-1">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id={FORM_ID} aria-labelledby="dev-form" className="scroll-mt-6 px-gutter-mobile py-section-m lg:px-gutter">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12">
          <div className="flex flex-col gap-4">
            <h2 id="dev-form" className="text-section-m md:text-section">
              {forms("partnershipTitle")}
            </h2>
            {body[2] ? (
              <div className="lk-content text-body text-text-2">
                <Body text={body[2]} />
              </div>
            ) : null}
            <address className="mt-2 flex flex-col gap-3 border-t border-line pt-4 text-small not-italic text-text-2">
              <span className="text-text-3">{t("contact")}</span>
              {facts.phones.map((p) => (
                <span key={p.display} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-[7.5rem] font-mono text-text-1" dir="ltr">
                    {p.display}
                  </span>
                  <a href={p.tel} aria-label={`${tc("call")} ${p.display}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-sm bg-surface-2 px-2.5 text-text-1 hover:bg-surface-3">
                    <PhoneIcon className="size-3.5 text-text-2" />
                    {tc("call")}
                  </a>
                  <a href={p.whatsapp} target="_blank" rel="noopener noreferrer" aria-label={`${tc("whatsapp")} ${p.display}`} className="inline-flex min-h-8 items-center gap-1.5 rounded-sm bg-surface-2 px-2.5 text-text-1 hover:bg-surface-3">
                    <ChatIcon className="size-3.5 text-text-2" />
                    {tc("whatsapp")}
                  </a>
                </span>
              ))}
            </address>
          </div>
          <div className="lk-panel flex flex-col gap-6 rounded-xl p-5 md:p-8">
            <PartnershipForm max={max} />
          </div>
        </div>
      </section>
    </>
  );
}

/** Two arrows passing: a transfer. */
function ArrowGlyph() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" className="shrink-0 rtl:-scale-x-100">
      <path d="M2 5h11M10 2l3 3-3 3M14 11H3M6 8l-3 3 3 3" />
    </svg>
  );
}
