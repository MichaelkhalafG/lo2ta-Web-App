import type { ReactNode } from "react";

/**
 * A missing page or a failure (audit D6), drawn as a sheet that is not in the set: the sheet number in the title
 * block, a plain statement of what happened, and a way on. No apology, no mood: direction.
 */
export function StatePage({ sheet, label, title, body, children }: { sheet: string; label: string; title: string; body: string; children: ReactNode }) {
  return (
    <section className="px-gutter-mobile py-section-m md:px-gutter md:py-section">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <DrawnMark />
        <dl className="grid w-fit grid-cols-[auto_auto] rounded-xs border border-frame text-small">
          <dt className="border-e border-line px-3.5 py-2.5 text-text-3">{sheet}</dt>
          <dd className="px-3.5 py-2.5 font-mono font-medium" dir="ltr">
            {label}
          </dd>
        </dl>
        <h1 className="text-display-m md:text-[4rem] md:leading-[1.3]">{title}</h1>
        <p className="max-w-[36rem] text-lead text-text-2">{body}</p>
        <div className="flex flex-wrap items-center gap-4">{children}</div>
      </div>
    </section>
  );
}

export const primaryAction = "lk-btn lk-btn-gold";
export const secondaryAction = "lk-btn lk-btn-line";

/** A sheet that is not in the set: an empty drawing frame with its corner ticks (REV 5 boards "404", "Error"). */
function DrawnMark() {
  return (
    <div aria-hidden="true" className="relative h-28 w-44 rounded-xs bg-surface-1" style={{ backgroundImage: "repeating-linear-gradient(to left, transparent 0 19px, rgb(169 180 195 / 0.07) 19px 20px), repeating-linear-gradient(to top, transparent 0 19px, rgb(169 180 195 / 0.07) 19px 20px)" }}>
      {["start-2 top-2 border-s border-t", "end-2 top-2 border-e border-t", "start-2 bottom-2 border-s border-b", "end-2 bottom-2 border-e border-b"].map((c) => (
        <span key={c} className={`absolute size-3 border-text-3 ${c}`} />
      ))}
      <span className="absolute inset-x-6 top-1/2 h-px rotate-[-18deg] bg-line-measure" />
    </div>
  );
}
