import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ArrowButton } from "@/components/ArrowButton";
import { Arrow } from "@/components/Arrow";
import { HomeHero } from "@/components/home/HomeHero";
import { JsonLd } from "@/components/JsonLd";
import { UnitCard, type CardWords } from "@/components/listing/UnitCard";
import { VerifiedStamp } from "@/components/VerifiedStamp";
import { cardWords } from "@/lib/cardWords";
import type { UnitCard as UnitCardData } from "@/lib/listing";
import { unitList } from "@/lib/listingServer";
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

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const t = await getTranslations({ locale, namespace: "meta" });
  const texts = await siteTexts("home", locale);

  // The home page shares the layout's segment, so the title template does not reach it: the full title is set here.
  const title = `${t("siteName")} · ${["title_1", "title_2", "title_3"].map((k) => text(texts, `home.hero.${k}`)).join(" ")}`;
  const description = await describe(locale, "home");

  return { title: { absolute: title }, description, alternates: alternates("/", locale), ...social("/", locale, title, description) };
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const locale = await pageLocale(params);
  const texts = await siteTexts("home", locale);
  const common = await getTranslations("common");
  const tx = (key: string) => text(texts, `home.${key}`);
  // "لقطات الأسبوع": the units the team tagged; the newest three when none is tagged (PLAN D28).
  const [tagged, words, all, unit, facts] = await Promise.all([unitList({ deal: true }, locale, 3), cardWords(locale), unitList({}, locale, 1), getTranslations("listing.unit"), company(locale)]);
  const picks = tagged.data.length > 0 ? { cards: tagged.data, recent: false } : { cards: (await unitList({ sort: "newest" }, locale, 3)).data, recent: true };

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
      <Review tx={tx} />
      <SellerBand tx={tx} />
      <Picks tx={tx} cards={picks.cards} recent={picks.recent} words={words} total={all.meta.total} />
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

function Review({ tx }: { tx: Tx }) {
  const rows: { mark: string; key: string; verified?: boolean }[] = [
    { mark: "01", key: "step1" },
    { mark: "02", key: "step2" },
    { mark: "03", key: "step3" },
    { mark: "✓", key: "verified", verified: true },
  ];

  return (
    <section className="grid gap-16 px-gutter-mobile py-section-m lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24 lg:px-gutter lg:py-section">
      <div className="flex flex-col gap-7">
        <VerifiedStamp label={tx("trust.stamp")} className="self-start" />
        <h2 className="text-section-m md:text-[2.875rem] md:leading-[1.35]">
          <TwoTone title={tx("trust.title")} />
        </h2>
        <p className="text-lead text-text-2">{tx("trust.body")}</p>
        <div className="mt-4 grid grid-cols-2 gap-5">
          {(["partner_architect", "partner_lawyer"] as const).map((key, i) => (
            <figure key={key} className={`flex flex-col gap-3 ${i === 1 ? "mt-12" : ""}`}>
              <span
                aria-hidden="true"
                className="aspect-[4/5] rounded-lg bg-surface-1 bg-[repeating-linear-gradient(135deg,transparent_0_11px,rgb(169_180_195/0.05)_11px_12px)]"
              />
              <figcaption className="text-small font-medium text-text-1">{tx(`trust.${key}`)}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4 self-center">
        <div aria-hidden="true" className="hidden grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.3fr)] px-8 text-annotation font-normal text-text-3 md:grid">
          <span>{tx("trust.col_item")}</span>
          <span>{tx("trust.col_how")}</span>
          <span>{tx("trust.col_what")}</span>
        </div>
        <div className="lk-panel rounded-xl px-6 md:px-8">
          {rows.map((row, i) => (
            <div key={row.key} className={`grid grid-cols-[3rem_minmax(0,1fr)] gap-x-2 py-8 md:grid-cols-[4rem_minmax(0,1fr)_minmax(0,1.3fr)] ${i > 0 ? "border-t border-line" : ""}`}>
              <span className={`pt-1.5 font-mono text-annotation ${row.verified ? "text-verified" : "text-text-3"}`}>{row.mark}</span>
              <div className="flex flex-col gap-1.5">
                <h3 className={`text-h3 font-medium ${row.verified ? "text-verified" : ""}`}>{tx(`trust.${row.key}_title`)}</h3>
                <span className="text-small text-text-3">{tx(`trust.${row.key}_sub`)}</span>
              </div>
              <p className="col-start-2 pt-3 text-body text-text-2 md:col-start-auto md:pt-0">{tx(`trust.${row.key}_text`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function SellerBand({ tx }: { tx: Tx }) {
  const steps = [1, 2, 3, 4, 5, 6];

  return (
    <section className="grid gap-14 bg-paper px-gutter-mobile py-section-m text-paper-ink lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-24 lg:px-gutter lg:py-[10.5rem]">
      <div className="flex flex-col gap-6">
        <span className="text-small font-medium text-gold-ink">{tx("seller.kicker")}</span>
        <h2 className="text-section-m md:text-[2.875rem] md:leading-[1.3]">{tx("seller.title")}</h2>
        <p className="text-lead text-paper-ink-2">{tx("seller.body")}</p>
        <div className="mt-3 flex flex-col items-start gap-3">
          <ArrowButton href={paths.sell} tone="paper">
            {tx("seller.cta")}
          </ArrowButton>
          <span className="text-small text-paper-ink-2">{tx("seller.note")}</span>
        </div>
      </div>
      <ol className="flex flex-col">
        {steps.map((n) => (
          <li
            key={n}
            className={`grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 gap-y-1 py-5 md:grid-cols-[3rem_12rem_minmax(0,1fr)] ${n > 1 ? "border-t border-paper-line/70" : ""}`}
          >
            <span className="font-mono text-annotation text-gold-ink">{String(n).padStart(2, "0")}</span>
            <span className="text-[1.125rem] font-medium">{tx(`seller.step${n}`)}</span>
            <span className="col-start-2 text-small text-paper-ink-2 md:col-start-auto">{tx(`seller.step${n}_text`)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Picks({ tx, cards, recent, words, total }: { tx: Tx; cards: UnitCardData[]; recent: boolean; words: CardWords; total: number }) {
  return (
    <section className="flex flex-col gap-12 px-gutter-mobile py-section-m lg:px-gutter lg:py-section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="flex flex-col gap-3">
          <h2 className="text-section-m md:text-section">{tx("picks.title")}</h2>
          <span className="text-body text-text-2">{recent ? tx("picks.recent") : tx("picks.subtitle")}</span>
        </div>
        <Link href={paths.opportunities} className="lk-link gap-3 text-body whitespace-nowrap">
          {tx("picks.all")}
          <span className="font-mono text-annotation text-text-2 tabular" dir="ltr">
            {total}
          </span>
          <Arrow />
        </Link>
      </div>
      {cards.length === 0 ? (
        <p className="border-t border-line pt-6 text-body text-text-2">{tx("picks.empty")}</p>
      ) : (
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((unit) => (
            <UnitCard key={unit.code} unit={unit} words={words} />
          ))}
          {/* Fewer finds than columns: the empty slot becomes the way on to every unit (design pass 2026-11-29),
              drawn as an index sheet: the count of units, the link at its foot. */}
          {cards.length < 3 ? (
            <Link
              href={paths.opportunities}
              className={`lk-panel min-h-64 flex-col justify-between p-6 hover:opacity-82 ${cards.length === 2 ? "hidden xl:flex" : "flex"}`}
            >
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
