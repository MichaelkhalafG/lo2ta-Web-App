"use client";

import { useTranslations } from "next-intl";

/**
 * While the listing loads (REV 5 board "Opportunities loading"): a still skeleton of the page, the filter bar and
 * two cards (photo, two lines, the price panel), in surface-1 on the page. Nothing moves, so it is the same under
 * reduced motion; screen readers hear one "loading" line. Only here, on the one slow dynamic list: a loading boundary
 * makes a page stream at once, so a page below it could no longer answer 404 or redirect with a real status.
 */
export default function Loading() {
  const t = useTranslations("states");

  return (
    <div role="status" aria-live="polite" className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-14">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden="true" className="mx-auto flex max-w-7xl flex-col gap-14">
        <div className="h-16 rounded-lg bg-surface-1 md:h-[7.5rem] 2xl:h-16" />
        <div className="grid gap-x-14 gap-y-16 md:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className={`flex flex-col ${i === 1 ? "max-md:hidden" : ""}`}>
              <div className="aspect-[4/3] rounded-md bg-surface-1" />
              <div className="mt-5 h-2.5 w-2/5 self-start rounded-xs bg-surface-1" />
              <div className="mt-3.5 h-3.5 w-4/5 self-start rounded-xs bg-surface-1" />
              <div className="mt-6 h-36 rounded-lg bg-surface-1" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
