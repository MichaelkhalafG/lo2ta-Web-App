import type { CSSProperties } from "react";
import { money } from "@/lib/listing";

type Props = {
  paid: number;
  remaining: number;
  /** "You pay the owner" (the paid share is added after it). */
  paidLabel: string;
  /** "Left to the developer". */
  remainingLabel: string;
  /** The paid share of the contract, 0 to 100. */
  share: number;
  /** "Owner accepts from X", when the seller accepts less. */
  note?: { label: string; amount: number } | null;
};

/**
 * The dimension line (shared components board, REV 5): what the buyer pays the owner against what is left to the
 * developer. Everything about the paid part sits at the reading-start edge: its figure above, its 2px segment from
 * the start, its label and share below; the remaining figure and label sit at the end. Base line 1px at 38%,
 * 13px ticks with 45° slashes; the segment draws in once (off under reduced motion). Fixes the card's old line,
 * whose heavy segment sat under the remaining amount in Arabic (the figures row was forced left to right).
 */
export function DimensionLine({ paid, remaining, paidLabel, remainingLabel, share, note }: Props) {
  const at = Math.min(100, Math.max(0, share));
  const spot = (inset: string): CSSProperties => ({ insetInlineStart: inset === "100%" ? "calc(100% - 1px)" : inset });

  return (
    <div className="flex flex-col gap-[9px]" aria-label={`${paidLabel} ${money(paid)} · ${remainingLabel} ${money(remaining)}`} role="group">
      <div aria-hidden="true" className="flex justify-between gap-3 font-mono text-[0.8125rem] leading-none font-medium tabular">
        <span dir="ltr" className="text-text-1">
          {money(paid)}
        </span>
        <span dir="ltr" className="text-text-2">
          {money(remaining)}
        </span>
      </div>
      <div aria-hidden="true" className="relative h-[13px]">
        <span className="absolute inset-x-0 top-1.5 h-px bg-line-measure" />
        <span className="absolute start-0 top-[5px] h-[length:var(--stroke-measure)] animate-draw bg-text-1 origin-start" style={{ width: `${at}%` }} />
        <Tick style={spot("0%")} tone="bg-text-1" />
        <Tick style={spot(`${at}%`)} tone="bg-text-1" />
        <Tick style={spot("100%")} tone="bg-text-3" />
      </div>
      <div aria-hidden="true" className="flex justify-between gap-3 text-micro text-text-3">
        <span>
          {paidLabel} · <span dir="ltr">{Math.round(at)}%</span>
        </span>
        <span>{remainingLabel}</span>
      </div>
      {note ? (
        <span className="text-small font-medium text-success">
          {note.label}{" "}
          <span className="tabular" dir="ltr">
            {money(note.amount)}
          </span>
        </span>
      ) : null}
    </div>
  );
}

/** A dimension tick: a 13px stroke and its 45° slash. */
function Tick({ style, tone }: { style: CSSProperties; tone: string }) {
  return (
    <>
      <span className={`absolute top-0 h-[13px] w-px ${tone}`} style={style} />
      <span className={`absolute top-px h-[11px] w-px rotate-45 ${tone}`} style={style} />
    </>
  );
}
