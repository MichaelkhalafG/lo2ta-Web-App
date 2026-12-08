import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/Arrow";
import { Link } from "@/i18n/navigation";
import { EXAMPLE, HERO_SHEET, type PreviewData } from "@/lib/preview";
import { CardPhoto, cardFacts, compareRows, DRAFT, egp, Heading, Num, PreviewNav, PreviewStrip } from "./Shared";

/*
 * Direction D (Stage B, 2026-12-07): preview B, the city at dusk, merged with the live design. From the live design:
 * the ruled sheet with the Lokta building drawn to the price on wide screens, the façade (the building on its side)
 * on phones, gold for the main action and the لقطة tag, Alexandria at 200/300, radii 10 to 20, the seller band. From
 * B: teal for the owner who sells and lilac for the buyer, the same everywhere; the towers with their window grids
 * as the building's neighbours; the owner's two ways out drawn as bars, on the page's one night-teal band. The base
 * is cream, for reading (dark pages were B's weakness). Gold text on cream is the deepened #7D5B1D (AA).
 */

const SELLER = "للمالك";
const BUYER = "للمشترين";

/** One floor of the sheet, in px: its rules are floors, and the building is the price measured in floors. */
const FLOOR = 80;
/** The sheet's first rule sits this far below its top (room for the roof). */
const ROOF = 50;
const FLOORS = 6;

const delay = (s: number): CSSProperties => ({ animationDelay: `${Math.round(s * 55) / 100}s` });

function sheet() {
  const { contract, today } = HERO_SHEET;
  const contractFloors = Math.max(1, Math.min(FLOORS - 2, Math.round((FLOORS * contract) / today)));
  const findFloors = FLOORS - contractFloors;

  return {
    find: today - contract,
    findFloors,
    height: ROOF + FLOORS * FLOOR,
    contractTop: ROOF + findFloors * FLOOR,
    share: Math.round((contract / today) * 1000) / 10,
  };
}

/** The verified stamp in ink (never gold, never the seller's teal): "checked" stays its own mark. */
function Stamp({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span role="img" aria-label={label} className={`pd-stamp ${className}`}>
      <span aria-hidden="true" className="absolute inset-1.5 rounded-full border border-current" />
      <span aria-hidden="true" className="flex -rotate-8 flex-col items-center gap-[3px]">
        <span className="text-[1.3125rem] leading-tight font-bold">{label}</span>
        <span className="font-mono text-[0.6875rem] font-medium tracking-[0.16em]" lang="en">
          LOKTA
        </span>
      </span>
    </span>
  );
}

/** One neighbouring tower (B's skyline): a body of whole floors with its window grid, quiet under the headline. */
function Tower({ w, floors }: { w: number; floors: number }) {
  const h = floors * FLOOR;
  const cols = Math.floor((w - 16) / 26);
  const rows = Math.floor((h - 14) / 26);
  const left = (w - (cols * 26 - 12)) / 2;

  return (
    <svg aria-hidden="true" width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block">
      <rect x="0" y="0" width={w} height={h} className="pd-tower" />
      <path d={`M0 .5H${w}`} className="pd-tower-top" />
      {Array.from({ length: rows }).flatMap((_, r) =>
        Array.from({ length: cols }).map((__, c) => <rect key={`${r}-${c}`} x={left + c * 26} y={14 + r * 26} width="14" height="16" rx="1" className="pd-tower-window" />),
      )}
    </svg>
  );
}

/** The Lokta building at the sheet's reading end: its full height is today's price, the gold floors the find. */
function Building({ findFloors, height }: { findFloors: number; height: number }) {
  const width = 264;
  const contractTop = ROOF + findFloors * FLOOR;

  return (
    <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="lk-h-rise block shrink-0" style={{ animationDelay: "0.4s" }}>
      <rect x="196" y="14" width="44" height={ROOF - 14} fill="none" className="pd-b-roof" />
      <rect x="0" y={ROOF} width={width} height={findFloors * FLOOR} className="pd-b-find" />
      <path d={`M.7 ${contractTop}V${ROOF}H${width - 0.7}V${contractTop}`} fill="none" className="pd-b-find-edge" />
      <rect x="0" y={contractTop} width={width} height={height - contractTop} className="pd-b-body" />
      <path d={`M.7 ${height}V${contractTop}H${width - 0.7}V${height}`} fill="none" className="pd-b-body-edge" />
      {Array.from({ length: FLOORS - 1 }, (_, i) => ROOF + (i + 1) * FLOOR)
        .filter((y) => y !== contractTop)
        .map((y) => (
          <path key={y} d={`M0 ${y}H${width}`} className={y < contractTop ? "pd-b-find-floor" : "pd-b-floor"} />
        ))}
      {Array.from({ length: FLOORS }, (_, floor) =>
        [0, 1, 2, 3].map((col) => (
          <rect
            key={`${floor}-${col}`}
            x={14.5 + col * 66}
            y={ROOF + floor * FLOOR + 20.8}
            width="37"
            height="40"
            fill="none"
            className={floor < findFloors ? "pd-b-find-window" : "pd-b-window"}
          />
        )),
      )}
    </svg>
  );
}

/** The façade (phones): the same building on its side, holding the headline; its find floors at the reading end. */
function Facade({ share, children }: { share: number; children: ReactNode }) {
  const windows = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="pd-facade lk-h-fade relative flex min-h-[19.5rem] flex-col" style={{ animationDelay: "0.1s" }}>
      <div aria-hidden="true" className="pd-facade-find absolute inset-y-0 end-0" style={{ width: `${100 - share}%` }} />
      {(["top-2", "bottom-2"] as const).map((edge) => (
        <div key={edge} aria-hidden="true" className={`absolute inset-x-2 ${edge} grid grid-cols-10 gap-2`}>
          {windows.map((i) => (
            <span key={i} className={`h-3.5 border ${i >= Math.round(share / 10) ? "pd-f-find-window" : "pd-f-window"}`} />
          ))}
        </div>
      ))}
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}

function Hero({ d }: { d: PreviewData }) {
  const { find, findFloors, height, contractTop, share } = sheet();
  const { contract, today, code } = HERO_SHEET;
  const h = d.hero;
  const onRule = (y: number): CSSProperties => ({ top: 0, height: y });

  const footer = (
    <div className="flex items-baseline justify-between gap-4 text-small">
      <span className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap">
        <span className="pv-muted">{h.sheet}</span>
        <Num className="text-annotation">{code}</Num>
      </span>
      <span className="pv-muted text-end">{h.exampleNote}</span>
    </div>
  );

  return (
    <section aria-label={h.title.join(" ")} className="pv-light overflow-hidden">
      {/* ---------- Wide screens: the ruled sheet ---------- */}
      <div className="hidden pt-10 xl:block">
        <div className="relative mx-gutter" style={{ height }}>
          {Array.from({ length: FLOORS }, (_, i) => ROOF + i * FLOOR).map((top, i) => (
            <span key={top} aria-hidden="true" className={`absolute -inset-x-gutter h-px ${i === 0 ? "pd-rule-top" : "pd-rule"}`} style={{ top }} />
          ))}

          {/* B's towers with their windows, as the neighbours under the headline (quieter than the building). */}
          {[
            { at: 0, w: 176, floors: 2 },
            { at: 196, w: 150, floors: 1 },
            { at: 366, w: 196, floors: 2 },
            { at: 582, w: 160, floors: 3 },
          ].map((t, i) => (
            <div key={t.at} aria-hidden="true" className="lk-h-rise absolute bottom-0" style={{ insetInlineStart: t.at, ...delay(0.1 + i * 0.09) }}>
              <Tower w={t.w} floors={t.floors} />
            </div>
          ))}

          <div className="absolute inset-y-0 start-0 w-[calc(100%-38rem)]">
            {/* The page's one <h1> is the façade's (phones); on wide screens this is the same heading. */}
            <div role="heading" aria-level={1} className="lk-h-fade absolute start-0 flex flex-col" style={{ top: contractTop - 2 * FLOOR, ...delay(0.2) }}>
              <span className="flex h-20 items-end">
                <span className="lk-hero-line lk-on-rule text-hero whitespace-nowrap">
                  {h.title[0]} {h.title[1]}
                </span>
              </span>
              <span className="flex h-20 items-end">
                <span className="lk-hero-line lk-on-rule text-hero-light pv-muted whitespace-nowrap">{h.title[2]}</span>
              </span>
            </div>
            <div className="lk-h-fade absolute start-0 flex max-w-[34rem] flex-col gap-4" style={{ top: contractTop + FLOOR, ...delay(0.45) }}>
              <p className="lk-from-rule pv-muted text-lead leading-10">{h.lead}</p>
              <div className="flex items-center gap-8">
                <Link prefetch={false} href="/opportunities" className="pv-btn pd-btn-gold gap-[1.125rem]">
                  {h.primary}
                  <Arrow />
                </Link>
                <Link prefetch={false} href="/sell" className="pd-link pb-seller">
                  {h.secondary}
                </Link>
              </div>
            </div>
          </div>

          {/* The figures, the dimension and the building, at the reading end. */}
          <div className="absolute inset-y-0 end-0 flex w-[37rem] gap-6">
            <dl className="lk-h-fade relative w-[15rem]" style={delay(1.2)}>
              <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop - FLOOR)}>
                <dt className="pv-muted text-small">{h.today}</dt>
                <dd className="flex items-baseline gap-2">
                  <span dir="ltr" className="pv-muted lk-on-rule text-[2.5rem] leading-none font-extralight tabular">
                    {egp(today)}
                  </span>
                  <span className="pv-muted lk-on-rule text-small">{h.currency}</span>
                </dd>
              </div>
              <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop)}>
                <dt className="pv-gold text-small font-medium">{h.find}</dt>
                <dd dir="ltr" className="pv-gold lk-on-rule text-[2.5rem] leading-none font-light tabular">
                  {egp(find)}
                </dd>
              </div>
              <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop + FLOOR)}>
                <dt className="pv-muted text-small">{h.contract}</dt>
                <dd dir="ltr" className="lk-on-rule text-[2.5rem] leading-none font-light tabular">
                  {egp(contract)}
                </dd>
              </div>
            </dl>
            <div aria-hidden="true" className="relative w-10 shrink-0">
              <span className="pd-dim lk-h-grow absolute start-1 w-px" style={{ top: ROOF, bottom: 0, ...delay(0.6) }} />
              <span className="pd-dim-find lk-h-grow absolute end-1 w-[length:var(--stroke-measure)]" style={{ top: ROOF, height: findFloors * FLOOR, ...delay(0.9) }} />
              <span className="pd-dim-body lk-h-grow absolute end-1 w-[length:var(--stroke-measure)]" style={{ top: contractTop, bottom: 0, ...delay(0.7) }} />
              {[ROOF, contractTop, height - 1].map((y) => (
                <span key={y} className="pd-dim-body absolute end-0 h-px w-3" style={{ top: y }} />
              ))}
            </div>
            <Building findFloors={findFloors} height={height} />
          </div>

          <span className="lk-h-stamp absolute -end-8 z-10" style={{ top: height - 150, ...delay(1.6) }}>
            <Stamp label={h.stamp} />
          </span>
          <span className="lk-tag lk-h-fade absolute -end-3.5 z-10 -translate-y-1/2" style={{ top: contractTop, ...delay(1.9) }}>
            {d.words.deal}
          </span>
        </div>
        <div className="pv-rule mx-gutter border-t pt-4 pb-2">{footer}</div>
      </div>

      {/* ---------- Phones and tablets: the façade ---------- */}
      <div className="mx-auto flex max-w-xl flex-col gap-7 px-gutter-mobile pt-10 pb-4 xl:hidden">
        <div className="relative pt-9">
          <span className="lk-tag lk-h-fade absolute top-0 z-10" style={{ insetInlineEnd: `calc(${100 - share}% - 2.25rem)`, ...delay(1.4) }}>
            {d.words.deal}
          </span>
          <Facade share={share}>
            <h1 className="lk-h-fade flex flex-col px-5 pt-11" style={delay(0.2)}>
              <span className="text-hero-m">
                {h.title[0]} {h.title[1]}
              </span>
              <span className="text-hero-light-m pv-muted">{h.title[2]}</span>
            </h1>
            <div className="lk-h-fade mt-auto flex flex-col gap-1 ps-24 pe-5 pt-12 pb-12" style={delay(0.9)}>
              <span className="pv-muted text-small">{h.today}</span>
              <span className="flex items-baseline gap-2">
                <span dir="ltr" className="pv-muted text-[1.6875rem] leading-none font-extralight tabular">
                  {egp(today)}
                </span>
                <span className="pv-muted text-small">{h.currency}</span>
              </span>
            </div>
          </Facade>
          <span className="lk-h-stamp absolute -start-4 bottom-10 z-10 origin-center scale-[0.62]" style={delay(1.6)}>
            <Stamp label={h.stamp} />
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <div aria-hidden="true" className="relative h-[13px]">
            <span className="pd-dim-body absolute inset-x-0 top-1.5 h-px" />
            <span className="pd-dim-find lk-h-growx absolute end-0 top-[5px] h-[length:var(--stroke-measure)]" style={{ width: `${100 - share}%`, ...delay(1.1) }} />
            {["0%", `${share}%`, "100%"].map((at) => (
              <span key={at} className="pd-dim-body absolute top-0 h-[13px] w-px" style={{ insetInlineStart: at === "100%" ? "calc(100% - 1px)" : at }} />
            ))}
          </div>
          <dl className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <dt className="pv-muted text-small">{h.contract}</dt>
              <dd dir="ltr" className="text-[1.75rem] leading-none font-light tabular">
                {egp(contract)}
              </dd>
            </div>
            <div className="flex flex-col items-end gap-1">
              <dt className="pv-gold text-small font-medium">{h.find}</dt>
              <dd dir="ltr" className="pv-gold text-[1.75rem] leading-none font-light tabular">
                {egp(find)}
              </dd>
            </div>
          </dl>
        </div>

        <Link prefetch={false} href="/opportunities" className="pv-btn pd-btn-gold min-h-13 w-full gap-[1.125rem]">
          {h.primary}
          <Arrow />
        </Link>
        <p className="pv-muted text-lead">{h.lead}</p>
        <Link prefetch={false} href="/sell" className="pd-link pb-seller self-start">
          {h.secondary}
        </Link>
        <div className="pv-rule border-t pt-4">{footer}</div>
      </div>
    </section>
  );
}

/** One of the owner's two ways out (or what they paid), as a bar of what they paid (B). */
function Bar({ value, of, tone, label, amount, gold = false, note }: { value: number; of: number; tone: string; label: string; amount: string; gold?: boolean; note?: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <span>{label}</span>
        <Num className={gold ? "pv-gold text-[1.5rem]" : "text-[1.125rem]"}>{amount}</Num>
      </div>
      <div className="pb-track" aria-hidden="true">
        <div className={`pb-bar ${tone}`} style={{ width: `${Math.max(2, Math.round((value / of) * 100))}%` }} />
      </div>
      {note ? <p className="pv-muted text-small">{note}</p> : null}
    </div>
  );
}

export function DirectionD({ d }: { d: PreviewData }) {
  const { seller, buyer, result: r } = d;
  const rows = compareRows(d);
  const buyerNow = EXAMPLE.paid_amount + buyer.fee;

  return (
    <div data-preview="d">
      <PreviewStrip direction="d" />
      <PreviewNav d={d} surface="pv-light" logo="light" className="pd-navbar" sellClass="pv-btn pd-btn-seller" />
      <div id="pv-content" tabIndex={-1} className="outline-none">
        <Hero d={d} />

        {/* Us and the brokers' resale market (draft copy): the brokers on paper, our side a piece of the evening. */}
        <section aria-labelledby="pd-compare" className="pv-light px-gutter-mobile py-14 md:px-gutter md:py-20">
          <Heading id="pd-compare" draft className="mb-8">
            لقطه وسوق الوسطاء
          </Heading>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="pv-light2 pd-panel flex flex-col p-6 md:p-8">
              <h3 className="pv-muted mb-2 text-h3">سوق الوسطاء</h3>
              <dl className="flex flex-col">
                {rows.map((row) => (
                  <div key={row.label} className="pv-rule border-b py-3 last:border-b-0">
                    <dt className="pv-muted text-small">{row.label}</dt>
                    <dd>{row.broker}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="pv-dark2 pd-panel flex flex-col p-6 md:p-8">
              <h3 className="mb-2 text-h3">لقطه</h3>
              <dl className="flex flex-col">
                {rows.map((row) => (
                  <div key={row.label} className="pv-rule border-b py-3 last:border-b-0">
                    <dt className="pv-muted text-small">{row.label}</dt>
                    <dd>{row.lokta}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        {/* The page's one night-teal band: the worked example, the owner's two ways out as bars; the buyer in lilac. */}
        <section aria-labelledby="pd-example" className="pv-dark px-gutter-mobile py-14 md:px-gutter md:py-20">
          <div className="mb-10 flex flex-col gap-2">
            <h2 id="pd-example" className="text-h2-m font-light md:text-h2">
              مثال بالأرقام: عقد بـ <Num>{egp(EXAMPLE.total_price)}</Num>، دُفع منه <Num>{egp(EXAMPLE.paid_amount)}</Num> على {EXAMPLE.years_paid} سنوات
            </h2>
            <p className="pv-muted text-small">
              {d.hero.exampleNote} {DRAFT}
            </p>
          </div>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <div className="flex flex-col gap-6">
              <p className="pb-tag pb-seller">{SELLER}</p>
              <Bar value={EXAMPLE.paid_amount} of={EXAMPLE.paid_amount} tone="pd-bar-paid" label={r.paid} amount={egp(EXAMPLE.paid_amount)} />
              <Bar
                value={seller.cancel.refund_min}
                of={EXAMPLE.paid_amount}
                tone="pd-bar-cancel"
                label={`${r.cancelTitle}: ${r.refund}`}
                amount={egp(seller.cancel.refund_min)}
                note={`${r.deduction} ${egp(seller.cancel.penalty_min)} (${r.basisTotal})، ${r.refundLump}.`}
              />
              <Bar
                value={seller.transfer.net}
                of={EXAMPLE.paid_amount}
                tone="pb-seller"
                label={`${r.sellTitle}: ${r.net}`}
                amount={egp(seller.transfer.net)}
                gold
                note={`${r.transferFee} ${egp(seller.transfer.transfer_fee)} (${r.transferFeeNote})، ${r.loktaFee} ${egp(seller.transfer.lokta_fee)}.`}
              />
              <div className="pv-rule flex flex-wrap items-baseline justify-between gap-4 border-t pt-5">
                <span className="text-lead">{r.difference}</span>
                <Num className="pv-gold text-[2.5rem] leading-none">{egp(seller.advantage_min)}</Num>
              </div>
            </div>
            <div className="flex flex-col gap-6">
              <p className="pb-tag pb-buyer">{BUYER}</p>
              <div className="pv-dark2 pd-panel flex flex-col gap-4 p-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.words.payOwner}</span>
                  <Num className="text-[1.125rem]">{egp(EXAMPLE.paid_amount)}</Num>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.buyerFeeLabel}</span>
                  <Num className="text-[1.125rem]">{egp(buyer.fee)}</Num>
                </div>
                <div className="pv-rule flex items-baseline justify-between gap-4 border-t pt-4">
                  <span className="font-medium">الآن</span>
                  <Num className="pv-gold text-[1.5rem]">{egp(buyerNow)}</Num>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span>{d.words.remaining}</span>
                  <Num className="text-[1.125rem]">{egp(d.remaining)}</Num>
                </div>
                <p className="pv-muted text-small">على جدول الأقساط نفسه، بدلًا من المالك.</p>
              </div>
              <dl className="grid gap-3 text-small sm:grid-cols-2">
                {d.rules.map((rule) => (
                  <div key={rule.label} className="pv-dark2 pd-panel-sm flex flex-col gap-1 p-4">
                    <dt className="pv-muted">{rule.label}</dt>
                    <dd>{rule.value}</dd>
                  </div>
                ))}
                <div className="pv-dark2 pd-panel-sm flex flex-col gap-1 p-4 sm:col-span-2">
                  <dt className="pv-muted">عمولة لقطه</dt>
                  <dd>{d.fees}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        {/* The opportunities header and three real cards: the buyer's side, in lilac; contract prices in deep gold. */}
        <section aria-labelledby="pd-opps" className="pv-light px-gutter-mobile py-14 md:px-gutter md:py-20">
          <header className="mb-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
              <h2 id="pd-opps" className="text-section-m md:text-section">
                {d.opportunities.title}
              </h2>
              <p className="pb-tag pb-buyer">{d.opportunities.count}</p>
            </div>
            <p className="pv-muted max-w-[40rem]">{d.opportunities.intro}</p>
            <div className="flex flex-wrap gap-2">
              {d.opportunities.types.map((type, i) => (
                <Link prefetch={false} key={type.code} href={`/opportunities?type=${type.code}`} data-active={i === 0 ? "" : undefined} className="pv-chip">
                  {type.label}
                </Link>
              ))}
            </div>
          </header>
          <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {d.units.map((u) => {
              const f = cardFacts(u, d.words);
              return (
                <li key={u.code} className="pv-light2 pd-card flex flex-col">
                  <div className="relative p-2 pb-0">
                    <CardPhoto u={u} w={d.words} className="pd-photo aspect-[4/3] w-full" />
                    {u.is_verified ? <span className="pd-verified absolute start-5 top-5">{d.words.verified}</span> : null}
                  </div>
                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex flex-col gap-1">
                      <p className="pv-muted text-small">
                        <Num>{u.code}</Num> · {f.meta}
                      </p>
                      <h3 className="text-h3">{u.title}</h3>
                      <p className="pv-muted text-small">{f.place}</p>
                    </div>
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="pv-muted text-small">{d.words.contractPrice}</span>
                      <Num className="pv-gold text-price-card-m md:text-price-card">{f.contract === null ? "—" : egp(f.contract)}</Num>
                    </div>
                    <div className="pv-rule grid grid-cols-2 gap-3 border-t pt-3">
                      <div className="flex flex-col">
                        <span className="pb-buyer text-small font-medium">{d.words.payOwner}</span>
                        <Num>{egp(f.pay)}</Num>
                      </div>
                      <div className="flex flex-col">
                        <span className="pv-muted text-small">{d.words.remaining}</span>
                        <Num>{egp(f.remaining)}</Num>
                      </div>
                    </div>
                    {f.installments && f.installmentAmount ? (
                      <p className="pv-muted text-small">
                        {f.installments} × <Num>{egp(f.installmentAmount)}</Num>
                      </p>
                    ) : null}
                    <Link prefetch={false} href={f.href} className="pb-buyer mt-auto inline-flex min-h-11 items-center gap-2.5 font-medium hover:underline">
                      {d.words.open}
                      <span className="sr-only">: {u.title}</span>
                      <Arrow />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* The live home's seller band, approved texts as they are; the owner's side, in teal. */}
        <section aria-labelledby="pd-seller" className="pv-light2 grid gap-8 px-gutter-mobile py-section-m lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:items-center lg:gap-12 lg:px-gutter">
          <div className="flex flex-col gap-4">
            <span className="pb-tag pb-seller">{d.sellerBand.kicker}</span>
            <h2 id="pd-seller" className="text-section-m md:text-section">
              {d.sellerBand.title}
            </h2>
            <p className="pv-muted text-body">{d.sellerBand.body}</p>
            <div className="mt-2 flex flex-col items-start gap-2">
              <Link prefetch={false} href="/sell" className="pv-btn pd-btn-seller-fill gap-[1.125rem]">
                {d.sellerBand.cta}
                <Arrow />
              </Link>
              <span className="pv-muted text-small">{d.sellerBand.note}</span>
            </div>
          </div>
          <ol className="grid gap-x-8 sm:grid-cols-2">
            {d.sellerBand.steps.map((step, i) => (
              <li key={step.title} className="pv-rule grid grid-cols-[2.25rem_minmax(0,1fr)] items-baseline gap-x-3 gap-y-1 border-t py-4">
                <Num className="pb-seller text-annotation">{String(i + 1).padStart(2, "0")}</Num>
                <span className="text-[1.0625rem] font-medium">{step.title}</span>
                <span className="pv-muted col-start-2 text-small">{step.text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
