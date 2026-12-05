"use client";

import { useTranslations } from "next-intl";

/**
 * While the listing loads (REV 5 board "Opportunities loading"): a still skeleton of the page, the filter sidebar
 * and up to three cards (photo, two lines, the price panel), in surface-1 on the page. Nothing moves, so it is the same under
 * reduced motion; screen readers hear one "loading" line. Only here, on the one slow dynamic list: a loading boundary
 * makes a page stream at once, so a page below it could no longer answer 404 or redirect with a real status.
 */
export default function Loading() {
  const t = useTranslations("states");

  return (
    <div role="status" aria-live="polite" className="px-gutter-mobile pt-6 pb-section-m lg:px-gutter">
      <span className="sr-only">{t("loading")}</span>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className="mt-8 h-10 w-64 rounded-sm bg-surface-1" />
        <div className="grid gap-5 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-8">
          <div className="h-12 rounded-lg bg-surface-1 lg:h-[36rem]" />
          <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className={`flex flex-col rounded-lg bg-surface-1 p-2 ${i > 0 ? "max-sm:hidden" : ""} ${i > 1 ? "max-xl:hidden" : ""}`}>
                <div className="aspect-[4/3] rounded-sm bg-surface-2" />
                <div className="mx-2 mt-4 h-2.5 w-2/5 rounded-xs bg-surface-2" />
                <div className="mx-2 mt-3 h-3.5 w-4/5 rounded-xs bg-surface-2" />
                <div className="mx-2 mt-6 mb-2 h-24 rounded-sm bg-surface-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
