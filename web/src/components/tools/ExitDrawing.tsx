import { money } from "@/lib/listing";

/*
 * The seller's two exits drawn as dimension lines on one scale (the Blueprint identity's plan line, board 06.3):
 * what was paid is the overall dimension; cancelling returns a range (solid to the lowest refund, a hatched band to
 * the highest); selling through Lokta returns the net. Read from the reading-start edge in both languages.
 */

type Row = { label: string; from: number; to: number; value: string; tone: "paid" | "cancel" | "sell" };

function share(amount: number, scale: number): number {
  return scale > 0 ? Math.min(100, Math.max(0, (amount / scale) * 100)) : 0;
}

export function ExitDrawing({
  paid,
  refundMin,
  refundMax,
  net,
  labels,
  currency,
}: {
  paid: number;
  refundMin: number;
  refundMax: number;
  net: number;
  labels: { paid: string; cancel: string; sell: string };
  currency: string;
}) {
  const scale = Math.max(paid, net, refundMax, 1);
  const rows: Row[] = [
    { label: labels.paid, from: paid, to: paid, value: money(paid), tone: "paid" },
    { label: labels.cancel, from: refundMin, to: refundMax, value: refundMin === refundMax ? money(refundMin) : `${money(refundMin)} – ${money(refundMax)}`, tone: "cancel" },
    { label: labels.sell, from: Math.max(0, net), to: Math.max(0, net), value: money(net), tone: "sell" },
  ];
  const summary = rows.map((r) => `${r.label}: ${r.value} ${currency}`).join(". ");

  return (
    <figure className="flex flex-col gap-4 border-y border-line py-5" aria-label={summary}>
      {rows.map((row) => {
        const solid = share(row.from, scale);
        const band = share(row.to, scale) - solid;
        const bar = row.tone === "sell" ? "bg-gold" : row.tone === "cancel" ? "bg-text-2" : "bg-text-1";

        return (
          <div key={row.tone} aria-hidden="true" className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className={`text-small ${row.tone === "paid" ? "text-text-3" : "font-medium text-text-1"}`}>{row.label}</span>
              <span className={`text-lead font-medium tabular ${row.tone === "sell" ? "text-gold" : row.tone === "paid" ? "text-text-2" : "text-text-1"}`} dir="ltr">
                {row.value}
              </span>
            </div>
            <div className="relative h-3 rounded-full bg-surface-3">
              <span className={`absolute inset-y-0 start-0 rounded-full ${row.tone === "paid" ? "bg-text-3" : bar}`} style={{ width: `${solid}%` }} />
              {band > 0 ? (
                <span
                  className="absolute inset-y-0 border-y border-text-3 bg-[repeating-linear-gradient(135deg,var(--color-line-strong)_0_2px,transparent_2px_6px)]"
                  style={{ insetInlineStart: `${solid}%`, width: `${band}%` }}
                />
              ) : null}
            </div>
          </div>
        );
      })}
    </figure>
  );
}
