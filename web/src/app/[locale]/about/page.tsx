import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Body, SheetRule } from "@/components/ContentPage";
import { Crumbs } from "@/components/JsonLd";
import { textPageMetadata } from "@/components/TextPage";
import { blocks } from "@/lib/blocks";
import { siteTexts, text } from "@/lib/core";
import { pageLocale } from "@/lib/page";

export const revalidate = 300;

const PATH = "/about";
const LABEL = "LK-A2";

const FOUNDERS = ["tawfik", "enas"] as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("about", PATH, locale);
}

/**
 * About (PLAN 1.2; REV 5 part 3 boards): the client's own texts (Michael 2026-11-26), unchanged, laid out as chapters
 * of one drawing sheet. Each chapter has its sheet number, its title at the reading start and its text at the end:
 * 1 "The problem" and 2 "The idea" (titles approved by Michael 2026-11-29) hold the two halves of the platform story,
 * by paragraph; 3 is "how Lokta works", each audience a row; 4 is the founders as two signatures on one sheet, two
 * equal columns with a drawn portrait plate each. The chapters ease in as they scroll into view (CSS only).
 */
export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const locale = await pageLocale(params);
  const [texts, unit] = await Promise.all([siteTexts("about", locale), getTranslations({ locale, namespace: "listing.unit" })]);
  const t = (key: string) => text(texts, `about.${key}`);
  const story = t("story").split(/\n\s*\n/).filter((p) => p.trim() !== "");
  const half = Math.ceil(story.length / 2);
  const how = blocks(t("how"));
  const howList = how.find((b) => b.kind === "list");
  const howRest = how.filter((b) => b.kind === "paragraph");
  const total = 4;
  const sheet = (n: number) => ({ label: unit("code"), n, total });

  return (
    <article className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-16 md:pb-section">
      <Crumbs locale={locale} trail={[[t("title"), PATH]]} />
      <header className="flex max-w-4xl flex-col gap-6 md:mt-6">
        <span className="font-mono text-annotation text-text-3" dir="ltr">
          {LABEL}
        </span>
        <h1 className="text-display-m md:text-display">{t("title")}</h1>
        <p className="max-w-3xl text-[1.1875rem] leading-[1.85] text-text-2 md:text-[1.375rem]">{t("intro")}</p>
      </header>

      <Chapter id="about-problem" title={t("chapter_problem")} sheet={sheet(1)}>
        <Story paragraphs={story.slice(0, half)} />
      </Chapter>

      {story.length > half ? (
        <Chapter id="about-idea" title={t("chapter_idea")} sheet={sheet(2)}>
          <Story paragraphs={story.slice(half)} />
        </Chapter>
      ) : null}

      <Chapter id="about-how" title={t("how_title")} sheet={sheet(3)} wide>
        {howList && howList.kind === "list" ? (
          <ol className="flex flex-col">
            {howList.items.map((item, i) => (
              <li key={i} className={`grid gap-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 ${i > 0 ? "border-t border-line" : ""}`}>
                <div className="flex flex-col gap-3">
                  <span className="font-mono text-annotation text-text-3" dir="ltr">
                    {String(i + 1).padStart(2, "0")} / {String(howList.items.length).padStart(2, "0")}
                  </span>
                  {item.lead ? <h3 className="text-h2-m text-text-1 md:text-[1.75rem] md:leading-[1.4]">{item.lead}</h3> : null}
                </div>
                <p className="text-body text-text-2 md:pt-8">{item.text}</p>
              </li>
            ))}
          </ol>
        ) : (
          <Body text={t("how")} headingLevel={3} />
        )}
        {howRest.length > 0 ? (
          <div className="lk-sc-up mt-10 flex max-w-[46rem] flex-col gap-6 border-t border-line pt-12 text-[1.375rem] leading-[1.75] font-light text-text-1 md:text-[1.75rem]">
            {howRest.map((b, i) => (b.kind === "paragraph" ? <p key={i}>{b.inline.lead ? `${b.inline.lead} ${b.inline.text}` : b.inline.text}</p> : null))}
          </div>
        ) : null}
      </Chapter>

      <Chapter id="about-founders" title={t("founders_title")} sheet={sheet(4)} wide>
        {/* Two signatures on one sheet: one frame, two equal columns, the same parts in the same order. */}
        <div className="relative grid rounded-xs border border-line md:grid-cols-2">
          {(["start-0 top-0 border-s border-t", "end-0 top-0 border-e border-t", "start-0 bottom-0 border-s border-b", "end-0 bottom-0 border-e border-b"] as const).map((c) => (
            <span key={c} aria-hidden="true" className={`absolute -m-px size-4 border-text-3 ${c}`} />
          ))}
          {FOUNDERS.map((key, i) => (
            <section key={key} aria-labelledby={`founder-${key}`} className={`lk-content flex flex-col gap-6 p-6 md:p-10 ${i > 0 ? "border-t border-line md:border-t-0 md:border-s" : ""}`}>
              <Portrait name={key} alt={`${t(`${key}.name`)}${locale === "ar" ? "، " : ", "}${t(`${key}.role`)}`} />
              <header className="flex flex-col gap-2">
                <h3 id={`founder-${key}`} className="text-h2-m text-text-1 md:text-h2">
                  {t(`${key}.name`)}
                </h3>
                <p className="text-small text-text-3">{t(`${key}.role`)}</p>
              </header>
              <p className="text-[1.25rem] leading-[1.7] font-light text-text-1">{t(`${key}.title`)}</p>
              <div className="text-body text-text-2">
                <Body text={t(`${key}.body`)} headingLevel={4} />
              </div>
            </section>
          ))}
        </div>
      </Chapter>
    </article>
  );
}

/** One chapter of the sheet: the rule, the sheet number, the title at the reading start and the content beside it. */
function Chapter({ id, title, sheet, wide = false, children }: { id: string; title: string; sheet: { label: string; n: number; total: number }; wide?: boolean; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="mt-section-m md:mt-section">
      <SheetRule />
      <div className={`mt-12 grid gap-10 md:mt-16 ${wide ? "" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"}`}>
        <div className="lk-sc-up flex flex-col items-start gap-6">
          <dl className="grid grid-cols-[auto_auto] items-center rounded-xs border border-frame text-small">
            <dt className="border-e border-line px-3.5 py-2 text-text-3">{sheet.label}</dt>
            <dd className="px-3.5 py-2 font-mono text-annotation text-text-2" dir="ltr">
              {LABEL} · <span className="text-body font-medium text-text-1">{String(sheet.n).padStart(2, "0")}</span> / {String(sheet.total).padStart(2, "0")}
            </dd>
          </dl>
          <h2 id={id} className="text-section-m md:text-section">
            {title}
          </h2>
        </div>
        <div className="lk-sc-up min-w-0">{children}</div>
      </div>
    </section>
  );
}

/** The story's paragraphs: the first in a larger, lighter voice, the rest as reading text. */
function Story({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="lk-content flex max-w-[46rem] flex-col gap-6">
      {paragraphs.map((p, i) => (
        <p key={i} className={i === 0 ? "text-[1.5rem] leading-[1.6] font-light text-text-1 md:text-[1.875rem]" : "text-lead text-text-2"}>
          {p}
        </p>
      ))}
    </div>
  );
}

/**
 * A founder's portrait (the client's photos, 2026-12-04): both cropped, sized, framed and graded the same way, so
 * neither looks more important (faces at the same scale, the eyes on the same line, the same light highlight
 * roll-off and vignette; skin tones untouched). WebP without metadata, 240 and 384 px wide; named by name and role.
 */
function Portrait({ name, alt }: { name: (typeof FOUNDERS)[number]; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- two fixed sizes prepared in advance; next/image would add a third copy
    <img
      src={`/about/founder-${name}-240.webp`}
      srcSet={`/about/founder-${name}-240.webp 240w, /about/founder-${name}-384.webp 384w`}
      sizes="(min-width: 768px) 192px, 160px"
      width={240}
      height={300}
      alt={alt}
      loading="lazy"
      decoding="async"
      className="aspect-[4/5] w-40 rounded-md bg-surface-1 object-cover md:w-48"
    />
  );
}
