"use client";

import NextLink from "next/link";
import { useLocale } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";

/**
 * A real link to the same page in the other language (PLAN 5.1 item 6), not a menu or a cookie. The address is the
 * other language's own (Arabic without a prefix): next-intl's Link adds "/ar" when it switches language, which only
 * redirected (307) to the same address (phase 8.4 crawl). The URL alone decides the language (routing.ts).
 */
export function LanguageLink({ label, title, className = "" }: { label: string; title: string; className?: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const other = locale === "ar" ? "en" : "ar";

  return (
    <NextLink href={getPathname({ href: pathname, locale: other })} lang={other} hrefLang={other} title={title} className={className}>
      {label}
    </NextLink>
  );
}
