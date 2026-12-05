import { Wordmark } from "./Wordmark";

/**
 * The photo placeholder (Michael 2026-11-30, replacing the drawn plate): what a unit without a good photo shows in
 * its 4:3 photo frame, on cards (grid and list), the unit page, compound pages and the home finds. The client's logo
 * (2026-12-04) sits centred and calm on a quiet zone; behind it a fine architectural elevation in the Blueprint language (hairlines
 * that stay 1 px at any size, the dimension lines with their 45° ticks, the paid segment in a soft gold); under it one
 * line, "صور الوحدة قيد المراجعة" / "Unit photos under review" (site text listing.photos_review). Static SVG, no
 * motion. The drawing mirrors in Arabic so its dimension line sits at the reading end. On small frames (list
 * thumbnails) the line is left out and the house mark stands in for the full logo.
 *
 * Decorative on cards (the card names the unit, its photo link is hidden from screen readers). With `labelled` (the
 * unit page, where it stands for the gallery) it is an image named by its line.
 */
export function PhotoPlaceholder({ line, labelled = false, className = "" }: { line: string; labelled?: boolean; className?: string }) {
  return (
    <div
      role={labelled ? "img" : undefined}
      aria-label={labelled ? line : undefined}
      aria-hidden={labelled ? undefined : true}
      className={`@container relative isolate aspect-[4/3] w-full overflow-hidden bg-surface-1 ${className}`}
    >
      <Elevation />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(closest-side,var(--color-surface-1)_35%,transparent)] [background-size:78%_62%] bg-center bg-no-repeat" />
      <div aria-hidden={labelled ? true : undefined} className="relative flex size-full flex-col items-center justify-center gap-3 px-4 text-center">
        {/* The client's logo (2026-12-04): the house mark alone on small frames, the full logo from 15rem. */}
        <Wordmark variant="icon" alt="" className="h-8 @[15rem]:hidden" />
        <Wordmark alt="" className="hidden h-20 @[15rem]:block @[24rem]:h-24" />
        <span className="hidden text-[0.8125rem] leading-snug text-text-2 @[15rem]:block @[24rem]:text-[0.875rem]">{line}</span>
      </div>
    </div>
  );
}

/**
 * The elevation drawing: a street of three buildings on a ground line, dimensioned like a sheet. Behind the logo on the
 * photo placeholder (`slice`, filling the 4:3 frame) and on the account pages' drawing sheet (`meet`, standing on the
 * sheet's foot).
 */
export function Elevation({ fit = "slice" }: { fit?: "slice" | "meet" }) {
  const line = { vectorEffect: "non-scaling-stroke" as const, strokeWidth: 1 };
  const floors = (x1: number, x2: number, from: number, to: number, step: number) =>
    Array.from({ length: Math.floor((to - from) / step) - 1 }, (_, i) => from + step * (i + 1)).map((y) => <path key={`${x1}-${y}`} d={`M${x1} ${y}H${x2}`} {...line} />);
  const windows = (xs: number[], from: number, to: number, step: number, w: number, h: number) =>
    Array.from({ length: Math.floor((to - from) / step) }, (_, i) => from + step * i + (step - h) / 2).flatMap((y) => xs.map((x) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} {...line} />));
  const tick = (x: number, y: number) => <path d={`M${x - 4} ${y + 4}L${x + 4} ${y - 4}`} {...line} />;

  return (
    <svg aria-hidden="true" viewBox="0 0 400 300" preserveAspectRatio={fit === "slice" ? "xMidYMid slice" : "xMidYMax meet"} fill="none" stroke="currentColor" className="absolute inset-0 size-full text-text-3 rtl:-scale-x-100">
      {/* the street */}
      <g opacity="0.34">
        <path d="M60 150H150V250H60Z" {...line} />
        <path d="M150 64H284V250H150Z" {...line} />
        <path d="M146 64H288" {...line} />
        <path d="M232 64V50H264V64" {...line} />
        <path d="M284 118H344V250H284Z" {...line} />
        <path d="M16 250H384" {...line} />
      </g>
      <g opacity="0.16">
        {floors(60, 150, 150, 250, 25)}
        {floors(150, 284, 64, 250, 26.5)}
        {[304, 324].map((x) => <path key={x} d={`M${x} 118V250`} {...line} />)}
        {windows([70, 96, 122], 152, 250, 25, 16, 11)}
        {windows([162, 192, 222, 252], 66, 250, 26.5, 18, 12)}
        {Array.from({ length: 31 }, (_, i) => 22 + i * 12).map((x) => <path key={x} d={`M${x} 258L${x + 6} 252`} {...line} />)}
      </g>
      {/* the dimension lines: the height at the end, the width under the street, the "paid" segment in gold */}
      <g opacity="0.42">
        <path d="M288 64H368M348 250H368" {...line} />
        <path d="M362 64V250" {...line} />
        {tick(362, 64)}
        {tick(362, 250)}
        <path d="M150 254V280M284 254V280" {...line} />
        <path d="M150 274H284" {...line} />
        {tick(150, 274)}
        {tick(284, 274)}
      </g>
      <path d="M150 274H206" vectorEffect="non-scaling-stroke" strokeWidth={2} className="text-gold" stroke="currentColor" opacity="0.55" />
    </svg>
  );
}
