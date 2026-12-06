"use client";

import { createContext, useContext, useTransition, type ReactNode, type TransitionStartFunction } from "react";

/*
 * One filter transition for the whole Opportunities page (speed pass of 2026-12-06): the panel starts it, and the
 * results show it at once (dimmed, a thin bar along their top edge, aria-busy) until the new list arrives, so a click
 * on a filter answers immediately even while the server is still counting.
 */
const Pending = createContext<[boolean, TransitionStartFunction] | null>(null);

export function FilterPendingProvider({ children }: { children: ReactNode }) {
  const transition = useTransition();

  return <Pending value={transition}>{children}</Pending>;
}

/** The shared transition, or a transition of its own outside the provider. */
export function useFilterTransition(): [boolean, TransitionStartFunction] {
  const own = useTransition();

  return useContext(Pending) ?? own;
}

export function PendingResults({ className, children }: { className: string; children: ReactNode }) {
  const pending = useContext(Pending)?.[0] ?? false;

  return (
    <div data-sheet-inert aria-busy={pending || undefined} className={`relative ${className}`}>
      {pending ? <span aria-hidden="true" className="lk-busy-bar" /> : null}
      <div className={`flex min-w-0 flex-col gap-4 transition-opacity duration-200 ${pending ? "opacity-70" : ""}`}>{children}</div>
    </div>
  );
}
