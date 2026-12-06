"use client";

import type { ComponentProps } from "react";
import { Link, useRouter } from "@/i18n/navigation";

/*
 * A link that prefetches on intent, not on sight (speed pass of 2026-12-06, A2). The site's default links prefetch
 * every page that scrolls into view; a list of 24 unit cards then asked the server for 24 unit pages before the
 * visitor chose one, and those requests queued ahead of what the visitor actually clicked. This link prefetches when
 * the pointer rests on it, when it gets keyboard focus, or when a finger touches it: early enough that the page is
 * usually ready by the click, and only for the page the visitor is about to open.
 */
export function IntentLink({ href, onMouseEnter, onFocus, onTouchStart, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  const warm = () => router.prefetch(href);

  return (
    <Link
      {...rest}
      href={href}
      prefetch={false}
      onMouseEnter={(e) => {
        warm();
        onMouseEnter?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
    />
  );
}
