"use client";

import { useRouter } from "@/i18n/navigation";
import { filterQuery, LIST_KEYS, RANGE_KEYS, type Filters } from "@/lib/listing";
import { useHydrated } from "@/lib/useHydrated";

/**
 * The sort, beside the result count. A GET form carrying the other filters as hidden fields, so it works without
 * JavaScript (a button shows then); with it, a change applies at once and keeps every filter.
 */
export function SortForm({ path, action, filters, sorts, label, apply }: { path: string; action: string; filters: Filters; sorts: { value: string; label: string }[]; label: string; apply: string }) {
  const router = useRouter();
  const hydrated = useHydrated();

  return (
    <form method="get" action={action} className="flex items-center gap-2">
      {LIST_KEYS.map((key) => (filters[key]?.length ? <input key={key} type="hidden" name={key} value={filters[key]!.join(",")} /> : null))}
      {RANGE_KEYS.map((key) => (filters[key] ? <input key={key} type="hidden" name={key} value={filters[key]} /> : null))}
      {filters.verified ? <input type="hidden" name="verified" value="1" /> : null}
      {filters.view ? <input type="hidden" name="view" value={filters.view} /> : null}
      <label className="flex items-center gap-2 text-small text-text-3">
        {label}
        <select
          name="sort"
          defaultValue={filters.sort ?? "default"}
          onChange={(e) => {
            const q = filterQuery({ ...filters, page: undefined, sort: e.target.value === "default" ? undefined : e.target.value });
            router.push(q ? `${path}?${q}` : path, { scroll: false });
          }}
          className="lk-field min-h-control-md bg-surface-1 ps-3 pe-8 text-small font-medium text-text-1"
        >
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      {hydrated ? null : (
        <button type="submit" className="lk-btn lk-btn-line lk-btn-sm">
          {apply}
        </button>
      )}
    </form>
  );
}
