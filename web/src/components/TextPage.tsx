import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { siteTexts, text, type Texts } from "@/lib/core";
import { breadcrumbs, faqPage } from "@/lib/jsonLd";
import { describe, pageMetadata } from "@/lib/page";
import { Body, ContentPage, SheetRule } from "./ContentPage";
import { JsonLd } from "./JsonLd";

/**
 * A page made of site texts (PLAN 6): `{group}.title`, `{group}.intro`, then sections. A section is either a body
 * key (paragraphs) or a titled pair. A FAQ page lists its question and answer pairs in topics (PLAN Q35): each topic is
 * a sheet of its own, so a FAQ section is the page's only section.
 */
export type FaqTopic = { id: string; letter: string; title: string; pairs: [string, string][] };
export type Section = { body: string } | { title: string; body: string } | { faq: FaqTopic[] };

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
  const topics = sections.flatMap((section) => ("faq" in section ? section.faq : []));
  const faq = topics.flatMap((topic) => topic.pairs.map(([q, a]): [string, string] => [text(texts, q), text(texts, a)]));
  const intro = texts[introKey] ? text(texts, introKey) : undefined;

  return (
    <>
      <JsonLd data={breadcrumbs([[common("home"), "/"], [title, path]], locale)} />
      {faq.length > 0 ? <JsonLd data={faqPage(faq)} /> : null}
      {topics.length > 0 ? (
        <ContentPage label={label} title={title} intro={intro} sheets nav={<TopicIndex topics={topics} texts={texts} label={title} />}>
          {topics.map((topic, i) => (
            <FaqSheet key={topic.id} topic={topic} texts={texts} first={i === 0} />
          ))}
        </ContentPage>
      ) : (
        <ContentPage label={label} title={title} intro={intro}>
          {sections.map((section, i) => {
            if ("faq" in section) {
              return null;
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
      )}
    </>
  );
}

/** The topic index under the intro (FAQ board): one link per topic, its letter, title and number of questions. */
function TopicIndex({ topics, texts, label }: { topics: FaqTopic[]; texts: Texts; label: string }) {
  return (
    <nav aria-label={label} className="mt-4">
      <ul className="flex flex-wrap gap-2.5">
        {topics.map((topic) => (
          <li key={topic.id}>
            <a href={`#${topic.id}`} className="flex min-h-11 items-center gap-3 rounded-sm bg-surface-1 px-4 text-small text-text-1 transition-colors duration-200 hover:bg-surface-2">
              <span aria-hidden="true" className="font-mono text-annotation font-medium" dir="ltr">
                {topic.letter}
              </span>
              {text(texts, topic.title)}
              <span aria-hidden="true" className="font-mono text-annotation text-text-3" dir="ltr">
                {topic.pairs.length}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One topic as a sheet (FAQ board): the rule, the letter and title at the reading start, the questions beside them. */
function FaqSheet({ topic, texts, first }: { topic: FaqTopic; texts: Texts; first: boolean }) {
  const heading = `${topic.id}-title`;

  return (
    <section id={topic.id} aria-labelledby={heading} className={`scroll-mt-24 ${first ? "mt-10 md:mt-14" : "mt-section-m md:mt-section"}`}>
      <SheetRule />
      <div className="mt-10 grid gap-6 md:mt-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-10">
        <div className="lk-sc-up flex flex-row items-baseline gap-4 lg:sticky lg:top-28 lg:flex-col lg:items-start lg:gap-3 lg:self-start">
          <span aria-hidden="true" className="text-[3rem] leading-none font-semibold text-text-1 md:text-[6.5rem]" dir="ltr">
            {topic.letter}
          </span>
          <h2 id={heading} className="text-section-m md:text-[2.25rem] md:leading-[1.3]">
            {text(texts, topic.title)}
          </h2>
        </div>
        <dl className="lk-content lk-sc-up flex max-w-[46rem] flex-col">
          {topic.pairs.map(([q, a], n) => (
            <div key={q} className={`flex flex-col gap-4 py-8 md:py-10 ${n > 0 ? "border-t border-line" : "pt-0 md:pt-2"}`}>
              <dt className="text-h2-m text-text-1 md:text-[1.875rem] md:leading-[1.4]">{text(texts, q)}</dt>
              <dd className="text-body text-text-2">
                <Body text={text(texts, a)} headingLevel={3} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
