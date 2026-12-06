import type { CSSProperties, ReactNode } from "react";
import { Arrow } from "@/components/Arrow";
import { ArrowButton } from "@/components/ArrowButton";
import { VerifiedStamp } from "@/components/VerifiedStamp";
import { Link } from "@/i18n/navigation";
import { money } from "@/lib/listing";
import { paths } from "@/lib/nav";

type Words = {
  title1: string;
  title2: string;
  title3: string;
  lead: string;
  ctaPrimary: string;
  ctaSecondary: string;
  note: string;
  contract: string;
  find: string;
  today: string;
  currency: string;
  sheet: string;
  stamp: string;
  deal: string;
};

/** One floor of the drawing, in px: the sheet's rules are floors, and the building is the price measured in floors. */
const FLOOR = 80;
/** The sheet starts its first rule this far below its top edge (room for the roof). */
const ROOF = 50;
/** The example sheet's code (the hero is an illustration, labelled as such). */
const CODE = "LK-NC-0124";

/**
 * The home hero (REV 5 boards). Wide screens, from 1280 px: one ruled sheet across the page (a faint rule every floor;
 * the contract floor's rule is no longer gold, Michael 2026-12-06: it cut across the whole hero), faint skyline blocks
 * under the headline at the reading start, and at the reading end the
 * Lokta building drawn to scale: its full height is today's price for a similar unit, its body the contract price,
 * and the gold-tinted top floors the buyer's find (today minus the contract). A vertical dimension beside it and the
 * three figures, the verified stamp on its corner, the لقطة tag at the contract floor; under the sheet, the example's
 * code and the note that it is an example. Phones and tablets (board version 2, "the façade"): the same building
 * turned on its side as a frame holding the headline, its find at the reading end, a horizontal dimension under it,
 * then the gold button across the width. The drawing is decorative (hidden from screen readers); the figures are
 * text. The motion is CSS only, once on load, and off under reduced motion.
 */
export function HomeHero({ contract, today, words }: { contract: number; today: number; words: Words }) {
  const find = today - contract;
  // Six floors (review round 2026-12-05: the hero one floor shorter, nothing lost).
  const floors = 6;
  // At least one floor of contract and two of find: each figure then stands on a rule of its own (X16).
  const contractFloors = Math.max(1, Math.min(floors - 2, Math.round((floors * contract) / today)));
  const findFloors = floors - contractFloors;
  const height = ROOF + floors * FLOOR;
  const contractTop = ROOF + findFloors * FLOOR;
  const share = Math.round((contract / today) * 1000) / 10;
  const delay = (s: number): CSSProperties => ({ animationDelay: `${Math.round(s * 55) / 100}s` });

  // Each figure's number stands on a floor rule (its box ends at the rule; lk-on-rule trims the line box to the
  // baseline): today's price one floor above the contract floor, the find on the gold contract floor, the contract
  // price one floor below it. The label sits above its number.
  const onRule = (y: number): CSSProperties => ({ top: 0, height: y });
  const figures = (
    <dl className="contents">
      <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop - FLOOR)}>
        <dt className="text-small text-text-2">{words.today}</dt>
        <dd className="flex items-baseline gap-2">
          <span dir="ltr" className="lk-h-outline lk-on-rule text-[2.5rem] leading-none font-extralight tabular">
            {money(today)}
          </span>
          <span className="lk-on-rule text-small text-text-3">{words.currency}</span>
        </dd>
      </div>
      <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop)}>
        <dt className="text-small font-medium text-gold">{words.find}</dt>
        <dd dir="ltr" className="lk-on-rule text-[2.5rem] leading-none font-light text-gold tabular">
          {money(find)}
        </dd>
      </div>
      <div className="absolute inset-x-0 flex flex-col justify-end gap-2.5" style={onRule(contractTop + FLOOR)}>
        <dt className="text-small text-text-2">{words.contract}</dt>
        <dd dir="ltr" className="lk-on-rule text-[2.5rem] leading-none font-light text-text-1 tabular">
          {money(contract)}
        </dd>
      </div>
    </dl>
  );

  const footer = (
    <div className="flex items-baseline justify-between gap-4 text-small">
      <span className="flex shrink-0 items-baseline gap-2.5 whitespace-nowrap">
        <span className="text-text-3">{words.sheet}</span>
        <span dir="ltr" className="font-mono text-annotation text-text-1">
          {CODE}
        </span>
      </span>
      <span className="text-end text-text-2">{words.note}</span>
    </div>
  );

  return (
    <section className="overflow-hidden">
      {/* ---------- Wide screens: the ruled sheet ---------- */}
      <div className="hidden pt-10 xl:block">
        <div className="relative mx-gutter" style={{ height }}>
          {Array.from({ length: floors }, (_, i) => ROOF + i * FLOOR).map((top, i) => (
            <span
              key={top}
              aria-hidden="true"
              className="absolute -inset-x-gutter h-px"
              style={{ top, background: i === 0 ? "rgb(169 180 195 / 0.16)" : "rgb(169 180 195 / 0.075)" }}
            />
          ))}

          {/* Skyline under the headline: neighbouring blocks, quieter than the building. */}
          {[
            { at: 0, w: 176, h: 2 },
            { at: 196, w: 150, h: 1 },
            { at: 366, w: 196, h: 2 },
            { at: 582, w: 160, h: 3, grid: true },
          ].map((b, i) => (
            <div key={b.at} aria-hidden="true" className="lk-h-rise absolute bottom-0 flex flex-col" style={{ insetInlineStart: b.at, width: b.w, ...delay(0.1 + i * 0.09) }}>
              <div className="border-t border-dashed border-[rgb(169_180_195/0.4)]" style={{ height: FLOOR }} />
              <div
                className="border-t border-[rgb(169_180_195/0.3)]"
                style={{
                  height: b.h * FLOOR,
                  background: b.grid
                    ? "repeating-linear-gradient(to left, transparent 0 39px, rgb(169 180 195 / 0.07) 39px 40px), rgb(232 236 242 / 0.045)"
                    : "rgb(232 236 242 / 0.045)",
                }}
              />
            </div>
          ))}

          {/* The headline, the lead and the actions, at the reading start. */}
          <div className="absolute inset-y-0 start-0 w-[calc(100%-38rem)]">
            {/* The page's one <h1> is the phone façade's (what search engines read first); this is the same heading.
                It starts at the sheet's top rule and reads across the same floors as the figures (Michael, review round
                2026-12-05): the first line on the floor of today's price, the second on the find's gold floor. */}
            <div role="heading" aria-level={1} className="lk-h-fade absolute start-0 flex flex-col" style={{ top: contractTop - 2 * FLOOR, ...delay(0.2) }}>
              <span className="flex h-20 items-end">
                <span className="lk-hero-line lk-on-rule text-hero whitespace-nowrap">
                  {words.title1} {words.title2}
                </span>
              </span>
              <span className="flex h-20 items-end">
                <span className="lk-hero-line lk-on-rule text-hero-light whitespace-nowrap text-text-2">{words.title3}</span>
              </span>
            </div>
            {/* The lead's first line on the contract price's floor (two lines a floor); the actions follow it, so a
                longer lead can never cover them. */}
            <div className="lk-h-fade absolute start-0 flex max-w-[34rem] flex-col gap-4" style={{ top: contractTop + FLOOR, ...delay(0.45) }}>
              <p className="lk-hero-lead lk-from-rule text-lead leading-10 text-text-2">{words.lead}</p>
              <div className="flex items-center gap-8">
                <ArrowButton href={paths.opportunities}>{words.ctaPrimary}</ArrowButton>
                <Link href={paths.sell} className="lk-link text-body whitespace-nowrap">
                  {words.ctaSecondary}
                </Link>
              </div>
            </div>
          </div>

          {/* The figures, the dimensions and the building, at the reading end. */}
          <div className="absolute inset-y-0 end-0 flex w-[37rem] gap-6">
            <div className="lk-h-fade relative w-[15rem]" style={delay(1.2)}>
              {figures}
            </div>
            <div aria-hidden="true" className="relative w-10 shrink-0">
              <span className="lk-h-grow absolute start-1 w-px bg-text-3" style={{ top: ROOF, bottom: 0, ...delay(0.6) }} />
              <span className="lk-h-grow absolute end-1 w-[length:var(--stroke-measure)] bg-gold" style={{ top: ROOF, height: findFloors * FLOOR, ...delay(0.9) }} />
              <span className="lk-h-grow absolute end-1 w-[length:var(--stroke-measure)] bg-text-1" style={{ top: contractTop, bottom: 0, ...delay(0.7) }} />
              {[ROOF, contractTop, height - 1].map((y) => (
                <span key={y} className="absolute end-0 h-px w-3 bg-text-1" style={{ top: y }} />
              ))}
            </div>
            <Building floors={floors} findFloors={findFloors} height={height} />
          </div>

          <span className="lk-h-stamp absolute -end-8 z-10" style={{ top: height - 150, ...delay(1.6) }}>
            <VerifiedStamp label={words.stamp} />
          </span>
          <span className="lk-tag lk-h-fade absolute -end-3.5 z-10 -translate-y-1/2" style={{ top: contractTop, ...delay(1.9) }}>
            {words.deal}
          </span>
        </div>
        <div className="mx-gutter border-t border-line pt-4 pb-2">{footer}</div>
      </div>

      {/* ---------- Phones and tablets: the façade ---------- */}
      <div className="mx-auto flex max-w-xl flex-col gap-7 px-gutter-mobile pt-10 pb-4 xl:hidden">
        <div className="relative pt-9">
          <span className="lk-tag lk-h-fade absolute top-0 z-10" style={{ insetInlineEnd: `calc(${100 - share}% - 2.25rem)`, ...delay(1.4) }}>
            {words.deal}
          </span>
          <Facade share={share}>
            <h1 className="lk-h-fade flex flex-col px-5 pt-11" style={delay(0.2)}>
              <span className="text-hero-m">
                {words.title1} {words.title2}
              </span>
              <span className="text-hero-light-m text-text-2">{words.title3}</span>
            </h1>
            <div className="lk-h-fade mt-auto flex flex-col gap-1 ps-24 pe-5 pt-12 pb-12" style={delay(0.9)}>
              <span className="text-small text-text-2">{words.today}</span>
              <span className="flex items-baseline gap-2">
                <span dir="ltr" className="lk-h-outline text-[1.6875rem] leading-none font-extralight tabular">
                  {money(today)}
                </span>
                <span className="text-small text-text-3">{words.currency}</span>
              </span>
            </div>
          </Facade>
          <span className="lk-h-stamp absolute -start-4 bottom-10 z-10 origin-center scale-[0.62]" style={delay(1.6)}>
            <VerifiedStamp label={words.stamp} />
          </span>
        </div>

        <div className="flex flex-col gap-3">
          <div aria-hidden="true" className="relative h-[13px]">
            <span className="absolute inset-x-0 top-1.5 h-px bg-text-1" />
            <span className="lk-h-growx absolute end-0 top-[5px] h-[length:var(--stroke-measure)] bg-gold" style={{ width: `${100 - share}%`, ...delay(1.1) }} />
            {["0%", `${share}%`, "100%"].map((at) => (
              <span key={at} className="absolute top-0 h-[13px] w-px bg-text-1" style={{ insetInlineStart: at === "100%" ? "calc(100% - 1px)" : at }} />
            ))}
          </div>
          <dl className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1">
              <dt className="text-small text-text-2">{words.contract}</dt>
              <dd dir="ltr" className="text-[1.75rem] leading-none font-light text-text-1 tabular">
                {money(contract)}
              </dd>
            </div>
            <div className="flex flex-col items-end gap-1">
              <dt className="text-small font-medium text-gold">{words.find}</dt>
              <dd dir="ltr" className="text-[1.75rem] leading-none font-light text-gold tabular">
                {money(find)}
              </dd>
            </div>
          </dl>
        </div>

        <Link href={paths.opportunities} className="lk-btn lk-btn-gold w-full gap-[1.125rem]">
          {words.ctaPrimary}
          <Arrow />
        </Link>
        <p className="text-lead text-text-2">{words.lead}</p>
        <Link href={paths.sell} className="lk-link self-start text-body">
          {words.ctaSecondary}
        </Link>
        <div className="border-t border-line pt-4">{footer}</div>
      </div>
    </section>
  );
}

/** The Lokta building at the reading end of the sheet: a roof box, the find floors tinted gold, the body in light. */
function Building({ floors, findFloors, height }: { floors: number; findFloors: number; height: number }) {
  const width = 264;
  const window = (floor: number, col: number) => ({ x: 14.5 + col * 66, y: ROOF + floor * FLOOR + 20.8 });
  const contractTop = ROOF + findFloors * FLOOR;

  return (
    <svg aria-hidden="true" width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="lk-h-rise block shrink-0" style={{ animationDelay: "0.4s" }}>
      <rect x="196" y="14" width="44" height={ROOF - 14} fill="none" stroke="rgb(169 180 195 / 0.6)" strokeWidth="1" />
      <rect x="0" y={ROOF} width={width} height={findFloors * FLOOR} fill="rgb(212 176 106 / 0.09)" />
      <path d={`M.7 ${contractTop}V${ROOF}H${width - 0.7}V${contractTop}`} fill="none" stroke="rgb(212 176 106 / 0.75)" strokeWidth="1.2" />
      <rect x="0" y={contractTop} width={width} height={height - contractTop} fill="rgb(232 236 242 / 0.035)" />
      <path d={`M.7 ${height}V${contractTop}H${width - 0.7}V${height}`} fill="none" stroke="#E8ECF2" strokeWidth="1.4" />
      {Array.from({ length: floors - 1 }, (_, i) => ROOF + (i + 1) * FLOOR)
        .filter((y) => y !== contractTop)
        .map((y) => (
          <path key={y} d={`M0 ${y}H${width}`} stroke={y < contractTop ? "rgb(212 176 106 / 0.4)" : "rgb(169 180 195 / 0.5)"} strokeWidth="1" />
        ))}
      {Array.from({ length: floors }, (_, floor) =>
        [0, 1, 2, 3].map((col) => {
          const w = window(floor, col);
          return <rect key={`${floor}-${col}`} x={w.x} y={w.y} width="37" height="40" fill="none" stroke={floor < findFloors ? "rgb(212 176 106 / 0.8)" : "rgb(169 180 195 / 0.6)"} strokeWidth="1" />;
        }),
      )}
    </svg>
  );
}

/** The façade (phone hero, board version 2): the building on its side, its find floors at the reading end. */
function Facade({ share, children }: { share: number; children: ReactNode }) {
  const windows = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="lk-h-fade relative flex min-h-[19.5rem] flex-col border-[1.4px] border-text-1" style={{ animationDelay: "0.1s" }}>
      <div aria-hidden="true" className="absolute inset-y-0 end-0 border-s border-[rgb(212_176_106/0.75)] bg-[rgb(212_176_106/0.09)]" style={{ width: `${100 - share}%` }} />
      {(["top-2", "bottom-2"] as const).map((edge) => (
        <div key={edge} aria-hidden="true" className={`absolute inset-x-2 ${edge} grid grid-cols-10 gap-2`}>
          {windows.map((i) => (
            <span key={i} className={`h-3.5 border ${i >= Math.round(share / 10) ? "border-[rgb(212_176_106/0.8)]" : "border-[rgb(169_180_195/0.6)]"}`} />
          ))}
        </div>
      ))}
      <div className="relative flex flex-1 flex-col">{children}</div>
    </div>
  );
}
