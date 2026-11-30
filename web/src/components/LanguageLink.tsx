"use client";

import { useLocale } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";

/**
 * A real link to the same page in the other language (PLAN 5.1 item 6), not a menu or a cookie. The address is the
 * other language's own (Arabic without a prefix): next-intl's Link adds "/ar" when it switches language, which only
 * redirected (307) to the same address (phase 8.4 crawl). The URL alone decides the language (routing.ts).
 *
 * A plain <a>, not next/link: the other language has its own root layout (<html lang dir>), so following the link is
 * always a full page load, and a prefetch of it is never used. Worse, from an English page the prefetch of the Arabic
 * address (served through the language rewrite) never settled and repeated without end: about 4,700 requests and
 * 22 MB in 30 seconds on /en/faq (2026-11-30). A plain link prefetches nothing.
 */
export function LanguageLink({ label, title, className = "" }: { label: string; title: string; className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <a href={getPathname({ href: pathname, locale: other })} lang={other} hrefLang={other} title={title} className={className}>
      {label}
    </a>
  );
}
