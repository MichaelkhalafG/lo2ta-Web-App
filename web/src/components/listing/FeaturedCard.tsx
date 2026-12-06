import { Arrow } from "@/components/Arrow";
import { DimensionLine } from "@/components/DimensionLine";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { IntentLink } from "@/components/IntentLink";
import { money, monthYear, type UnitCard as Card } from "@/lib/listing";
import { VerifiedBadge, type CardWords } from "./UnitCard";

/*
 * The week's لقطة, wide at the top of the plain list (approved proposal 2026-11-24; REV 5 board): the reading and its
 * price panel at the reading start, the photo large at the end, and the page's one gold button. The other cards keep a
 * text link, so gold stays a small share of the screen.
 */
export function FeaturedCard({ unit, words, label }: { unit: Card; words: CardWords; label: string }) {
  const href = unit.slug ? `/units/${unit.slug}` : "/opportunities";
  const delivery = monthYear(unit.delivery.month, unit.delivery.year);
  const facade = unit.facade?.map((s) => words.sides[s] ?? s).join(" ");

  return (
    <article className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:items-start lg:gap-10">
      <IntentLink href={href} className="lk-photo lk-photo-fade block rounded-xl lg:order-2" tabIndex={-1} aria-hidden="true">
        {unit.cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- a fixed-size WebP from core
          <img src={unit.cover.src} alt="" width={unit.cover.width} height={unit.cover.height} className="absolute inset-0 size-full object-cover" />
        ) : (
          <PhotoPlaceholder line={words.photosReview} className="absolute inset-0" />
        )}
        <span className="lk-tag absolute end-5 top-5 z-10">{label}</span>
        {unit.is_verified ? (
          <span className="absolute start-5 top-5 z-10">
            <VerifiedBadge label={words.verified} />
          </span>
        ) : null}
        {unit.cover?.is_project_image ? <span className="lk-chip absolute end-5 bottom-5 z-10 text-text-2">{words.projectImage}</span> : null}
      </IntentLink>

      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-text-3">
          <span>{unit.main_type?.label}</span>
          {unit.size_m2 ? (
            <span>
              · <span className="font-mono tabular" dir="ltr">{Number(unit.size_m2)} m²</span>
            </span>
          ) : null}
          {facade ? <span>· {words.facade} {facade}</span> : null}
          <span className="ms-auto font-mono text-annotation" dir="ltr">
            {unit.code}
          </span>
        </div>
        <div className="flex flex-col gap-1">
          <h2 className="text-h2-m md:text-h2">
            <IntentLink href={href} className="hover:opacity-82">
              {unit.title}
            </IntentLink>
          </h2>
          <p className="text-small text-text-2">
            {unit.place.join("، ")}
            {delivery ? ` · ${words.delivery} ${delivery}` : ""}
          </p>
        </div>

        <div className="lk-panel flex flex-col gap-6 px-[22px] pt-[22px] pb-5">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div className="flex min-w-0 flex-col">
            <span className="text-micro text-text-3">{words.contractPrice}</span>
            <span className="text-price-card-m text-gold tabular md:text-price-card" dir="ltr">
              {money(unit.total_price)}
            </span>
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="text-micro text-text-3">{words.similarToday}</span>
            <span className="text-lead font-medium text-text-2 tabular" dir="ltr">
              {money(unit.market_price_estimate)}
            </span>
          </div>
        </div>

        <DimensionLine
          paid={unit.paid_amount ?? 0}
          remaining={unit.remaining_amount ?? 0}
          share={unit.paid_percent ?? 0}
          paidLabel={words.payOwner}
          remainingLabel={words.remaining}
          note={unit.accepts_less && unit.owner_from !== null ? { label: words.ownerFrom, amount: unit.owner_from } : null}
        />
        {unit.installments.count && unit.installments.amount ? (
          <p className="-mt-2 text-small text-text-2">
            {unit.installments.count} {words.installments} {unit.installments.frequency?.label ?? ""} ×{" "}
            <span className="tabular" dir="ltr">
              {money(unit.installments.amount)}
            </span>
          </p>
        ) : null}
        </div>

        <div className="pt-2">
          <IntentLink href={href} className="lk-btn lk-btn-gold max-md:w-full">
            {words.open}
            <Arrow />
          </IntentLink>
        </div>
      </div>
    </article>
  );
}
