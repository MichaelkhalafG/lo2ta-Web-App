import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Crumbs, JsonLd } from "@/components/JsonLd";
import { FeaturedCard } from "@/components/listing/FeaturedCard";
import { FilterPanel, type Option, type PlaceNode } from "@/components/listing/FilterPanel";
import { FilterPendingProvider, PendingResults } from "@/components/listing/FilterPending";
import { ShowMore } from "@/components/listing/ShowMore";
import { SortForm } from "@/components/listing/SortForm";
import { UnitCard } from "@/components/listing/UnitCard";
import { Link } from "@/i18n/navigation";
import { cardWords } from "@/lib/cardWords";
import { areaTree, siteTexts, text } from "@/lib/core";
import { DELIVERY_STATES, filterQuery, isFiltered, LIST_KEYS, money, parseFilters, placeName, showsFeatured, SORTS, TYPES, without, type Filters, type ListKey, type RangeKey } from "@/lib/listing";
import { unitFacets, unitList } from "@/lib/listingServer";
import { itemList } from "@/lib/jsonLd";
import { describe, pageLocale, pageMetadata } from "@/lib/page";

const PATH = "/opportunities";
/** The range filters, in pairs, with the label of each pair. */
const RANGES: { label: "ownerRange" | "installmentRange" | "totalRange"; low: RangeKey; high: RangeKey }[] = [
  { label: "ownerRange", low: "owner_min", high: "owner_max" },
  { label: "installmentRange", low: "installment_min", high: "installment_max" },
  { label: "totalRange", low: "total_min", high: "total_max" },
];

/**
 * Opportunities (board 06.2, PLAN 1.2, 2.5; rebuilt in the review round of 2026-12-05, note 10): the filters as a
 * sticky sidebar (a full-screen sheet on phones), the results three across beside it, the set filters as removable
 * chips above them, the week's لقطة wide on page 1 of the plain list. Server-rendered, 24 a page with real page URLs
 * and "show more" (Michael 2026-11-22). Page n has its own canonical; any filter makes the page noindex, follow.
 */
export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/opportunities">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const filters = parseFilters(await searchParams);
  const texts = await siteTexts("opportunities", locale);
  const t = await getTranslations({ locale, namespace: "listing.page" });
  const path = filters.page ? `${PATH}?page=${filters.page}` : PATH;

  const title = filters.page ? t("titlePage", { title: text(texts, "opportunities.title"), page: filters.page }) : text(texts, "opportunities.title");

  // A filter, a sort or the list view is a variant of the page (H2): noindex, follow, canonical to the clean page.
  return pageMetadata(path, locale, title, await describe(locale, "opportunities"), { kind: isFiltered(filters) || filters.view !== undefined ? "variant" : "public" });
}

export default async function OpportunitiesPage({ params, searchParams }: PageProps<"/[locale]/opportunities">) {
  const locale = await pageLocale(params);
  const filters = parseFilters(await searchParams);
  const featuredOn = showsFeatured(filters);
  const [texts, t, common, words, areas, facets, list, deals] = await Promise.all([
    siteTexts("opportunities", locale),
    getTranslations("listing.page"),
    getTranslations("common"),
    cardWords(locale),
    areaTree(locale),
    unitFacets(locale),
    unitList(filters, locale),
    featuredOn ? unitList({ deal: true }, locale, 1) : Promise.resolve(null),
  ]);
  const action = locale === "en" ? `/en${PATH}` : PATH;
  const listView = filters.view === "list";
  const query = filterQuery({ ...filters, page: undefined });
  const featured = deals?.data[0] ?? null;
  const cards = featured ? list.data.filter((u) => u.code !== featured.code) : list.data;
  const at = (f: Filters) => {
    const q = filterQuery(f);
    return q ? `${PATH}?${q}` : PATH;
  };
  const viewHref = (v: "grid" | "list") => at({ ...filters, view: v, page: undefined });

  // The panel's choices, each with its count of listed units (core unit-facets); places with no units are left out
  // unless chosen.
  const counted = (slug: string) => facets.places[slug] ?? 0;
  const keep = (slug: string) => counted(slug) > 0 || (filters.area ?? []).includes(slug);
  const places: PlaceNode[] = areas
    .filter((gov) => keep(gov.slug))
    .map((gov) => ({
      slug: gov.slug,
      name: gov.name,
      count: counted(gov.slug),
      areas: gov.areas
        .filter((a) => keep(a.slug))
        .map((a) => ({ slug: a.slug, name: a.name, count: counted(a.slug), districts: a.districts.filter((d) => keep(d.slug)).map((d) => ({ slug: d.slug, name: d.name, count: counted(d.slug) })) })),
    }));
  const types: Option[] = TYPES.map((type) => ({ value: type, label: t(`type.${type}`), count: facets.types[type] ?? 0 }));
  const delivery: Option[] = [
    ...DELIVERY_STATES.filter((s) => (facets.delivery_statuses[s] ?? 0) > 0).map((s) => ({ value: s, label: t(s === "ready" ? "ready" : "underConstruction"), count: facets.delivery_statuses[s] })),
    ...Object.entries(facets.delivery_years).map(([year, n]) => ({ value: year, label: year, count: n })),
  ];
  const named = (list: { slug: string; name: string; count: number }[]): Option[] => list.map((x) => ({ value: x.slug, label: x.name, count: x.count }));

  // The set filters as chips, each a link to the same page without it.
  const label: Record<ListKey, (v: string) => string> = {
    type: (v) => t(`type.${v}`),
    area: (v) => placeName(areas, v) ?? v,
    compound: (v) => facets.compounds.find((c) => c.slug === v)?.name ?? v,
    developer: (v) => facets.developers.find((d) => d.slug === v)?.name ?? v,
    bedrooms: (v) => `${t("bedrooms")}: ${v === "5" ? t("bedroomsTop", { count: 5 }) : v}`,
    delivery: (v) => (v === "ready" ? t("ready") : v === "under_construction" ? t("underConstruction") : `${t("delivery")}: ${v}`),
  };
  const chips: { label: string; href: string }[] = [
    ...LIST_KEYS.flatMap((key) => (filters[key] ?? []).map((v) => ({ label: label[key](v), href: at(without(filters, key, v)) }))),
    ...RANGES.filter((r) => filters[r.low] || filters[r.high]).map((r) => {
      const low = filters[r.low];
      const high = filters[r.high];
      const amount = low && high ? t("between", { min: money(low), max: money(high) }) : low ? t("atLeast", { amount: money(low) }) : t("upTo", { amount: money(high) });
      return { label: `${t(r.label)}: ${amount}`, href: at(without(without(filters, r.low), r.high)) };
    }),
    ...(filters.verified ? [{ label: t("verifiedOnly"), href: at(without(filters, "verified")) }] : []),
  ];

  return (
    <section className="px-gutter-mobile pt-6 pb-section-m lg:px-gutter">
      <Crumbs locale={locale} trail={[[text(texts, "opportunities.title"), PATH]]} />
      {list.data.length > 0 ? <JsonLd data={itemList(list.data.filter((u) => u.slug).map((u) => `/units/${u.slug}`), locale)} /> : null}
      <header data-sheet-inert className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2 pt-2 pb-6">
        <h1 className="text-h1-m md:text-h1">{text(texts, "opportunities.title")}</h1>
        <p className="max-w-xl text-body text-text-2">
          <strong className="text-text-1">{t("count", { count: facets.total })}</strong> {text(texts, "opportunities.intro")}
        </p>
      </header>

      <FilterPendingProvider>
        <div className="grid gap-5 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:items-start lg:gap-8">
          <FilterPanel
            path={PATH}
            action={action}
            filters={filters}
            total={list.meta.total}
            locale={locale}
            types={types}
            places={places}
            compounds={named(facets.compounds)}
            developers={named(facets.developers)}
            delivery={delivery}
            words={{
              filters: t("filters"),
              close: t("close"),
              types: t("types"),
              area: t("area"),
              compound: t("compound"),
              developer: t("developer"),
              bedrooms: t("bedrooms"),
              delivery: t("delivery"),
              ownerRange: t("ownerRange"),
              installmentRange: t("installmentRange"),
              totalRange: t("totalRange"),
              min: t("min"),
              max: t("max"),
              noMatch: t("noMatch"),
              clearAll: t("clearAll"),
              verifiedOnly: t("verifiedOnly"),
              showResults: t("showResults"),
              updating: t("updating"),
              currency: common("currency"),
              search: t.raw("search") as string,
            }}
          />

          <PendingResults className="min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-body text-text-1" aria-live="polite">
                <strong className="font-medium">{t("units", { count: list.meta.total })}</strong>
                {list.meta.last_page > 1 ? <span className="ms-3 text-small text-text-3">{t("pageOf", { page: list.meta.page, last: list.meta.last_page })}</span> : null}
              </p>
              <div className="flex items-center gap-3">
                <SortForm path={PATH} action={action} filters={filters} sorts={SORTS.map((s) => ({ value: s, label: t(`sorts.${s}`) }))} label={t("sort")} apply={t("apply")} />
                <nav aria-label={t("view")} className="lk-tabs hidden p-1 md:inline-flex">
                  {(["grid", "list"] as const).map((v) => (
                    <Link key={v} href={viewHref(v)} aria-current={(listView ? "list" : "grid") === v ? "true" : undefined} className="lk-tab min-h-9 px-3.5 text-small">
                      {t(`views.${v}`)}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>

            {chips.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="sr-only">{t("active")}</span>
                {chips.map((chip) => (
                  <Link
                    key={chip.href + chip.label}
                    href={chip.href}
                    aria-label={t("remove", { name: chip.label })}
                    className="inline-flex min-h-8 items-center gap-2 rounded-full border border-line-strong bg-surface-1 ps-3 pe-2 text-small text-text-1 hover:border-text-3 hover:bg-surface-2"
                  >
                    {chip.label}
                    <svg aria-hidden="true" viewBox="0 0 10 10" className="size-2.5 fill-none stroke-text-2" strokeWidth="1.5">
                      <path d="M1 1l8 8M9 1L1 9" />
                    </svg>
                  </Link>
                ))}
                <Link href={at({ sort: filters.sort, view: filters.view })} className="lk-link ms-1 text-small">
                  {t("clearAll")}
                </Link>
              </div>
            ) : null}

            {featured ? <FeaturedCard unit={featured} words={words} label={t("weekDeal")} /> : null}

            {list.data.length === 0 ? (
              <div className="lk-panel flex flex-col items-center gap-5 rounded-xl px-8 py-10 text-center">
                <p className="text-lead text-text-2">{t("empty")}</p>
                {/* An empty result leads somewhere (UX register U10): back to every unit; the screen's one gold action. */}
                {isFiltered(filters) ? (
                  <Link href={PATH} className="lk-btn lk-btn-gold lk-btn-sm">
                    {t("clear")}
                  </Link>
                ) : null}
              </div>
            ) : (
              <div className={listView ? "flex flex-col border-b border-line" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
                {cards.map((unit, i) => (
                  <UnitCard key={unit.code} unit={unit} words={words} list={listView} priority={i === 0} />
                ))}
              </div>
            )}

            {list.meta.page < list.meta.last_page ? (
              <ShowMore
                key={`${query}-${list.meta.page}`}
                query={query}
                startPage={list.meta.page}
                lastPage={list.meta.last_page}
                words={words}
                list={listView}
                label={t("showMore")}
                loading={t("loading")}
              />
            ) : null}

            {list.meta.last_page > 1 ? (
              <nav aria-label={t("pages")} className="flex flex-wrap items-center justify-center gap-1 border-t border-line pt-5">
                {Array.from({ length: list.meta.last_page }, (_, i) => i + 1).map((n) => (
                  <Link
                    key={n}
                    href={at({ ...filters, page: n })}
                    aria-current={n === list.meta.page ? "page" : undefined}
                    className={`grid size-11 place-items-center rounded-sm font-mono text-small ${n === list.meta.page ? "bg-surface-3 text-text-1" : "text-text-2 hover:bg-surface-2"}`}
                  >
                    {n}
                  </Link>
                ))}
              </nav>
            ) : null}
          </PendingResults>
        </div>
      </FilterPendingProvider>
    </section>
  );
}
