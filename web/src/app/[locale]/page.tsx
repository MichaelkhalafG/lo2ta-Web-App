import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Arrow } from "@/components/Arrow";
import { ArrowButton } from "@/components/ArrowButton";
import { Body } from "@/components/ContentPage";
import { FOUNDERS, FounderPortrait } from "@/components/Founders";
import { HomeHero } from "@/components/home/HomeHero";
import { BuildingIcon, CalcIcon, ChartIcon } from "@/components/Icons";
import { JsonLd } from "@/components/JsonLd";
import { UnitCard, type CardWords } from "@/components/listing/UnitCard";
import { VerifiedStamp } from "@/components/VerifiedStamp";
import { cardWords } from "@/lib/cardWords";
import { TYPES, type Facets, type UnitCard as UnitCardData } from "@/lib/listing";
import { compoundIndex, unitFacets, unitList } from "@/lib/listingServer";
import { Link } from "@/i18n/navigation";
import { siteTexts, text } from "@/lib/core";
import { paths } from "@/lib/nav";
import { organization, website } from "@/lib/jsonLd";
import { company } from "@/lib/company";
import { describe, pageLocale } from "@/lib/page";
import { alternates, social } from "@/lib/seo";

export const revalidate = 300;

/** Illustrative hero figures (the boards' example sheet LK-NC-0124) until real units exist; labelled as an example. */
const EXAMPLE = { contract: 4_848_000, today: 6_900_000 };
/** The finds row: four on wide screens (Michael, review round 2026-12-05). */
const PICKS = 4;
/** The FAQ preview: the first four questions (fees, no markup, documents, verified). */
const FAQ_PREVIEW = [1, 2, 3, 4];

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  const texts = await siteTexts("home", locale);

  // The home page shares the layout's segment, so the title template does not reach it: the full title is set here.
  const title = `${t("siteName")} · ${["title_1", "title_2", "title_3"].map((k) => text(texts, `home.hero.${k}`)).join(" ")}`;
  const description = await describe(locale, "home");

  return { title: { absolute: title }, description, alternates: alternates("/", locale), ...social("/", locale, title, description) };
}

/*
 * The home page (review round 2026-12-05: "rich, full, crafted"): the hero sheet; the live figures under it; this
 * week's finds four across; the compounds with units beside the two tools; the review and the founders; the seller's
 * six steps on paper; the first questions. Every number is counted from the listed units (core unit-facets); every
 * word is a site text or an approved label.
 */
export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = await pageLocale(params);
  const [texts, about, faq, calc, reports, compoundTexts] = await Promise.all([
    siteTexts("home", locale),
    siteTexts("about", locale),
    siteTexts("faq", locale),
    siteTexts("calculator", locale),
    siteTexts("reports", locale),
    siteTexts("compounds", locale),
  ]);
  const [common, unit, home, nav, page, cw] = await Promise.all([
    getTranslations("common"),
    getTranslations("listing.unit"),
    getTranslations("home"),
    getTranslations("nav"),
    getTranslations("listing.page"),
    getTranslations("listing.compounds"),
  ]);
  const tx = (key: string) => text(texts, `home.${key}`);
  // "لقطات الأسبوع": the units the team tagged, topped up with the newest so the row is full (PLAN D28; D236).
  const [tagged, newest, words, facets, compounds, facts] = await Promise.all([
    unitList({ deal: true }, locale, PICKS),
    unitList({ sort: "newest" }, locale, PICKS * 2),
    cardWords(locale),
    unitFacets(locale),
    compoundIndex(locale),
    company(locale),
  ]);
  const seen = new Set(tagged.data.map((u) => u.code));
  const cards = [...tagged.data, ...newest.data.filter((u) => !seen.has(u.code))].slice(0, PICKS);
  const recent = tagged.data.length === 0;

  return (
    <>
      <JsonLd data={[organization(locale, facts), website(locale)]} />
      <HomeHero
        contract={EXAMPLE.contract}
        today={EXAMPLE.today}
        words={{
          title1: tx("hero.title_1"),
          title2: tx("hero.title_2"),
          title3: tx("hero.title_3"),
          lead: tx("hero.lead"),
          ctaPrimary: tx("hero.cta_primary"),
          ctaSecondary: tx("hero.cta_secondary"),
          note: tx("hero.example_note"),
          contract: tx("hero.contract_label"),
          find: tx("hero.find_label"),
          today: tx("hero.today_label"),
          currency: common("currency"),
          sheet: unit("code"),
          stamp: tx("trust.stamp"),
          deal: words.deal,
        }}
      />
      <Figures facets={facets} label={home("stats")} words={{ units: home("units"), verified: home("verified"), areas: home("areas"), compounds: home("compounds"), byType: home("byType") }} typeLabel={(t) => page(`type.${t}`)} />
      <Picks tx={tx} cards={cards} recent={recent} words={words} total={facets.total} />
      <CompoundsAndTools
        compounds={compounds.filter((c) => c.units > 0).slice(0, 6)}
        title={text(compoundTexts, "compounds.title")}
        count={(n) => cw("count", { count: n })}
        allCompounds={cw("index")}
        tools={[
          { href: paths.calculator, icon: <CalcIcon />, title: text(calc, "calculator.title"), body: text(calc, "calculator.intro") },
          { href: paths.reports, icon: <ChartIcon />, title: text(reports, "reports.title"), body: text(reports, "reports.intro") },
        ]}
      />
      <Review
        tx={tx}
        foundersTitle={home("founders")}
        founders={FOUNDERS.map((key) => ({ key, name: text(about, `about.${key}.name`), role: text(about, `about.${key}.role`) }))}
        aboutLabel={nav("aboutUs")}
        comma={locale === "ar" ? "، " : ", "}
      />
      <SellerBand tx={tx} />
      <FaqPreview
        title={text(faq, "faq.title")}
        intro={text(faq, "faq.intro")}
        all={home("faqAll")}
        pairs={FAQ_PREVIEW.map((n) => ({ q: text(faq, `faq.q${n}`), a: text(faq, `faq.a${n}`) }))}
      />
    </>
  );
}

type Tx = (key: string) => string;

/** A title shown in two weights, as on the boards: the last clause (after the last comma or full stop) quieter. */
function TwoTone({ title }: { title: string }) {
  const cut = Math.max(title.lastIndexOf("، "), title.lastIndexOf(", "), title.slice(0, -1).lastIndexOf(". "));
  if (cut < 0) return <>{title}</>;

  return (
    <>
      {title.slice(0, cut + 1)} <span className="font-extralight text-text-2">{title.slice(cut + 2)}</span>
    </>
  );
}

/** A section head: the title (and an optional line) at the reading start, an optional link at the end. */
function Head({ title, line, link, id }: { title: ReactNode; line?: string; link?: ReactNode; id: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="flex max-w-3xl flex-col gap-1.5">
        <h2 id={id} className="text-section-m md:text-section">
          {title}
        </h2>
        {line ? <p className="text-body text-text-2">{line}</p> : null}
      </div>
      {link}
    </div>
  );
}

/**
 * The live figures under the hero: four counts on one strip, each with a dimension tick, and the units by type as one
 * bar measured to scale. Counted from the listed units (core unit-facets); hidden while nothing is listed.
 */
function Figures({ facets, label, words, typeLabel }: { facets: Facets; label: string; words: Record<"units" | "verified" | "areas" | "compounds" | "byType", string>; typeLabel: (t: string) => string }) {
  if (facets.total === 0) return null;
  const figures: [number, string][] = [
    [facets.total, words.units],
    [facets.verified, words.verified],
    [facets.place_count, words.areas],
    [facets.compounds.length, words.compounds],
  ];
  const types = TYPES.map((t) => ({ t, n: facets.types[t] ?? 0 })).filter((x) => x.n > 0);
  const shades = ["bg-text-1", "bg-text-2", "bg-text-3", "bg-line-strong"];

  return (
    <section aria-label={label} className="px-gutter-mobile pt-6 pb-2 lg:px-gutter">
      <div className="grid overflow-hidden rounded-lg bg-surface-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <dl className="grid grid-cols-2 sm:grid-cols-4">
          {figures.map(([n, word], i) => (
            <div key={word} className={`relative flex flex-col-reverse justify-end gap-1 px-5 py-5 before:absolute before:start-5 before:top-0 before:h-2.5 before:w-px before:bg-text-3 md:px-6 md:before:start-6 ${i % 2 === 1 ? "border-s border-line" : ""} ${i >= 2 ? "border-t border-line sm:border-t-0" : ""} ${i === 2 ? "sm:border-s" : ""}`}>
              <dt className="text-small text-text-2">{word}</dt>
              <dd dir="ltr" className={`self-start text-[2rem] leading-tight font-light tabular ${i === 1 ? "text-verified" : "text-text-1"}`}>
                {n.toLocaleString("en")}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col justify-center gap-3 border-t border-line px-5 py-5 md:px-6 lg:border-t-0 lg:border-s">
          <span className="text-small text-text-2">{words.byType}</span>
          <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-xs">
            {types.map((x, i) => (
              <span key={x.t} className={shades[i % shades.length]} style={{ flexGrow: x.n }} />
            ))}
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small text-text-2">
            {types.map((x, i) => (
              <li key={x.t} className="flex items-center gap-2">
                <span aria-hidden="true" className={`size-2 rounded-[2px] ${shades[i % shades.length]}`} />
                {typeLabel(x.t)}
                <span dir="ltr" className="font-mono text-annotation text-text-1 tabular">
                  {x.n}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function Picks({ tx, cards, recent, words, total }: { tx: Tx; cards: UnitCardData[]; recent: boolean; words: CardWords; total: number }) {
  return (
    <section aria-labelledby="home-picks" className="flex flex-col gap-6 px-gutter-mobile py-section-m lg:px-gutter">
      <Head
        id="home-picks"
        title={tx("picks.title")}
        line={recent ? tx("picks.recent") : tx("picks.subtitle")}
        link={
          <Link href={paths.opportunities} className="lk-link gap-3 text-body whitespace-nowrap">
            {tx("picks.all")}
            <span className="font-mono text-annotation text-text-2 tabular" dir="ltr">
              {total}
            </span>
            <Arrow />
          </Link>
        }
      />
      {cards.length === 0 ? (
        <p className="border-t border-line pt-6 text-body text-text-2">{tx("picks.empty")}</p>
      ) : (
        // Phones: one card per view in a swipe row, the next one peeking (review round 2026-12-05, note 8); tablets two
        // across, wide screens four.
        <div className="relative -mx-gutter-mobile flex snap-x snap-mandatory scroll-px-gutter-mobile gap-3 overflow-x-auto px-gutter-mobile pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-4">
          {cards.map((unit) => (
            <div key={unit.code} className="flex w-[86%] shrink-0 snap-start flex-col sm:w-auto [&>article]:flex-1">
              <UnitCard unit={unit} words={words} />
            </div>
          ))}
          {/* Fewer finds than columns: the empty slot becomes the way on to every unit, drawn as an index sheet. */}
          {cards.length < PICKS ? (
            <Link href={paths.opportunities} className="lk-panel flex min-h-64 w-[86%] shrink-0 snap-start flex-col justify-between p-6 hover:opacity-82 sm:w-auto">
              <span className="text-h1 text-text-1 tabular" dir="ltr">
                {total}
              </span>
              <span className="flex items-center justify-between gap-3 border-t border-line pt-3 text-body font-medium">
                {tx("picks.all")}
                <Arrow />
              </span>
            </Link>
          ) : null}
        </div>
      )}
    </section>
  );
}

type Tool = { href: string; icon: ReactNode; title: string; body: string };

/**
 * The compounds that have units, each with its count drawn as a bar against the largest, beside the two tools (the
 * exit calculator, reports and indicators) as two panels.
 */
function CompoundsAndTools({
  compounds,
  title,
  count,
  allCompounds,
  tools,
}: {
  compounds: { slug: string; name: string; place: string[]; units: number }[];
  title: string;
  count: (n: number) => string;
  allCompounds: string;
  tools: Tool[];
}) {
  const most = Math.max(1, ...compounds.map((c) => c.units));

  return (
    <section className="grid grid-cols-[minmax(0,1fr)] gap-4 px-gutter-mobile pb-section-m lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:px-gutter">
      {compounds.length > 0 ? (
        <div className="flex flex-col gap-4 rounded-lg bg-surface-1 p-5 md:p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 className="flex items-center gap-2.5 text-h2-m md:text-h2">
              <BuildingIcon className="text-text-3" />
              {title}
            </h2>
            <Link href={paths.compounds} className="lk-link gap-2.5 text-small whitespace-nowrap">
              {allCompounds}
              <Arrow className="w-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-x-6 sm:grid-cols-2">
            {compounds.map((c) => (
              <li key={c.slug} className="border-t border-line">
                <Link href={`/compounds/${c.slug}`} className="flex flex-col gap-2 py-3 hover:opacity-82">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-body font-medium text-text-1">{c.name}</span>
                    <span className="shrink-0 text-small text-text-2">{count(c.units)}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="min-w-0 flex-1 truncate text-small text-text-3">{c.place.join("، ")}</span>
                    <span aria-hidden="true" className="relative h-1 w-24 shrink-0 rounded-full bg-surface-3">
                      <span className="absolute inset-y-0 start-0 rounded-full bg-gold" style={{ width: `${Math.round((c.units / most) * 100)}%` }} />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-1">
        {tools.map((tool) => (
          <Link key={tool.href} href={tool.href} className="flex flex-col gap-2.5 rounded-lg bg-surface-1 p-5 transition-colors hover:bg-surface-2 md:p-6">
            <span className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2.5 text-h3 font-medium text-text-1">
                <span className="grid size-8 place-items-center rounded-sm bg-surface-3 text-gold">{tool.icon}</span>
                {tool.title}
              </span>
              <Arrow className="w-4 text-text-2" />
            </span>
            <span className="line-clamp-3 text-small text-text-2">{tool.body}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/**
 * How a unit is reviewed (notes 3 to 5 of the review round): the title, the body and the two founders' real
 * portraits (the same as on About, side by side and equal) at the reading start; at the end the review table with
 * the verified stamp beside the title's line, next to the table. No sub-labels naming the partners in the table.
 */
function Review({
  tx,
  foundersTitle,
  founders,
  aboutLabel,
  comma,
}: {
  tx: Tx;
  foundersTitle: string;
  founders: { key: (typeof FOUNDERS)[number]; name: string; role: string }[];
  aboutLabel: string;
  comma: string;
}) {
  const rows: { mark: string; key: string; sub: boolean; verified?: boolean }[] = [
    { mark: "01", key: "step1", sub: false },
    { mark: "02", key: "step2", sub: true },
    { mark: "03", key: "step3", sub: true },
    { mark: "✓", key: "verified", sub: true, verified: true },
  ];

  return (
    <section aria-labelledby="home-review" className="border-t border-line bg-bg-1 px-gutter-mobile py-section-m lg:px-gutter">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <div className="flex flex-col gap-5">
          <h2 id="home-review" className="text-section-m md:text-section">
            <TwoTone title={tx("trust.title")} />
          </h2>
          <p className="text-body text-text-2">{tx("trust.body")}</p>
          <div className="mt-2 flex flex-col gap-3">
            <span className="text-small text-text-3">{foundersTitle}</span>
            <ul className="grid grid-cols-2 gap-3">
              {founders.map((f) => (
                <li key={f.key} className="flex flex-col gap-3 rounded-lg bg-surface-1 p-3">
                  <FounderPortrait name={f.key} alt={`${f.name}${comma}${f.role}`} className="aspect-[4/5] w-full rounded-sm" sizes="(min-width: 1024px) 200px, 45vw" />
                  <span className="flex flex-col gap-0.5 px-1">
                    <span className="text-body font-medium text-text-1">{f.name}</span>
                    <span className="text-small text-text-3">{f.role}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Link href={paths.aboutUs} className="lk-link gap-2.5 self-start text-small">
              {aboutLabel}
              <Arrow className="w-4" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-end justify-between gap-6">
            <div aria-hidden="true" className="hidden flex-1 grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.3fr)] gap-x-2 px-6 text-annotation font-normal text-text-3 md:grid">
              <span>{tx("trust.col_item")}</span>
              <span>{tx("trust.col_how")}</span>
              <span>{tx("trust.col_what")}</span>
            </div>
            <VerifiedStamp label={tx("trust.stamp")} className="shrink-0" />
          </div>
          <div className="lk-panel rounded-xl px-5 md:px-6">
            {rows.map((row, i) => (
              <div key={row.key} className={`grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-2 py-5 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1.3fr)] ${i > 0 ? "border-t border-line" : ""}`}>
                <span className={`pt-1 font-mono text-annotation ${row.verified ? "text-verified" : "text-text-3"}`}>{row.mark}</span>
                <div className="flex flex-col gap-1">
                  <h3 className={`text-[1.0625rem] leading-snug font-medium ${row.verified ? "text-verified" : ""}`}>{tx(`trust.${row.key}_title`)}</h3>
                  {row.sub ? <span className="text-small text-text-3">{tx(`trust.${row.key}_sub`)}</span> : null}
                </div>
                <p className="col-start-2 pt-2 text-small text-text-2 md:col-start-auto md:pt-0">{tx(`trust.${row.key}_text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** The seller's six steps on the page's one paper band: the pitch at the reading start, the steps in two columns. */
function SellerBand({ tx }: { tx: Tx }) {
  const steps = [1, 2, 3, 4, 5, 6];

  return (
    <section aria-labelledby="home-seller" className="grid gap-8 bg-paper px-gutter-mobile py-section-m text-paper-ink lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-12 lg:px-gutter">
      <div className="flex flex-col gap-4">
        <span className="text-small font-medium text-gold-ink">{tx("seller.kicker")}</span>
        <h2 id="home-seller" className="text-section-m md:text-section">
          {tx("seller.title")}
        </h2>
        <p className="text-body text-paper-ink-2">{tx("seller.body")}</p>
        <div className="mt-2 flex flex-col items-start gap-2">
          <ArrowButton href={paths.sell} tone="paper">
            {tx("seller.cta")}
          </ArrowButton>
          <span className="text-small text-paper-ink-2">{tx("seller.note")}</span>
        </div>
      </div>
      <ol className="grid gap-x-8 sm:grid-cols-2">
        {steps.map((n) => (
          <li key={n} className="grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-t border-paper-line/70 py-4">
            <span className="font-mono text-annotation text-gold-ink">{String(n).padStart(2, "0")}</span>
            <span className="text-[1.0625rem] font-medium">{tx(`seller.step${n}`)}</span>
            <span className="col-start-2 text-small text-paper-ink-2">{tx(`seller.step${n}_text`)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The first questions, open in place; the rest on the FAQ page. */
function FaqPreview({ title, intro, all, pairs }: { title: string; intro: string; all: string; pairs: { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="home-faq" className="grid gap-6 px-gutter-mobile py-section-m lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-12 lg:px-gutter">
      <div className="flex flex-col items-start gap-3">
        <h2 id="home-faq" className="text-section-m md:text-section">
          {title}
        </h2>
        <p className="text-body text-text-2">{intro}</p>
        <Link href={paths.faq} className="lk-link gap-2.5 text-small">
          {all}
          <Arrow className="w-4" />
        </Link>
      </div>
      <div className="flex flex-col">
        {pairs.map((p, i) => (
          <details key={i} className={`group ${i > 0 ? "border-t border-line" : ""}`}>
            <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[1.0625rem] font-medium text-text-1 [&::-webkit-details-marker]:hidden">
              {p.q}
              <span aria-hidden="true" className="relative size-3.5 shrink-0">
                <span className="absolute inset-x-0 top-1/2 h-px bg-text-2" />
                <span className="absolute inset-y-0 start-1/2 w-px bg-text-2 transition-transform group-open:scale-y-0" />
              </span>
            </summary>
            <div className="lk-content pb-5 text-body text-text-2">
              <Body text={p.a} headingLevel={4} />
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
