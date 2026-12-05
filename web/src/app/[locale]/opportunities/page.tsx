import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Crumbs, JsonLd } from "@/components/JsonLd";
import { FeaturedCard } from "@/components/listing/FeaturedCard";
import { FilterForm } from "@/components/listing/FilterForm";
import { ShowMore } from "@/components/listing/ShowMore";
import { UnitCard } from "@/components/listing/UnitCard";
import { Link } from "@/i18n/navigation";
import { cardWords } from "@/lib/cardWords";
import { areaTree, siteTexts, text } from "@/lib/core";
import { filterQuery, INSTALLMENT_STEPS, isFiltered, money, OWNER_STEPS, panelFilterCount, parseFilters, placeName, showsFeatured, SORTS, TYPES } from "@/lib/listing";
import { unitList } from "@/lib/listingServer";
import { itemList } from "@/lib/jsonLd";
import { describe, pageLocale, pageMetadata } from "@/lib/page";

const PATH = "/opportunities";

/**
 * Opportunities (board 06.2, PLAN 1.2, 2.5; layout approved 2026-11-24): one filter bar, the week's لقطة wide on
 * page 1 of the plain list, then the cards, server-rendered, 24 a page with real page URLs and "show more" (Michael
 * 2026-11-22). Page n has its own canonical; any filter makes the page noindex, follow.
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
  const [texts, t, words, areas, list, deals] = await Promise.all([
    siteTexts("opportunities", locale),
    getTranslations("listing.page"),
    cardWords(locale),
    areaTree(locale),
    unitList(filters, locale),
    featuredOn ? unitList({ deal: true }, locale, 1) : Promise.resolve(null),
  ]);
  const listView = filters.view === "list";
  const query = filterQuery({ ...filters, page: undefined });
  const featured = deals?.data[0] ?? null;
  const cards = featured ? list.data.filter((u) => u.code !== featured.code) : list.data;
  const place = placeName(areas, filters.area);
  const panelCount = panelFilterCount(filters);
  const viewHref = (v: "grid" | "list") => {
    const q = filterQuery(filters, { view: v, page: undefined });
    return q ? `${PATH}?${q}` : PATH;
  };
  // One cell of the filter bar (REV 5 boards): on phones a labelled field in the open panel, on wide screens a cell
  // of the one bar, its label small above the value, hairlines between cells. Below 1536 px the type tabs take the
  // bar's first row and the filters its second (the English labels and "Any amount" were cut at 1280: X16).
  const cell = "flex flex-col gap-2 text-small text-text-2 md:shrink-0 md:justify-center md:gap-0.5 md:border-s md:border-line md:px-5 md:py-2 md:whitespace-nowrap";
  const select = "lk-field w-full px-4 text-body font-medium md:min-h-9 md:border-0 md:bg-transparent md:px-0 md:text-[0.9375rem]";

  return (
    <section className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-14 md:pb-section">
      <Crumbs locale={locale} trail={[[text(texts, "opportunities.title"), PATH]]} />
      {list.data.length > 0 ? <JsonLd data={itemList(list.data.filter((u) => u.slug).map((u) => `/units/${u.slug}`), locale)} /> : null}
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="mb-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:items-center lg:gap-10 md:mt-6">
          <h1 className="text-h1-m md:text-h1 xl:text-display">{text(texts, "opportunities.title")}</h1>
          <p className="text-body text-text-2">
            <strong className="text-text-1">{t("count", { count: list.meta.total })}</strong> {text(texts, "opportunities.intro")}
          </p>
        </header>

        {/* One filter bar read like a title block; on phones the type tabs scroll and the rest sits behind "تصفية". */}
        <FilterForm
          action={locale === "en" ? `/en${PATH}` : PATH}
          className="group flex flex-col rounded-lg bg-surface-1 p-1.5 md:flex-row md:flex-wrap md:items-stretch"
        >
          {listView ? <input type="hidden" name="view" value="list" /> : null}
          <fieldset className="relative flex min-w-0 gap-0.5 overflow-x-auto [scrollbar-width:none] md:order-1 md:basis-full md:border-b md:border-line md:pb-1.5 2xl:basis-auto 2xl:border-b-0 2xl:pb-0">
            <legend className="sr-only">{t("types")}</legend>
            {[undefined, ...TYPES].map((type) => (
              <label
                key={type ?? "all"}
                className="lk-tab min-h-control-lg shrink-0 px-4 text-body md:min-h-11 md:px-5 2xl:min-h-full"
              >
                <input type="radio" name="type" value={type ?? ""} defaultChecked={filters.type === type} className="sr-only" />
                {t(`type.${type ?? "all"}`)}
              </label>
            ))}
          </fieldset>

          <input type="checkbox" id="filters-toggle" className="peer/filters sr-only md:hidden" aria-controls="filters-panel" aria-label={t("filters")} />
          <div className="grid grid-cols-2 border-t border-line md:contents">
            <label
              htmlFor="filters-toggle"
              className="flex min-h-control-lg cursor-pointer items-center gap-2 px-4 text-body font-medium text-text-1 md:hidden"
            >
              {t("filters")}
              {panelCount > 0 ? (
                <span className="font-mono text-annotation text-text-2" dir="ltr">
                  · {panelCount}
                </span>
              ) : null}
              <svg aria-hidden="true" viewBox="0 0 10 6" className="ms-auto h-1.5 w-2.5 fill-none stroke-text-3" strokeWidth="1.5">
                <path d="M1 1l4 4 4-4" />
              </svg>
            </label>
            <label className={`${cell} border-s border-line px-4 pt-1.5 md:order-7 md:min-w-0 md:basis-28 md:flex-1`}>
              <span className="text-micro text-text-3">{t("sort")}</span>
              <select name="sort" defaultValue={filters.sort ?? "default"} className="min-h-control-md bg-transparent text-small font-medium text-text-1 md:text-[0.875rem]">
                {SORTS.map((s) => (
                  <option key={s} value={s}>
                    {t(`sorts.${s}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div id="filters-panel" data-panel className="hidden flex-col gap-5 border-t border-line px-3.5 pt-6 pb-3.5 peer-checked/filters:flex md:contents">
            <label className={`${cell} md:order-2 md:min-w-0 md:basis-36 md:flex-1 md:border-s-0 2xl:border-s`}>
              <span className="md:text-micro md:text-text-3">{t("area")}</span>
              <select name="area" defaultValue={filters.area ?? ""} className={select}>
                <option value="">{t("anyArea")}</option>
                {areas.map((gov) => (
                  <optgroup key={gov.slug} label={gov.name}>
                    <option value={gov.slug}>{t("allOf", { name: gov.name })}</option>
                    {gov.areas.map((area) => [
                      <option key={area.slug} value={area.slug}>
                        {area.name}
                      </option>,
                      ...area.districts.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {"  "}
                          {d.name}
                        </option>
                      )),
                    ])}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className={`${cell} md:order-3 md:min-w-0 md:basis-28 md:flex-1`}>
              <span className="md:text-micro md:text-text-3">{t("ownerMax")}</span>
              <select name="owner_max" defaultValue={filters.owner_max ? String(filters.owner_max) : ""} className={select}>
                <option value="">{t("anyAmount")}</option>
                {OWNER_STEPS.map((v) => (
                  <option key={v} value={v}>
                    {t("upTo", { amount: money(v) })}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${cell} md:order-4 md:min-w-0 md:basis-28 md:flex-1`}>
              <span className="md:text-micro md:text-text-3">{t("installmentMax")}</span>
              <select name="installment_max" defaultValue={filters.installment_max ? String(filters.installment_max) : ""} className={select}>
                <option value="">{t("anyAmount")}</option>
                {INSTALLMENT_STEPS.map((v) => (
                  <option key={v} value={v}>
                    {t("upTo", { amount: money(v) })}
                  </option>
                ))}
              </select>
            </label>
            {/* "Verified only" is a cyan switch: verified is never gold. */}
            <label className="flex min-h-control-md cursor-pointer items-center gap-3 text-body font-medium whitespace-nowrap text-verified md:order-5 md:border-s md:border-line md:px-5">
              <input type="checkbox" name="verified" value="1" defaultChecked={filters.verified === true} className="peer sr-only" />
              <span
                aria-hidden="true"
                className="relative h-6 w-11 shrink-0 rounded-full border border-verified-line bg-bg-1 peer-checked:bg-verified-fill peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-text-1 after:absolute after:inset-y-[3px] after:start-[3px] after:w-4 after:rounded-full after:bg-text-3 peer-checked:after:start-auto peer-checked:after:end-[3px] peer-checked:after:bg-verified"
              />
              {t("verifiedOnly")}
            </label>
            <button type="submit" className="lk-btn lk-btn-gold w-full md:hidden">
              {t("showResults")}
            </button>
          </div>

          
          {/* Without JavaScript the bar needs a button; with it, changes apply at once. */}
          <button type="submit" className="lk-btn lk-btn-gold lk-btn-sm hidden md:order-9 md:ms-auto md:inline-flex md:self-center group-data-[js]:md:hidden">
            {t("apply")}
          </button>
        </FilterForm>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-small text-text-2">
          <p>
            {t("units", { count: list.meta.total })}
            {place ? ` ${t("inPlace", { place })}` : ""}
            {filters.type ? ` · ${t(`type.${filters.type}`)}` : ""}
          </p>
          <div className="flex items-center gap-4">
            {isFiltered(filters) ? (
              <Link href={PATH} className="lk-link text-small">
                {t("clear")}
              </Link>
            ) : null}
            {list.meta.last_page > 1 ? <span className="text-text-3">{t("pageOf", { page: list.meta.page, last: list.meta.last_page })}</span> : null}
            <nav aria-label={t("view")} className="lk-tabs hidden md:inline-flex">
              {(["grid", "list"] as const).map((v) => (
                <Link
                  key={v}
                  href={viewHref(v)}
                  aria-current={(listView ? "list" : "grid") === v ? "true" : undefined}
                  className="lk-tab min-h-9 px-4 text-small"
                >
                  {t(`views.${v}`)}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {featured ? <FeaturedCard unit={featured} words={words} label={t("weekDeal")} /> : null}

        {list.data.length === 0 ? (
          <div className="lk-panel flex flex-col items-center gap-6 rounded-xl px-8 py-16 text-center">
            <p className="text-lead text-text-2">{t("empty")}</p>
            {/* An empty result leads somewhere (UX register U10): back to every unit; the screen's one gold action. */}
            {isFiltered(filters) ? (
              <Link href={PATH} className="lk-btn lk-btn-gold lk-btn-sm">
                {t("clear")}
              </Link>
            ) : null}
          </div>
        ) : (
          <div className={listView ? "flex flex-col border-b border-line" : "grid gap-x-14 gap-y-16 md:grid-cols-2"}>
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
          <nav aria-label={t("pages")} className="flex flex-wrap items-center justify-center gap-1 border-t border-line pt-6">
            {Array.from({ length: list.meta.last_page }, (_, i) => i + 1).map((n) => (
              <Link
                key={n}
                href={`${PATH}${filterQuery(filters, { page: n }) ? `?${filterQuery(filters, { page: n })}` : ""}`}
                aria-current={n === list.meta.page ? "page" : undefined}
                className={`grid size-11 place-items-center rounded-sm font-mono text-small ${n === list.meta.page ? "bg-surface-3 text-text-1" : "text-text-2 hover:bg-surface-2"}`}
              >
                {n}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  );
}
