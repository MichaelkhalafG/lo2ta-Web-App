import { Arrow } from "@/components/Arrow";
import { DimensionLine } from "@/components/DimensionLine";
import { AreaIcon, BedIcon, KeyIcon } from "@/components/Icons";
import { PhotoPlaceholder } from "@/components/PhotoPlaceholder";
import { IntentLink } from "@/components/IntentLink";
import { money, monthYear, type UnitCard as Card } from "@/lib/listing";

/*
 * The unit card (shared components board, REV 5; PLAN 2.5 card row). Grid: the photo at 4:3 with 14px corners and a
 * fade under its badges, the meta line and code, the title, the place, then a price panel (surface-1, 16px) holding
 * the contract price in gold and the dimension line, and a footer with the installments and the open link. No
 * borders. Ledger (list view): one row per unit, a 148px thumbnail, identity, price, line and footer in columns on
 * wide screens; on phones the thumbnail sits beside the title and the figures stack below. A unit without a usable
 * photo shows the drawn plate. Renders the same on the server and in the browser ("show more"), so it takes its
 * words as props.
 */

export type CardWords = {
  verified: string;
  deal: string;
  reserved: string;
  projectImage: string;
  contractPrice: string;
  similarToday: string;
  payOwner: string;
  remaining: string;
  ownerFrom: string;
  installments: string;
  open: string;
  delivery: string;
  facade: string;
  sides: Record<string, string>;
  egp: string;
  /** The photo placeholder's line (site text listing.photos_review). */
  photosReview: string;
  bedrooms: string;
  size: string;
};

export function VerifiedBadge({ label }: { label: string }) {
  return (
    <span className="lk-badge-verified">
      <svg aria-hidden="true" width="11" height="11" viewBox="0 0 12 12" className="shrink-0">
        <path d="M1.5 6.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
      {label}
    </span>
  );
}

/**
 * `priority`: the first card of a listing page, on screen at load and the page's largest paint on phones: its photo
 * loads at once with high priority instead of lazily (closing pass of 2026-11-30: 4G LCP 2.68 s on a compound page).
 */
export function UnitCard({ unit, words, list = false, priority = false }: { unit: Card; words: CardWords; list?: boolean; priority?: boolean }) {
  const href = unit.slug ? `/units/${unit.slug}` : "/opportunities";
  const delivery = monthYear(unit.delivery.month, unit.delivery.year);
  const facade = unit.facade?.map((s) => words.sides[s] ?? s).join(" ");
  const badges = unit.is_verified || unit.deal_tag || unit.is_reserved;

  const photo = (
    <IntentLink href={href} tabIndex={-1} aria-hidden="true" className={`lk-photo block rounded-sm ${badges && !list ? "lk-photo-fade" : ""}`}>
      {unit.cover ? (
        // eslint-disable-next-line @next/next/no-img-element -- a fixed-size WebP from core; next/image would add a second copy
        <img src={unit.cover.src} alt="" width={unit.cover.width} height={unit.cover.height} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <PhotoPlaceholder line={words.photosReview} className="absolute inset-0" />
      )}
      {!list && badges ? (
        <span className="absolute start-3.5 top-3.5 z-10 flex flex-wrap gap-2">
          {unit.is_verified ? <VerifiedBadge label={words.verified} /> : null}
          {unit.deal_tag ? <span className="lk-tag">{words.deal}</span> : null}
          {unit.is_reserved ? <span className="lk-chip text-text-2">{words.reserved}</span> : null}
        </span>
      ) : null}
      {unit.cover?.is_project_image && !list ? <span className="lk-chip absolute end-3.5 bottom-3.5 z-10 text-text-2">{words.projectImage}</span> : null}
    </IntentLink>
  );

  const meta = (
    <span className="text-micro text-text-3">
      {unit.main_type?.label}
      {list && unit.size_m2 ? (
        <>
          {" · "}
          <span dir="ltr" className="[unicode-bidi:isolate]">
            {Number(unit.size_m2)} m²
          </span>
        </>
      ) : null}
      {facade ? ` · ${words.facade} ${facade}` : ""}
    </span>
  );
  const code = (
    <span className="font-mono text-annotation whitespace-nowrap text-text-3" dir="ltr">
      {unit.code}
    </span>
  );
  const title = (
    <h3 className={list ? "text-[1.0625rem] leading-[1.55] font-medium" : "line-clamp-2 text-[1.0625rem] leading-[1.55] font-medium"}>
      {/* The inline padding lifts the tap area to 26 px without moving the line (H13, 24 px minimum). */}
      <IntentLink href={href} className="py-[3px] hover:opacity-82">
        {unit.title}
      </IntentLink>
    </h3>
  );
  const place = (
    <p className="text-small text-text-2">
      {unit.place.join("، ")}
      {list && delivery ? (
        <>
          {` · ${words.delivery} `}
          <span dir="ltr" className="tabular [unicode-bidi:isolate]">
            {delivery}
          </span>
        </>
      ) : null}
    </p>
  );
  const price = (
    <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div className="flex min-w-0 flex-col gap-[9px]">
        <span className="text-micro leading-none text-text-3">{words.contractPrice}</span>
        <span className={`${list ? "text-[1.75rem]" : "text-price-card-m sm:text-price-card"} leading-none font-light text-gold tabular`} dir="ltr">
          {money(unit.total_price)}
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-end gap-[9px]">
        <span className="text-micro leading-none whitespace-nowrap text-text-3">{words.similarToday}</span>
        <span className="text-body leading-none font-medium text-text-2 tabular" dir="ltr">
          {money(unit.market_price_estimate)}
        </span>
      </div>
    </div>
  );
  const line = (
    <DimensionLine
      paid={unit.paid_amount ?? 0}
      remaining={unit.remaining_amount ?? 0}
      share={unit.paid_percent ?? 0}
      paidLabel={words.payOwner}
      remainingLabel={words.remaining}
      note={unit.accepts_less && unit.owner_from !== null ? { label: words.ownerFrom, amount: unit.owner_from } : null}
    />
  );
  const footer = (
    <div className={`flex items-center justify-between gap-3 ${list ? "lg:flex-col lg:items-start lg:gap-1" : ""}`}>
      <span className="min-w-0 text-small text-text-2">
        {unit.installments.count && unit.installments.amount
          ? `${unit.installments.count} ${words.installments} ${unit.installments.frequency?.label ?? ""} × `
          : ""}
        {unit.installments.amount ? (
          <span className="tabular" dir="ltr">
            {money(unit.installments.amount)}
          </span>
        ) : null}
      </span>
      <IntentLink href={href} className="inline-flex min-h-control-md shrink-0 items-center gap-3 text-[0.875rem] font-medium whitespace-nowrap text-text-1 hover:opacity-82">
        {words.open}
        <Arrow className="w-4" />
      </IntentLink>
    </div>
  );

  // The facts a buyer scans first (review round 2026-12-05): bedrooms, size and delivery, each with its icon; the
  // words stay for screen readers.
  const factList = [
    unit.bedrooms ? { icon: <BedIcon />, label: words.bedrooms, value: String(unit.bedrooms) } : null,
    unit.size_m2 ? { icon: <AreaIcon />, label: words.size, value: `${Number(unit.size_m2)} m²` } : null,
    delivery ? { icon: <KeyIcon />, label: words.delivery, value: delivery } : null,
  ].filter((f) => f !== null);
  const facts =
    factList.length > 0 ? (
      <dl className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-small text-text-2">
        {factList.map((f) => (
          <div key={f.label} className="flex items-center gap-1.5">
            <dt className="text-text-3">
              {f.icon}
              <span className="sr-only">{f.label}</span>
            </dt>
            <dd dir="ltr" className="tabular [unicode-bidi:isolate]">
              {f.value}
            </dd>
          </div>
        ))}
      </dl>
    ) : null;

  if (list) {
    return (
      <article className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-5 border-t border-line py-6 lg:grid-cols-[148px_minmax(0,1.35fr)_196px_minmax(0,1fr)_184px] lg:items-center lg:gap-x-8">
        {photo}
        <div className="flex min-w-0 flex-col gap-[7px]">
          {unit.is_verified || unit.deal_tag || unit.is_reserved ? (
            <div className="flex flex-wrap items-center gap-2">
              {unit.is_verified ? <VerifiedBadge label={words.verified} /> : null}
              {unit.deal_tag ? <span className="lk-tag">{words.deal}</span> : null}
              {unit.is_reserved ? <span className="lk-chip text-text-2">{words.reserved}</span> : null}
            </div>
          ) : null}
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {code}
            {meta}
          </div>
          {title}
          {place}
        </div>
        <div className="col-span-2 lg:col-span-1">{price}</div>
        <div className="col-span-2 lg:col-span-1">{line}</div>
        <div className="col-span-2 lg:col-span-1">{footer}</div>
      </article>
    );
  }

  // The grid card (review round 2026-12-05): one surface holding the photo and everything under it, the facts row
  // under the title, the price and its dimension line on a hairline, the installments and the link at the foot.
  return (
    <article className="flex flex-col rounded-lg bg-surface-1 p-2 transition-colors hover:bg-surface-2">
      {photo}
      <div className="flex flex-1 flex-col gap-3 px-2.5 pt-3.5 pb-1">
        <div className="flex items-baseline justify-between gap-3">
          {meta}
          {code}
        </div>
        <div className="flex flex-col gap-1">
          {title}
          {place}
        </div>
        {facts}
        <div className="mt-auto flex flex-col gap-4 border-t border-line pt-3.5">
          {price}
          {line}
        </div>
        {footer}
      </div>
    </article>
  );
}
