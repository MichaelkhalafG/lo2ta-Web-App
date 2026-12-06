"use client";

import { useLinkStatus } from "next/link";

/*
 * Instant feedback on a link (speed pass of 2026-12-06): placed inside a link, a small gold mark appears while the
 * page it opens is on its way, so a click always answers at once. It shows only after a short pause (a fast page
 * never flashes it) and is still under reduced motion. Decorative: the new page itself is what screen readers hear.
 */
export function LinkPending() {
  const { pending } = useLinkStatus();

  return <span aria-hidden="true" className={`lk-link-pending${pending ? " is-pending" : ""}`} />;
}
