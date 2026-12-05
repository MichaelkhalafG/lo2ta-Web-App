"use client";

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { Link, usePathname } from "@/i18n/navigation";

export type MenuItem = { href: string; code: string; label: string; hint: string | null };

/** Hover waits this long before opening, so a pointer passing over the header opens nothing. */
const HOVER_OPEN_MS = 140;
/** Sent when a menu opens, so the other one closes. */
const OPEN_EVENT = "lk-nav-menu-open";

/**
 * A header dropdown (board 04; made reliable in the review round of 2026-12-05, note 13): opens on click, and on hover
 * after a short delay; a transparent bridge spans the gap under the button, so the pointer can always reach the panel;
 * it closes only on a click outside, Escape, keyboard focus leaving it, or the other menu opening; never because the
 * pointer wandered. Arrow keys move between items. A disclosure button with a list of links, not an ARIA menu,
 * because every item is a plain navigation link.
 */
export function NavMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const pathname = usePathname();
  // The panel remembers the page it was opened on, so a navigation closes it without an effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const setOpen = useCallback(
    (next: boolean | ((current: boolean) => boolean)) =>
      setOpenOn((current) => {
        const value = typeof next === "function" ? next(current === pathname) : next;
        return value ? pathname : null;
      }),
    [pathname],
  );
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const links = useRef<(HTMLAnchorElement | null)[]>([]);
  const active = items.some((item) => pathname === item.href);
  const hover = useRef<number | undefined>(undefined);
  // When hover opened the panel: a click right after it (the pointer arrived, then clicked) keeps it open.
  const hoverOpenedAt = useRef(0);

  // While open: a click anywhere outside closes it, and another menu opening closes it.
  useEffect(() => {
    if (!open) return;
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node | null)) setOpen(false);
    };
    const other = (event: Event) => {
      if ((event as CustomEvent<string>).detail !== id) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener(OPEN_EVENT, other);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener(OPEN_EVENT, other);
    };
  }, [open, id, setOpen]);
  useEffect(() => () => window.clearTimeout(hover.current), []);

  const focusItem = useCallback((index: number) => {
    const count = links.current.length;
    links.current[((index % count) + count) % count]?.focus();
  }, []);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = links.current.findIndex((link) => link === document.activeElement);
    if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      button.current?.focus();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      requestAnimationFrame(() => focusItem(current + 1));
    } else if (event.key === "ArrowUp" && open) {
      event.preventDefault();
      focusItem(current - 1);
    } else if (event.key === "Home" && open) {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === "End" && open) {
      event.preventDefault();
      focusItem(items.length - 1);
    }
  };

  return (
    <div
      ref={root}
      className="relative flex"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(hover.current);
        hover.current = window.setTimeout(() => {
          hoverOpenedAt.current = Date.now();
          setOpen(true);
        }, HOVER_OPEN_MS);
      }}
      onPointerLeave={() => window.clearTimeout(hover.current)}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!root.current?.contains(e.relatedTarget as Node | null)) {
          setOpen(false);
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          window.clearTimeout(hover.current);
          if (open && Date.now() - hoverOpenedAt.current < 900) return;
          setOpen((v) => !v);
        }}
        className={`inline-flex h-control-sm items-center gap-2 rounded-sm px-3.5 hover:text-text-1 ${active ? "bg-surface-2 font-medium text-text-1" : open ? "text-text-1" : ""}`}
      >
        {label}
        {/* A drawn chevron, not a 10 px glyph: an icon, sized like the text it follows (audit D10). */}
        <svg aria-hidden="true" viewBox="0 0 10 6" className={`h-1.5 w-2.5 fill-none stroke-current transition-transform duration-[var(--duration-ui)] ${open ? "rotate-180" : ""}`} strokeWidth="1.3">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      {/* pt-2 is the hover bridge: the panel's own transparent edge spans the gap under the button. */}
      <div id={id} hidden={!open} className="absolute start-0 top-full z-40 w-[22rem] pt-2">
        <ul className="rounded-lg bg-surface-2 p-2 shadow-ambient">
          {items.map((item, index) => (
            <li key={item.href}>
              <Link
                ref={(el) => {
                  links.current[index] = el;
                }}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className="grid grid-cols-[2.5rem_1fr] gap-x-2 rounded-sm px-4 py-3 hover:bg-surface-3 focus-visible:bg-surface-3"
              >
                <span className="font-mono text-annotation text-text-3">{item.code}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-text-1">{item.label}</span>
                  {item.hint ? <span className="text-small text-text-3">{item.hint}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
