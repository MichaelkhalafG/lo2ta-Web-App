import { VerifiedBadge } from "@/components/listing/UnitCard";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { Arrow } from "@/components/Arrow";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { FavoriteButton } from "@/components/account/FavoriteButton";
import { Crumbs } from "@/components/JsonLd";
import { RequestPanel } from "@/components/listing/RequestPanel";
import { UnitGallery } from "@/components/listing/UnitGallery";
import { MoneyRow, NorthArrow, PlanLine, SectionHead } from "@/components/listing/UnitMarks";
import { VerifiedStamp } from "@/components/VerifiedStamp";
import { Link } from "@/i18n/navigation";
import { siteTexts, text } from "@/lib/core";
import { codeFromSlug, money, monthYear, type UnitDetail } from "@/lib/listing";
import { unitByCode } from "@/lib/listingServer";
import { jsonLdText } from "@/lib/jsonLd";
import { describe, pageLocale, pageMetadata } from "@/lib/page";
import { fitTitle, isVariant, localizedPath, robotsFor, siteUrl } from "@/lib/seo";

/*
 * The unit page (board 06.3, PLAN 2.5 unit page row): the card's fields plus specs, the payment plan with the computed
 * schedule, the place by name only (no map), the money panel and "Request this unit". The slug ends with the unit
 * code; an old slug redirects to the current one (PLAN 5.2 point 7).
 *
 * Audit 2026-11-22 (D1 to D3): the page reads as one sheet of a drawing: a title block (sheet number, area), circled
 * section marks, the payment plan as a dimension line, a north arrow for the façade. Money is set in Alexandria with
 * tabular figures, the contract price at the price size in gold; mono stays for annotations. On phones the money
 * panel follows the photos and a bar with the amount and the request stays at the bottom.
 */

async function load(params: Promise<{ locale: string; slug: string }>) {
  const locale = await pageLocale(params);
  const { slug } = await params;
  const code = codeFromSlug(slug);
  const unit = code ? await unitByCode(code, locale) : null;

  return { locale, slug, unit };
}

export async function generateMetadata({ params, searchParams }: PageProps<"/[locale]/units/[slug]">): Promise<Metadata> {
  const { locale, unit } = await load(params);
  if (!unit || !unit.slug) {
    return { robots: robotsFor("private") };
  }
  const cover = unit.photos.find((p) => p.kind === "photo");
  // 60 characters at most: the title and code with the site name; without the name when that is what makes it fit;
  // cut at a word only when even that is too long (handover 5.1: never lose the type or the code).
  const t = await getTranslations({ locale, namespace: "meta" });
  const full = `${unit.title} · ${unit.code}`;
  const absolute = full.length + ` | ${t("siteName")}`.length > 60;
  const title = full.length <= 60 ? full : `${fitTitle(unit.title, 60 - ` · ${unit.code}`.length)} · ${unit.code}`;
  const place = [unit.compound?.name, unit.location?.area?.name].filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const description = await describe(locale, "unit", {
    title: unit.title,
    place: place || "—",
    price: money(unit.money.total_price ?? 0),
    owner: money(unit.money.owner_from ?? unit.money.paid_amount ?? 0),
    code: unit.code,
  });

  return pageMetadata(`/units/${unit.slug}`, locale, title, description, {
    ...(cover ? { image: { url: cover.src, width: cover.width, height: cover.height } } : {}),
    kind: isVariant(await searchParams) ? "variant" : "public",
    absolute,
  });
}

/** The sheet has three parts: specs, payment plan, location. */
const PARTS = 3;

export default async function UnitPage({ params, searchParams }: PageProps<"/[locale]/units/[slug]">) {
  const { locale, slug, unit } = await load(params);
  if (!unit) {
    notFound();
  }
  if (unit.slug && unit.slug !== slug) {
    permanentRedirect(localizedPath(`/units/${unit.slug}`, locale));
  }
  const [t, tr, buyerTexts, listingTexts] = await Promise.all([getTranslations("listing.unit"), getTranslations("listing.request"), siteTexts("buyer", locale), siteTexts("listing", locale)]);
  const path = `/units/${unit.slug ?? slug}`;
  const startOpen = (await searchParams).request === "1";
  const m = unit.money;
  const photos = unit.photos.filter((p) => p.kind === "photo");
  const plan = unit.photos.find((p) => p.kind === "floor_plan");
  const place = [unit.location?.district?.name, unit.location?.area?.name].filter(Boolean).join("، ");
  const sides = unit.facade?.map((s) => t(`sides.${s}`)).join("، ") ?? "";
  const published = unit.state === "published";

  return (
    <article className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-14 md:pb-section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(unit, locale) }} />
      <Crumbs locale={locale} trail={[[t("opportunities"), "/opportunities"], ...(unit.compound ? [[unit.compound.name, `/compounds/${unit.compound.slug}`] as [string, string]] : []), [unit.title, path]]} />
      <div className="mx-auto flex max-w-7xl flex-col gap-10">
        <nav aria-label={t("breadcrumb")} className="flex flex-wrap items-center gap-x-2 text-small text-text-3">
          <Link href="/opportunities" className="inline-flex min-h-control-md items-center hover:text-text-1">
            {t("opportunities")}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{unit.main_type?.label}</span>
          {unit.location?.area ? (
            <>
              <span aria-hidden="true">/</span>
              <span>{unit.location.area.name}</span>
            </>
          ) : null}
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-6 md:mt-4">
          <div className="flex flex-col gap-5">
            <h1 className="text-h1-m md:text-h1">{unit.title}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {unit.deal_tag ? <span className="lk-tag">{t("deal")}</span> : null}
              {unit.state === "reserved" ? <span className="lk-chip lk-chip-error">{t("reserved")}</span> : null}
              <p className="text-body text-text-2">{place}</p>
              {/* On phones with pictures, Save sits on the photo strip instead (board 06.4). */}
              <div className={photos.length > 0 || plan ? "hidden md:block" : undefined}>
                <FavoriteButton code={unit.code} saved={false} />
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            {unit.is_verified ? <VerifiedStamp label={t("verified")} className="hidden sm:grid" /> : null}
            {/* The title block of the sheet: sheet number and area, as on a drawing. */}
            <dl className="grid grid-cols-[auto_auto] rounded-xs border border-frame text-small">
              <dt className="border-e border-b border-line px-3.5 py-2.5 text-text-3">{t("code")}</dt>
              <dd className="border-b border-line px-3.5 py-2.5 font-mono font-medium" dir="ltr">
                {unit.code}
              </dd>
              <dt className="border-e border-line px-3.5 py-2.5 text-text-3">{t("place")}</dt>
              <dd className="px-3.5 py-2.5 font-medium">{unit.location?.area?.name ?? "—"}</dd>
            </dl>
            {unit.is_verified ? (
              <span className="sm:hidden">
                <VerifiedBadge label={t("verified")} />
              </span>
            ) : null}
          </div>
        </header>

        {/* Phones read photos, then the money, then the sheet; wide screens keep the money beside the sheet. */}
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,1fr)_24rem]">
          {photos.length > 0 || plan ? (
            <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
              {/* No good photo but a floor plan: the placeholder first, the plan below it. */}
              {photos.length === 0 ? <PhotoPlaceholder line={text(listingTexts, "listing.photos_review")} labelled className="rounded-md" /> : null}
              <UnitGallery
                photos={photos}
                plan={plan ?? null}
                title={unit.title}
                dir={locale === "ar" ? "rtl" : "ltr"}
                save={<FavoriteButton code={unit.code} saved={false} />}
                words={{
                  photos: t("photos"),
                  photoN: t.raw("photoN") as string,
                  ownerPhoto: t("gallery.ownerPhoto"),
                  projectImage: t("projectImage"),
                  floorPlan: t("floorPlan"),
                  floorPlanBy: t("gallery.floorPlanBy"),
                  enlarge: t("gallery.enlarge"),
                  more: t.raw("gallery.more") as string,
                  openPlan: t("gallery.openPlan"),
                  close: t("gallery.close"),
                  next: t("gallery.next"),
                  previous: t("gallery.previous"),
                  viewer: t("gallery.viewer"),
                }}
              />
            </div>
          ) : (
            // No good photo (none sent, or all below the photo floor): the placeholder stands for the gallery.
            <div className="min-w-0 lg:col-start-1 lg:row-start-1">
              <PhotoPlaceholder line={text(listingTexts, "listing.photos_review")} labelled className="rounded-md" />
            </div>
          )}

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="lk-panel flex flex-col rounded-xl px-2">
              <div className="flex flex-col gap-2 px-6 pt-7 pb-5">
                <span className="text-small text-text-2">{t("contractPrice")}</span>
                <span className="flex flex-wrap items-baseline gap-x-2">
                  <span className="text-price-m text-gold tabular sm:text-price" dir="ltr">
                    {money(m.total_price)}
                  </span>
                  <span className="text-body text-text-2">{t("currency")}</span>
                </span>
              </div>
              <MoneyRow label={t("similarToday")} value={money(m.market_price_estimate)} note={<span className="text-micro text-text-3">{t("similarHint")}</span>} />
              <MoneyRow
                label={t("toOwner")}
                value={money(m.paid_amount)}
                emphasis
                note={
                  <>
                    {m.accepts_less && m.lowest_accepted_amount ? <span className="text-small text-success">{t("ownerFrom", { amount: money(m.lowest_accepted_amount) })}</span> : null}
                    {m.to_developer_for_arrears ? <span className="text-small text-text-2">{t("arrears", { amount: money(m.to_developer_for_arrears) })}</span> : null}
                    <span className="text-micro text-text-3">{t("noOver")}</span>
                  </>
                }
              />
              <MoneyRow
                label={t("toDeveloper")}
                value={money(m.remaining_amount)}
                note={
                  m.installments_left && m.installment_amount ? (
                    <span className="text-micro text-text-3">
                      <span className="font-mono text-annotation" dir="ltr">
                        {m.installments_left} × {money(m.installment_amount)}
                      </span>{" "}
                      · {m.installment_frequency?.label}
                    </span>
                  ) : null
                }
              />
              <MoneyRow label={t("fee")} value={money(m.buyer_fee.amount)} note={<span className="text-micro text-text-3">{t("feeWhen")}</span>} />
              <div id="request" className="scroll-mt-24 border-t border-line px-6 pt-6 pb-7">
                {published ? (
                  <RequestPanel
                    key={startOpen ? "open" : "closed"}
                    code={unit.code}
                    path={path}
                    feeAmount={m.buyer_fee.amount}
                    consentText={text(buyerTexts, "buyer.fee_consent")}
                    note={text(buyerTexts, "buyer.request_note")}
                    startOpen={startOpen}
                  />
                ) : (
                  <p className="text-small text-text-2">{t("reservedNote")}</p>
                )}
              </div>
            </div>
            {unit.published_at ? (
              <p className="text-micro text-text-3">
                {t("published")} <span dir="ltr">{unit.published_at.slice(0, 10)}</span>
              </p>
            ) : null}
          </aside>

          <div className="flex min-w-0 flex-col gap-24 lg:col-start-1 lg:row-start-2">
            <section className="flex flex-col gap-8">
              <SectionHead letter="A" total={PARTS} title={t("specs")} />
              <dl className="grid grid-cols-2 gap-x-6 md:grid-cols-4">
                <Spec label={t("size")} value={unit.size_m2 ? `${Number(unit.size_m2)} m²` : null} ltr />
                <Spec label={t("rooms")} value={unit.bedrooms !== null ? t("roomsValue", { bedrooms: unit.bedrooms, bathrooms: unit.bathrooms ?? 0 }) : null} />
                <Spec label={t("floor")} value={unit.floor ? (/^\d+$/.test(unit.floor) ? unit.floor : t(`floors.${unit.floor}`)) : null} />
                <Spec label={t("facade")} value={sides || null} />
                <Spec label={t("finishing")} value={unit.finishing?.label ?? null} />
                <Spec label={t("delivery")} value={[unit.delivery_status?.label, monthYear(unit.delivery_month, unit.delivery_year)].filter(Boolean).join(" · ") || null} />
                <Spec label={t("contractDate")} value={monthYear(unit.contract_month, unit.contract_year)} ltr />
                <Spec label={t("yearsLeft")} value={m.years_left !== null ? t("years", { count: m.years_left }) : null} />
                <Spec label={t("garden")} value={unit.garden_m2 ? `${Number(unit.garden_m2)} m²` : null} ltr />
                <Spec label={t("roof")} value={unit.roof_m2 ? `${Number(unit.roof_m2)} m²` : null} ltr />
              </dl>
              {unit.features.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {unit.features.map((f) => (
                    <li key={f.code} className="lk-chip text-small text-text-2">
                      {f.name}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section className="flex flex-col gap-8">
              <SectionHead letter="B" total={PARTS} title={t("plan")} />
              {m.total_price !== null && m.paid_amount !== null ? (
                <div className="lk-panel px-6 py-8 md:px-9">
                <PlanLine
                  paid={m.paid_amount}
                  remaining={m.remaining_amount ?? Math.max(0, m.total_price - m.paid_amount)}
                  total={m.total_price}
                  paidLabel={t("paidPct", { pct: m.paid_percent ?? 0 })}
                  remainingLabel={m.installments_left ? t("remainingCount", { count: m.installments_left, frequency: m.installment_frequency?.label ?? "" }) : t("remaining")}
                  totalLabel={t("contractPrice")}
                  currency={t("currency")}
                />
                </div>
              ) : null}
              {unit.schedule.length > 0 ? (
                <div className="flex flex-col gap-2">
                  <ScheduleTable rows={unit.schedule.slice(0, 4)} t={t} head />
                  {unit.schedule.length > 4 ? (
                    <details className="text-small">
                      <summary className="flex min-h-control-md cursor-pointer items-center font-medium text-text-1 hover:opacity-82">
                        {t("moreInstallments", { count: unit.schedule.length - 4, last: unit.schedule[unit.schedule.length - 1]!.date })}
                      </summary>
                      <ScheduleTable rows={unit.schedule.slice(4)} t={t} />
                    </details>
                  ) : null}
                  <p className="text-micro text-text-3">{t("scheduleNote")}</p>
                </div>
              ) : null}
              <dl className="grid gap-3 text-small sm:grid-cols-2">
                <Spec label={t("annualExtra")} value={m.annual_extra_amount ? money(m.annual_extra_amount) : null} ltr plain />
                <Spec label={t("deliveryPayment")} value={m.delivery_payment ? money(m.delivery_payment) : null} ltr plain />
                <Spec label={t("maintenance")} value={m.maintenance_due ? money(m.maintenance_due) : null} ltr plain />
                <Spec label={t("overdue")} value={m.has_overdue && m.overdue_count ? t("overdueValue", { count: m.overdue_count, amount: money(m.overdue_amount) }) : null} plain />
              </dl>
            </section>

            <section className="flex flex-col gap-8">
              <SectionHead letter="C" total={PARTS} title={t("location")} />
              <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <dl className="flex flex-col">
                  <Row label={t("place")}>{[place, unit.location?.governorate?.name].filter(Boolean).join("، ") || "—"}</Row>
                  <Row label={t("compound")}>
                    {unit.compound ? (
                      <Link href={`/compounds/${unit.compound.slug}`} className="lk-link">
                        {unit.compound.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </Row>
                  <Row label={t("developer")}>{unit.developer?.name ?? "—"}</Row>
                </dl>
                <div className="lk-panel flex justify-center px-8 py-6">
                  <NorthArrow facade={unit.facade ?? []} label={sides ? t("facadeLabel", { sides }) : t("noFacade")} />
                </div>
              </div>
              <p className="text-micro text-text-3">{t("noMap")}</p>
            </section>

            {unit.description ? (
              <section className="flex flex-col gap-5">
                <h2 className="text-h2-m md:text-h2">{t("description")}</h2>
                <p className="max-w-[46rem] text-lead whitespace-pre-line text-text-2">{unit.description}</p>
              </section>
            ) : null}

          </div>
        </div>
      </div>

      {/* Phones: what the buyer pays the owner and the request, always in reach (board 06.4). */}
      {published ? (
        <div data-sticky-bar className="fixed inset-x-0 bottom-0 z-30 bg-surface-1/95 px-gutter-mobile pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-ambient backdrop-blur lg:hidden">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col">
              <span className="text-micro text-text-3">{t("payNow")}</span>
              <span className="truncate text-lead font-medium tabular">
                <span dir="ltr">{money(m.paid_amount)}</span> <span className="text-small font-normal text-text-2">{t("currency")}</span>
              </span>
              {m.accepts_less && m.lowest_accepted_amount ? <span className="text-micro text-success">{t("ownerFromShort", { amount: money(m.lowest_accepted_amount) })}</span> : null}
            </div>
            <Link
              href={`${path}?request=1#request`}
              className="lk-btn lk-btn-gold lk-btn-sm shrink-0"
            >
              {tr("open")}
              <Arrow />
            </Link>
          </div>
        </div>
      ) : null}
    </article>
  );
}

function Spec({ label, value, ltr = false, plain = false }: { label: string; value: string | null; ltr?: boolean; plain?: boolean }) {
  if (value === null || value === "") {
    return null;
  }

  return (
    <div className={`flex flex-col gap-1.5 ${plain ? "" : "py-3"}`}>
      <dt className="text-small text-text-3">{label}</dt>
      <dd className="text-[1.0625rem] font-medium text-text-1 tabular">
        <span dir={ltr ? "ltr" : undefined}>{value}</span>
      </dd>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-14 items-center justify-between gap-6 border-b border-line py-1">
      <dt className="text-small text-text-3">{label}</dt>
      <dd className="text-end text-body text-text-1">{children}</dd>
    </div>
  );
}

function ScheduleTable({ rows, t, head = false }: { rows: UnitDetail["schedule"]; t: (key: string) => string; head?: boolean }) {
  return (
    <table className="w-full text-small">
      {head ? (
        <thead>
          <tr className="text-annotation font-normal text-text-3">
            <th className="px-4 py-3 text-start font-normal">#</th>
            <th className="px-4 py-3 text-start font-normal">{t("due")}</th>
            <th className="px-4 py-3 text-start font-normal">{t("amount")}</th>
            <th className="px-4 py-3 text-end font-normal">{t("status")}</th>
          </tr>
        </thead>
      ) : null}
      <tbody>
        {rows.map((row) => (
          <tr key={row.n} className={row.n === 1 ? "bg-surface-2 [&>td:first-child]:rounded-s-sm [&>td:last-child]:rounded-e-sm" : "border-t border-line first:border-t-0"}>
            {/* Cells keep the table direction; only the values run left to right. The next installment is the
                highlighted row: a tonal fill, not bold between rules (shared components board). */}
            <td className="h-14 w-14 px-4 font-mono text-annotation text-text-3 tabular">
              <span dir="ltr">{String(row.n).padStart(2, "0")}</span>
            </td>
            <td className="px-4 font-mono text-[0.8125rem] tabular">
              <span dir="ltr">{row.date}</span>
            </td>
            <td className="px-4 text-body font-medium tabular">
              <span dir="ltr">{money(row.amount)}</span>
            </td>
            <td className={`px-4 text-end ${row.n === 1 ? "font-medium text-text-1" : "text-text-3"}`}>{row.n === 1 ? t("statusNext") : t("statusLater")}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * RealEstateListing (PLAN 2.5 structured data): name, URL, images, the amount to the owner as the offer, and the
 * region and locality only; never a street, a building or coordinates.
 */
function jsonLd(unit: UnitDetail, locale: "ar" | "en"): string {
  const data = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: unit.title,
    url: siteUrl() + localizedPath(`/units/${unit.slug}`, locale),
    image: unit.photos.filter((p) => p.kind === "photo").map((p) => p.src),
    datePosted: unit.published_at?.slice(0, 10),
    offers: { "@type": "Offer", price: unit.money.paid_amount, priceCurrency: "EGP", availability: unit.state === "published" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability" },
    address: { "@type": "PostalAddress", addressCountry: "EG", addressRegion: unit.location?.governorate?.name, addressLocality: [unit.location?.district?.name, unit.location?.area?.name].filter(Boolean).join(", ") },
  };

  // "<" escaped so a text can never close the script tag.
  return jsonLdText(data);
}
