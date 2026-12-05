"use client";

import { useEffect, useRef } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { LanguageLink } from "../LanguageLink";
import { AccountLink } from "./AccountLink";
import { Wordmark } from "../Wordmark";

export type MobileGroup = { title: string | null; items: { href: string; label: string }[] };

/**
 * The phone menu (REV 5 board "Menu open"): a full-screen native <dialog> (focus trapping and Esc for free). The
 * links stand large on hairlines; a group (Tools, About) is a row that opens in place (<details>, no script); at the
 * foot the outlined "Sell your unit" across the width and two tiles, the language and sign-in ("My account" once
 * signed in). The privacy and terms links are in the footer of every page.
 */
export function MobileMenu({
  groups,
  sell,
  labels,
}: {
  groups: MobileGroup[];
  sell: { href: string; label: string };
  labels: { open: string; close: string; login: string; account: string; language: string; languageTitle: string };
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  const row = "flex min-h-[3.75rem] items-center justify-between border-b border-line text-[1.25rem] font-medium";

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex h-control-md items-center gap-2.5 text-[0.875rem] text-text-1"
        aria-haspopup="dialog"
      >
        {labels.open}
        <span aria-hidden="true" className="flex w-4 flex-col gap-1">
          <span className="h-px bg-text-1" />
          <span className="h-px bg-text-1" />
          <span className="h-px bg-text-1" />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label={labels.open}
        className="m-0 h-dvh max-h-none w-screen max-w-none overscroll-contain bg-bg-0 p-0 text-text-1 backdrop:bg-bg-0"
      >
        <div className="flex min-h-full flex-col px-gutter-mobile pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <div className="flex h-[4.5rem] shrink-0 items-center justify-between">
            <Wordmark className="h-[3.25rem]" />
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex h-control-md items-center gap-2.5 text-[0.875rem] text-text-1"
              aria-label={labels.close}
            >
              {labels.open}
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16">
                <path d="M2 2l12 12M14 2 2 14" fill="none" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </button>
          </div>
          <nav className="flex flex-col border-t border-line">
            {groups.map((group, index) =>
              group.title ? (
                <details key={group.title} className="group border-b border-line">
                  <summary className="flex min-h-[3.75rem] cursor-pointer list-none items-center justify-between text-[1.25rem] font-medium [&::-webkit-details-marker]:hidden">
                    {group.title}
                    <svg aria-hidden="true" viewBox="0 0 10 6" className="h-1.5 w-2.5 fill-none stroke-text-2 transition-transform duration-[var(--duration-ui)] group-open:rotate-180" strokeWidth="1.3">
                      <path d="M1 1l4 4 4-4" />
                    </svg>
                  </summary>
                  <ul className="flex flex-col pb-3">
                    {group.items.map((item) => (
                      <li key={item.href}>
                        <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className="flex min-h-control-md items-center ps-4 text-body text-text-2 aria-[current=page]:text-text-1">
                          {item.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ) : (
                <ul key={index}>
                  {group.items.map((item) => (
                    <li key={item.href}>
                      <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={row}>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ),
            )}
          </nav>
          <div className="mt-auto flex flex-col gap-3 pt-10">
            <Link href={sell.href} className="lk-btn lk-btn-line w-full">
              {sell.label}
            </Link>
            <div className="grid grid-cols-2 gap-3">
              <LanguageLink label={labels.language} title={labels.languageTitle} className="inline-flex min-h-control-lg items-center justify-center rounded-sm bg-surface-1 text-[0.875rem] text-text-2" />
              <AccountLink labels={{ login: labels.login, account: labels.account }} className="inline-flex min-h-control-lg items-center justify-center rounded-sm bg-surface-1 text-[0.875rem] font-medium text-text-1" />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
