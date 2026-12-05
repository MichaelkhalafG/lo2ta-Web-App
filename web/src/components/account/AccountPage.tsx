import type { ReactNode } from "react";
import { SheetRule } from "../ContentPage";
import { AccountNav } from "./AccountParts";

/**
 * The frame of the signed-in pages (My account; redesign of 2026-12-05 in the public site's language): the
 * drawing-number label, the title at the text pages' size, the intro, the sheet's rule, the account navigation as the
 * site's tab strip, then the page on borderless panels.
 */
export function AccountPage({ label, title, intro, children }: { label: string; title: string; intro?: string; children: ReactNode }) {
  return (
    <section className="px-gutter-mobile pt-10 pb-section-m md:px-gutter md:pt-16 md:pb-section">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <header className="flex max-w-3xl flex-col gap-5">
          <span className="font-mono text-annotation text-text-3" dir="ltr">
            {label}
          </span>
          <h1 className="text-display-m md:text-[3.5rem] md:leading-[1.15]">{title}</h1>
          {intro ? <p className="text-lead text-text-2">{intro}</p> : null}
        </header>
        <SheetRule />
        <AccountNav />
        {children}
      </div>
    </section>
  );
}
