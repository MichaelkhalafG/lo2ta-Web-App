"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useFilterTransition } from "./FilterPending";
import { useRouter } from "@/i18n/navigation";
import { countUnitsAction } from "@/lib/actions/listing";
import { useHydrated } from "@/lib/useHydrated";
import { BEDROOMS, digitsOf, filterQuery, LIST_KEYS, parseFilters, RANGE_KEYS, type Filters, type ListKey, type RangeKey } from "@/lib/listing";

export type PlaceNode = { slug: string; name: string; count: number; areas: { slug: string; name: string; count: number; districts: { slug: string; name: string; count: number }[] }[] };
export type Option = { value: string; label: string; count?: number };
export type PanelWords = Record<
  | "filters"
  | "close"
  | "types"
  | "area"
  | "compound"
  | "developer"
  | "bedrooms"
  | "delivery"
  | "ownerRange"
  | "installmentRange"
  | "totalRange"
  | "min"
  | "max"
  | "noMatch"
  | "clearAll"
  | "verifiedOnly"
  | "showResults"
  | "updating"
  | "currency"
  | "search",
  string
>;

type State = { lists: Record<ListKey, string[]>; ranges: Record<RangeKey, string>; verified: boolean };

/** Wide screens: the panel is a sidebar and every change applies at once. Below this it is a sheet. */
const WIDE = "(min-width: 64rem)";
/** Typing an amount applies after this pause, so the page does not reload on every digit. */
const TYPE_PAUSE_MS = 800;

const grouped = (n: string) => (n === "" ? "" : Number(n).toLocaleString("en-US"));

function stateOf(filters: Filters): State {
  const lists = Object.fromEntries(LIST_KEYS.map((key) => [key, filters[key] ?? []])) as Record<ListKey, string[]>;
  const ranges = Object.fromEntries(RANGE_KEYS.map((key) => [key, filters[key] ? String(filters[key]) : ""])) as Record<RangeKey, string>;

  return { lists, ranges, verified: filters.verified === true };
}

function filtersOf(state: State): Filters {
  return parseFilters({ ...state.lists, ...state.ranges, verified: state.verified ? "1" : undefined });
}

/** Arabic search folds the letter forms people type interchangeably (alef forms, taa marbuta, alef maqsura). */
function fold(text: string): string {
  return text.toLocaleLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[ً-ْ]/g, "").trim();
}

/**
 * The opportunities filters (review round 2026-12-05, note 10). One GET form, so it works without JavaScript; with
 * it, the form is the page's state: on wide screens a sticky sidebar where every change applies at once (amounts
 * after a short pause), on phones a full-screen sheet with a live count and a sticky "show results". Lists: types,
 * places (governorate › area › district, searchable), compounds and developers (searchable), bedrooms, delivery;
 * ranges: the amount to the owner, the installment and the total price; and the verified switch. Every filter is
 * kept in the URL, comma-joined, so a filtered page can be shared and comes back as it was.
 */
export function FilterPanel({
  path,
  action,
  filters,
  total,
  locale,
  types,
  places,
  compounds,
  developers,
  delivery,
  words,
}: {
  /** For the router (no locale prefix). */
  path: string;
  /** For the form without JavaScript (with the locale prefix). */
  action: string;
  filters: Filters;
  total: number;
  locale: string;
  types: Option[];
  places: PlaceNode[];
  compounds: Option[];
  developers: Option[];
  delivery: Option[];
  words: PanelWords;
}) {
  const router = useRouter();
  const [pending, startTransition] = useFilterTransition();
  const applied = filterQuery({ ...filters, page: undefined, view: undefined, sort: undefined });
  const [state, setState] = useState(() => stateOf(filters));
  const [seen, setSeen] = useState(applied);
  const [count, setCount] = useState(total);
  const [seenTotal, setSeenTotal] = useState(total);
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  // The URL changed (a chip removed, the history): the form follows it.
  if (seen !== applied) {
    setSeen(applied);
    setState(stateOf(filters));
  }
  if (seenTotal !== total) {
    setSeenTotal(total);
    setCount(total);
  }
  const ids = useId();
  const toggleId = `${ids}-toggle`;
  const sheetId = `${ids}-sheet`;
  const headId = `${ids}-head`;
  const typing = useRef<number | undefined>(undefined);
  const counting = useRef<number | undefined>(undefined);
  const asked = useRef(0);
  const head = useRef<HTMLHeadingElement>(null);
  const toggle = useRef<HTMLInputElement>(null);

  const href = (next: State) => {
    const q = filterQuery({ ...filtersOf(next), sort: filters.sort, view: filters.view });
    return q ? `${path}?${q}` : path;
  };
  const apply = (next: State) => {
    window.clearTimeout(typing.current);
    startTransition(() => router.push(href(next), { scroll: false }));
  };
  const recount = (next: State) => {
    window.clearTimeout(counting.current);
    counting.current = window.setTimeout(() => {
      const mine = ++asked.current;
      countUnitsAction(filterQuery(filtersOf(next)), locale)
        .then((n) => mine === asked.current && setCount(n))
        .catch(() => undefined);
    }, 250);
  };
  const change = (next: State, typed = false) => {
    setState(next);
    if (!window.matchMedia(WIDE).matches) {
      recount(next);
    } else if (typed) {
      window.clearTimeout(typing.current);
      typing.current = window.setTimeout(() => apply(next), TYPE_PAUSE_MS);
    } else {
      apply(next);
    }
  };
  const flip = (key: ListKey, value: string) => {
    const has = state.lists[key].includes(value);
    change({ ...state, lists: { ...state.lists, [key]: has ? state.lists[key].filter((v) => v !== value) : [...state.lists[key], value] } });
  };

  useEffect(
    () => () => {
      window.clearTimeout(typing.current);
      window.clearTimeout(counting.current);
    },
    [],
  );
  // The phone sheet is modal: the page behind it is inert and does not scroll; focus moves in, and back on close.
  useEffect(() => {
    if (!open) return;
    const behind = Array.from(document.querySelectorAll<HTMLElement>("[data-site-chrome], [data-sheet-inert]"));
    behind.forEach((el) => (el.inert = true));
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    head.current?.focus();
    const button = toggle.current;
    const closeOnWide = window.matchMedia(WIDE);
    const onWide = () => closeOnWide.matches && setOpen(false);
    closeOnWide.addEventListener("change", onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      root.style.overflow = overflow;
      closeOnWide.removeEventListener("change", onWide);
      button?.focus();
    };
  }, [open]);

  const set = (filters: Filters) => LIST_KEYS.reduce((n, key) => n + (filters[key]?.length ?? 0), 0) + RANGE_KEYS.filter((key) => filters[key] !== undefined).length + (filters.verified ? 1 : 0);
  const chosen = set(filtersOf(state));
  const range = (label: string, low: RangeKey, high: RangeKey) => (
    <Section title={`${label} (${words.currency})`} count={(state.ranges[low] ? 1 : 0) + (state.ranges[high] ? 1 : 0)}>
      <div className="grid grid-cols-2 gap-2">
        {([low, high] as const).map((key, i) => (
          <label key={key} className="flex flex-col gap-1 text-small text-text-3">
            {i === 0 ? words.min : words.max}
            <input
              name={key}
              inputMode="numeric"
              autoComplete="off"
              dir="ltr"
              value={grouped(state.ranges[key])}
              onChange={(e) => change({ ...state, ranges: { ...state.ranges, [key]: digitsOf(e.target.value).replace(/\D/g, "").slice(0, 11) } }, true)}
              onBlur={() => hydrated && window.matchMedia(WIDE).matches && href(state) !== href(stateOf(filters)) && apply(state)}
              className="lk-field min-h-control-md w-full px-3 font-mono text-[0.875rem] text-text-1 tabular"
            />
          </label>
        ))}
      </div>
    </Section>
  );

  return (
    <div className="flex flex-col">
      {/* Phones: the toggle opens the sheet (a CSS toggle, so it opens without JavaScript too). Gone on wide screens,
          where the panel is always open, so it is never an invisible focus stop. */}
      <input
        ref={toggle}
        type="checkbox"
        id={toggleId}
        className="peer sr-only lg:hidden"
        checked={open}
        onChange={(e) => setOpen(e.target.checked)}
        aria-controls={sheetId}
        aria-label={words.filters}
      />
      <label
        htmlFor={toggleId}
        className="lk-btn lk-btn-line flex w-full cursor-pointer items-center justify-between gap-3 px-4 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-text-1 lg:hidden"
      >
        <span className="flex items-center gap-2">
          <FilterGlyph />
          {words.filters}
        </span>
        {set(filters) > 0 ? (
          <span className="grid min-w-6 place-items-center rounded-full bg-gold px-1.5 font-mono text-annotation text-on-gold" dir="ltr">
            {set(filters)}
          </span>
        ) : null}
      </label>

      <form
        id={sheetId}
        method="get"
        action={action}
        role={open ? "dialog" : undefined}
        aria-modal={open ? true : undefined}
        aria-labelledby={headId}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) {
            e.preventDefault();
            setOpen(false);
          }
        }}
        onSubmit={(e) => {
          if (!hydrated) return;
          e.preventDefault();
          apply(state);
          setOpen(false);
        }}
        className="flex-col bg-bg-0 max-lg:fixed max-lg:inset-0 max-lg:z-50 max-lg:hidden max-lg:peer-checked:flex lg:sticky lg:top-4 lg:flex lg:max-h-[calc(100dvh-2rem)] lg:rounded-lg lg:bg-surface-1"
      >
        {filters.sort ? <input type="hidden" name="sort" value={filters.sort} /> : null}
        {filters.view ? <input type="hidden" name="view" value={filters.view} /> : null}

        <div className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-5 lg:min-h-14 lg:px-4">
          <h2 id={headId} ref={head} tabIndex={-1} className="flex items-center gap-2.5 text-h3 font-medium outline-none">
            <FilterGlyph />
            {words.filters}
            {pending ? (
              <span role="status" className="text-annotation font-normal text-text-3">
                {words.updating}
              </span>
            ) : null}
          </h2>
          <span className="flex items-center gap-1">
            {chosen > 0 ? (
              <button type="button" onClick={() => change(stateOf({}))} className="inline-flex min-h-control-md items-center px-2 text-small text-text-2 underline decoration-line-measure underline-offset-4 hover:text-text-1">
                {words.clearAll}
              </button>
            ) : null}
            <label htmlFor={toggleId} className="grid size-11 cursor-pointer place-items-center rounded-sm text-text-2 hover:bg-surface-2 hover:text-text-1 lg:hidden">
              <span className="sr-only">{words.close}</span>
              <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3.5 fill-none stroke-current" strokeWidth="1.5">
                <path d="M1 1l12 12M13 1L1 13" />
              </svg>
            </label>
          </span>
        </div>

        <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-4 lg:px-4 ${pending ? "opacity-82" : ""}`}>
          <Section title={words.types} count={state.lists.type.length}>
            <div className="grid grid-cols-2 gap-1.5">
              {types.map((o) => (
                <Pill key={o.value} name="type" option={o} checked={state.lists.type.includes(o.value)} onChange={() => flip("type", o.value)} />
              ))}
            </div>
          </Section>

          <Section title={words.area} count={state.lists.area.length}>
            <PlaceList places={places} chosen={state.lists.area} onFlip={(slug) => flip("area", slug)} words={words} />
          </Section>

          {range(words.ownerRange, "owner_min", "owner_max")}
          {range(words.installmentRange, "installment_min", "installment_max")}

          <Section title={words.bedrooms} count={state.lists.bedrooms.length}>
            <div className="grid grid-cols-5 gap-1.5">
              {BEDROOMS.map((b, i) => (
                <Pill key={b} name="bedrooms" option={{ value: b, label: i === BEDROOMS.length - 1 ? `${b}+` : b }} checked={state.lists.bedrooms.includes(b)} onChange={() => flip("bedrooms", b)} center />
              ))}
            </div>
          </Section>

          {range(words.totalRange, "total_min", "total_max")}

          {delivery.length > 0 ? (
            <Section title={words.delivery} count={state.lists.delivery.length} closed>
              <div className="flex flex-col">
                {delivery.map((o) => (
                  <Check key={o.value} name="delivery" option={o} checked={state.lists.delivery.includes(o.value)} onChange={() => flip("delivery", o.value)} />
                ))}
              </div>
            </Section>
          ) : null}

          {compounds.length > 0 ? (
            <Section title={words.compound} count={state.lists.compound.length} closed>
              <SearchList name="compound" label={words.compound} options={compounds} chosen={state.lists.compound} onFlip={(v) => flip("compound", v)} words={words} />
            </Section>
          ) : null}

          {developers.length > 0 ? (
            <Section title={words.developer} count={state.lists.developer.length} closed>
              <SearchList name="developer" label={words.developer} options={developers} chosen={state.lists.developer} onFlip={(v) => flip("developer", v)} words={words} />
            </Section>
          ) : null}

          {/* "Verified only" is a cyan switch: verified is never gold. */}
          <label className="mt-1 flex min-h-control-lg cursor-pointer items-center justify-between gap-3 border-t border-line pt-1 text-body font-medium text-verified">
            {words.verifiedOnly}
            <input type="checkbox" name="verified" value="1" checked={state.verified} onChange={(e) => change({ ...state, verified: e.target.checked })} className="peer sr-only" />
            <span
              aria-hidden="true"
              className="relative h-6 w-11 shrink-0 rounded-full border border-verified-line bg-bg-1 peer-checked:bg-verified-fill peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-text-1 after:absolute after:inset-y-[3px] after:start-[3px] after:w-4 after:rounded-full after:bg-text-3 peer-checked:after:start-auto peer-checked:after:end-[3px] peer-checked:after:bg-verified"
            />
          </label>
        </div>

        {/* Phones (and wide screens without JavaScript): one sticky action with the live count. */}
        <div className={`shrink-0 border-t border-line bg-bg-0 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:rounded-b-lg lg:bg-surface-1 lg:px-4 ${hydrated ? "lg:hidden" : ""}`}>
          <button type="submit" className="lk-btn lk-btn-gold w-full">
            {words.showResults}
            <span className="font-mono text-annotation tabular" dir="ltr">
              · {count}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

function FilterGlyph() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" className="shrink-0 fill-none stroke-current" strokeWidth="1.4">
      <path d="M1.5 4h13M1.5 8h13M1.5 12h13" />
      <circle cx="5" cy="4" r="1.6" className="fill-bg-0" />
      <circle cx="11" cy="8" r="1.6" className="fill-bg-0" />
      <circle cx="7" cy="12" r="1.6" className="fill-bg-0" />
    </svg>
  );
}

/** A group of the panel: a collapsible section with its count of set values; the later groups start closed. */
function Section({ title, count, closed = false, children }: { title: string; count: number; closed?: boolean; children: ReactNode }) {
  return (
    <details open={!closed || count > 0} className="group/section border-b border-line last:border-b-0">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 text-[0.9375rem] font-medium text-text-1 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          {title}
          {count > 0 ? (
            <span className="grid min-w-5 place-items-center rounded-full bg-surface-3 px-1.5 font-mono text-annotation text-text-1" dir="ltr">
              {count}
            </span>
          ) : null}
        </span>
        <svg aria-hidden="true" viewBox="0 0 10 6" className="h-1.5 w-2.5 fill-none stroke-text-3 transition-transform group-open/section:rotate-180" strokeWidth="1.5">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </summary>
      <fieldset className="pb-4">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}

/** A toggle drawn as a pill (types, bedrooms): a real checkbox, its focus ring on the pill. */
function Pill({ name, option, checked, onChange, center = false }: { name: string; option: Option; checked: boolean; onChange: () => void; center?: boolean }) {
  return (
    <label
      className={`flex min-h-control-md cursor-pointer items-center gap-2 rounded-sm border px-3 text-small transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-text-1 ${center ? "justify-center" : "justify-between"} ${checked ? "border-text-1 bg-surface-3 font-medium text-text-1" : "border-line-strong text-text-2 hover:border-text-3 hover:text-text-1"}`}
    >
      <input type="checkbox" name={name} value={option.value} checked={checked} onChange={onChange} className="sr-only" />
      <span dir={center ? "ltr" : undefined}>{option.label}</span>
      {option.count !== undefined ? (
        <span className="font-mono text-annotation text-text-3" dir="ltr">
          {option.count}
        </span>
      ) : null}
    </label>
  );
}

/** One row of a checklist: the box, the name, the count of units. */
function Check({ name, option, checked, onChange, depth = 0, hint }: { name: string; option: Option; checked: boolean; onChange: () => void; depth?: 0 | 1 | 2; hint?: string }) {
  const indent = ["ps-1", "ps-6", "ps-11"][depth];

  return (
    <label className={`flex min-h-10 cursor-pointer items-center gap-3 rounded-sm pe-2 text-[0.875rem] hover:bg-surface-2 ${indent} ${checked ? "text-text-1" : "text-text-2"}`}>
      <input type="checkbox" name={name} value={option.value} checked={checked} onChange={onChange} className="size-4 shrink-0 accent-[var(--color-gold)]" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={`truncate ${depth === 0 && name === "area" ? "font-medium text-text-1" : ""}`}>{option.label}</span>
        {hint ? <span className="truncate text-annotation text-text-3">{hint}</span> : null}
      </span>
      {option.count !== undefined ? (
        <span className="font-mono text-annotation text-text-3" dir="ltr">
          {option.count}
        </span>
      ) : null}
    </label>
  );
}

function SearchBox({ label, value, onChange, words }: { label: string; value: string; onChange: (v: string) => void; words: PanelWords }) {
  return (
    <label className="relative mb-2 block">
      <span className="sr-only">{words.search.replace("{name}", label)}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={words.search.replace("{name}", label)}
        autoComplete="off"
        className="lk-field min-h-control-md w-full ps-9 pe-3 text-[0.875rem]"
      />
      <svg aria-hidden="true" viewBox="0 0 16 16" className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 fill-none stroke-text-3" strokeWidth="1.4">
        <circle cx="7" cy="7" r="4.8" />
        <path d="M10.5 10.5l4 4" />
      </svg>
    </label>
  );
}

/** Places as a tree (governorate › area › district) with unit counts; a search shows matches with where they sit. */
function PlaceList({ places, chosen, onFlip, words }: { places: PlaceNode[]; chosen: string[]; onFlip: (slug: string) => void; words: PanelWords }) {
  const [q, setQ] = useState("");
  const rows = places.flatMap((gov) => [
    { slug: gov.slug, name: gov.name, count: gov.count, depth: 0 as const, hint: undefined as string | undefined },
    ...gov.areas.flatMap((area) => [
      { slug: area.slug, name: area.name, count: area.count, depth: 1 as const, hint: gov.name },
      ...area.districts.map((d) => ({ slug: d.slug, name: d.name, count: d.count, depth: 2 as const, hint: `${area.name}، ${gov.name}` })),
    ]),
  ]);
  const needle = fold(q);
  const shown = needle ? rows.filter((r) => fold(r.name).includes(needle)) : rows;

  return (
    <div>
      {rows.length > 8 ? <SearchBox label={words.area} value={q} onChange={setQ} words={words} /> : null}
      <div className="flex max-h-72 flex-col overflow-y-auto overscroll-contain">
        {shown.map((r) => (
          <Check key={r.slug} name="area" option={{ value: r.slug, label: r.name, count: r.count }} checked={chosen.includes(r.slug)} onChange={() => onFlip(r.slug)} depth={needle ? 0 : r.depth} hint={needle ? r.hint : undefined} />
        ))}
        {shown.length === 0 ? <p className="py-2 text-small text-text-3">{words.noMatch}</p> : null}
      </div>
    </div>
  );
}

/** A searchable checklist (compounds, developers), the chosen ones first. */
function SearchList({ name, label, options, chosen, onFlip, words }: { name: string; label: string; options: Option[]; chosen: string[]; onFlip: (v: string) => void; words: PanelWords }) {
  const [q, setQ] = useState("");
  const needle = fold(q);
  const shown = (needle ? options.filter((o) => fold(o.label).includes(needle)) : options).toSorted((a, b) => Number(chosen.includes(b.value)) - Number(chosen.includes(a.value)));

  return (
    <div>
      {options.length > 6 ? <SearchBox label={label} value={q} onChange={setQ} words={words} /> : null}
      <div className="flex max-h-64 flex-col overflow-y-auto overscroll-contain">
        {shown.map((o) => (
          <Check key={o.value} name={name} option={o} checked={chosen.includes(o.value)} onChange={() => onFlip(o.value)} />
        ))}
        {shown.length === 0 ? <p className="py-2 text-small text-text-3">{words.noMatch}</p> : null}
      </div>
    </div>
  );
}
