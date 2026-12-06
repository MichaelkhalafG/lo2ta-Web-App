"use client";

import type { ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { LinkPending } from "../LinkPending";

/**
 * A header link (REV 5 boards): a 40px pill with 10px corners; the current page is filled with surface-2 and set in
 * weight 500, never underlined.
 */
export function NavLink({ href, children }: { href: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex h-control-sm items-center rounded-sm px-3.5 hover:text-text-1 ${active ? "bg-surface-2 font-medium text-text-1" : ""}`}
    >
      {children}
      <LinkPending />
    </Link>
  );
}
