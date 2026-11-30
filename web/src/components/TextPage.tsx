import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { siteTexts, text } from "@/lib/core";
import { breadcrumbs, faqPage } from "@/lib/jsonLd";
import { describe, pageMetadata } from "@/lib/page";
import { Body, ContentPage } from "./ContentPage";
import { JsonLd } from "./JsonLd";

/**
 * A page made of site texts (PLAN 6): `{group}.title`, `{group}.intro`, then sections. A section is either a body
 * key (paragraphs) or a titled pair. FAQ pages list question and answer pairs.
 */
export type Section = { body: string } | { title: string; body: string } | { faq: [string, string][] };

/** Title from the site texts, our meta description (H9) under `descriptionKey` (the group by default). */
export async function textPageMetadata(group: string, path: string, locale: Locale, options: { titleKey?: string; descriptionKey?: string } = {}): Promise<Metadata> {
  const texts = await siteTexts(group, locale);

  return pageMetadata(path, locale, text(texts, options.titleKey ?? `${group}.title`), await describe(locale, options.descriptionKey ?? group));
}

export async function TextPage({
  group,
  locale,
  label,
  path,
  sections,
  titleKey,
}: {
  group: string;
  locale: Locale;
  label: string;
  /** The page's path, for its breadcrumb markup (phase 8.4). */
  path: string;
  sections: Section[];
  titleKey?: string;
}) {
  const texts = await siteTexts(group, locale);
  const common = await getTranslations({ locale, namespace: "common" });
  const introKey = `${group}.intro`;
  const title = text(texts, titleKey ?? `${group}.title`);
  const faq = sections.flatMap((section) => ("faq" in section ? section.faq.map(([q, a]): [string, string] => [text(texts, q), text(texts, a)]) : []));

  return (
    <>
    <JsonLd data={breadcrumbs([[common("home"), "/"], [title, path]], locale)} />
    {faq.length > 0 ? <JsonLd data={faqPage(faq)} /> : null}
    <ContentPage
      label={label}
      title={title}
      intro={texts[introKey] ? text(texts, introKey) : undefined}
    >
      {sections.map((section, i) => {
        if ("faq" in section) {
          return (
            <dl key={i} className="flex flex-col">
              {section.faq.map(([q, a], n) => (
                <div key={q} className={`grid gap-3 py-8 md:grid-cols-[3rem_minmax(0,1fr)] ${n > 0 ? "border-t border-line" : ""}`}>
                  <span aria-hidden="true" className="pt-1.5 font-mono text-annotation text-text-3" dir="ltr">
                    {String(n + 1).padStart(2, "0")}
                  </span>
                  <dt className="text-h3 font-medium text-text-1 md:col-start-2">{text(texts, q)}</dt>
                  <dd className="text-body md:col-start-2">
                    <Body text={text(texts, a)} headingLevel={3} />
                  </dd>
                </div>
              ))}
            </dl>
          );
        }
        if ("title" in section) {
          return (
            <section key={i} className="flex flex-col gap-5">
              <h2 className="text-h2-m text-text-1 md:text-h2">{text(texts, section.title)}</h2>
              <Body text={text(texts, section.body)} headingLevel={3} />
            </section>
          );
        }

        return <Body key={i} text={text(texts, section.body)} />;
      })}
    </ContentPage>
    </>
  );
}
