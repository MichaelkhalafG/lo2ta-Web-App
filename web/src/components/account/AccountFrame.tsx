import type { ReactNode } from "react";
import { SheetRule } from "../ContentPage";
import { Elevation } from "../PhotoPlaceholder";

/**
 * The frame of the sign-in pages (sign in, register, forgot and reset password, e-mail confirmation; redesign of
 * 2026-12-05 in the public site's language): the drawing-number label, the title and intro at the reading start, the
 * sheet's rule, then the form on its panel. From 1024 px a drawing sheet stands beside it: the building elevation of
 * the photo placeholder on the sheet grid with corner ticks, decorative and still, so the page reads as one of the
 * site's sheets rather than a bare form.
 */
export function AuthFrame({ label, title, intro, children }: { label: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="px-gutter-mobile pt-10 pb-section-m md:px-gutter md:pt-16 md:pb-section">
      <div className="mx-auto grid max-w-6xl items-start gap-12 lg:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] lg:gap-20">
        <div className="flex min-w-0 flex-col gap-8">
          <header className="flex flex-col gap-4">
            <span className="font-mono text-annotation text-text-3" dir="ltr">
              {label}
            </span>
            <h1 className="text-h1-m md:text-h1">{title}</h1>
            {intro ? <p className="text-lead text-text-2">{intro}</p> : null}
          </header>
          <SheetRule />
          <div className="lk-panel p-6 md:p-8">{children}</div>
        </div>
        <Sheet label={label} />
      </div>
    </section>
  );
}

/** The drawing sheet beside the form (from 1024 px): grid, corner ticks, the elevation standing on the sheet's foot. */
function Sheet({ label }: { label: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative hidden aspect-[4/5] overflow-hidden rounded-xl bg-surface-1 lg:block"
      style={{
        backgroundImage:
          "repeating-linear-gradient(to left, transparent 0 39px, rgb(169 180 195 / 0.05) 39px 40px), repeating-linear-gradient(to top, transparent 0 39px, rgb(169 180 195 / 0.05) 39px 40px)",
      }}
    >
      {(["start-6 top-6 border-s border-t", "end-6 top-6 border-e border-t", "start-6 bottom-6 border-s border-b", "end-6 bottom-6 border-e border-b"] as const).map((c) => (
        <span key={c} className={`absolute size-4 border-text-3/70 ${c}`} />
      ))}
      <div className="absolute inset-x-10 top-[18%] bottom-[14%]">
        <Elevation fit="meet" />
      </div>
      <span className="absolute start-10 bottom-8 font-mono text-annotation text-text-3" dir="ltr">
        {label} · 1:100
      </span>
    </div>
  );
}
