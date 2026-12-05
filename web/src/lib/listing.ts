/*
 * Public listing data (PLAN 2.5): the unit card, the unit page, the compound pages and the opportunities filters.
 * Types and pure helpers only, safe in client components; the reads live in listingServer.ts.
 */

export type Choice = { code: string; label: string };

export type UnitCard = {
  code: string;
  slug: string | null;
  title: string;
  main_type: Choice | null;
  sub_type: Choice | null;
  size_m2: string | null;
  bedrooms: number | null;
  facade: string[] | null;
  place: string[];
  delivery: { status: string | null; month: number | null; year: number | null };
  total_price: number | null;
  market_price_estimate: number | null;
  paid_amount: number | null;
  remaining_amount: number | null;
  paid_percent: number | null;
  owner_from: number | null;
  accepts_less: boolean;
  installments: { count: number | null; amount: number | null; frequency: Choice | null };
  is_verified: boolean;
  deal_tag: boolean;
  is_reserved: boolean;
  cover: { src: string; width: number; height: number; is_project_image: boolean } | null;
};

export type ListMeta = { page: number; last_page: number; per_page: number; total: number };

export type UnitDetail = {
  code: string;
  slug: string | null;
  title: string;
  state: string;
  is_verified: boolean;
  deal_tag: boolean;
  published_at: string | null;
  main_type: Choice | null;
  sub_type: Choice | null;
  developer: { slug: string; name: string } | null;
  compound: { slug: string; name: string } | null;
  location: { governorate: { slug: string; name: string } | null; area: { slug: string; name: string } | null; district: { slug: string; name: string } | null } | null;
  contract_year: number | null;
  contract_month: number | null;
  size_m2: string | null;
  garden_m2: string | null;
  roof_m2: string | null;
  floor: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  finishing: Choice | null;
  delivery_status: Choice | null;
  delivery_year: number | null;
  delivery_month: number | null;
  facade: string[] | null;
  description: string | null;
  features: { code: string; group: string; name: string }[];
  /** `card`: the narrower public copy (at most 800 px wide, phase 8.5) for thumbnails and phones; null until made. */
  photos: { kind: "photo" | "floor_plan"; src: string; width: number; height: number; card?: { src: string; width: number; height: number } | null; is_project_image: boolean }[];
  money: {
    total_price: number | null;
    paid_amount: number | null;
    remaining_amount: number | null;
    market_price_estimate: number | null;
    installment_amount: number | null;
    installment_frequency: Choice | null;
    installments_per_year: number | null;
    next_due_date: string | null;
    years_left: number | null;
    annual_extra_amount: number | null;
    delivery_payment: number | null;
    accepts_less: boolean;
    lowest_accepted_amount: number | null;
    has_overdue: boolean;
    overdue_count: number | null;
    overdue_amount: number | null;
    overdue_settlement: Choice | null;
    to_developer_for_arrears: number | null;
    maintenance_due: number | null;
    owner_from: number | null;
    paid_percent: number | null;
    installments_left: number | null;
    buyer_fee: { bp: number; amount: number; vat_bp: number; vat: number };
  };
  schedule: { n: number; date: string; amount: number }[];
};

export type CompoundIndexItem = {
  slug: string;
  name: string;
  developer: { slug: string; name: string } | null;
  place: string[];
  units: number;
};

export type CompoundPage = CompoundIndexItem & { intro: string | null; intro_is_placeholder: boolean; units: UnitCard[] };

/** What the listed units cover (core unit-facets): counts only, from listed units; places roll up to every level. */
export type Named = { slug: string; name: string; count: number };
export type Facets = {
  total: number;
  verified: number;
  deal: number;
  types: Record<string, number>;
  places: Record<string, number>;
  place_count: number;
  compounds: Named[];
  developers: Named[];
  bedrooms: Record<string, number>;
  delivery_years: Record<string, number>;
  delivery_statuses: Record<string, number>;
};

/** The list filters (review round 2026-12-05, note 10): several values each, comma-separated in the URL. */
export const LIST_KEYS = ["type", "area", "compound", "developer", "bedrooms", "delivery"] as const;
export type ListKey = (typeof LIST_KEYS)[number];
/** The range filters: a lower and an upper bound for the amount to the owner, the installment and the total price. */
export const RANGE_KEYS = ["owner_min", "owner_max", "installment_min", "installment_max", "total_min", "total_max"] as const;
export type RangeKey = (typeof RANGE_KEYS)[number];
const RANGE_TOP: Record<RangeKey, number> = {
  owner_min: 1_000_000_000,
  owner_max: 1_000_000_000,
  installment_min: 100_000_000,
  installment_max: 100_000_000,
  total_min: 10_000_000_000,
  total_max: 10_000_000_000,
};
/** At most this many values in one list (core refuses more). */
export const LIST_MAX = 40;
/** The bedrooms choices; the last means "that many or more" (core BEDROOMS_TOP). */
export const BEDROOMS = ["1", "2", "3", "4", "5"] as const;
export const DELIVERY_STATES = ["ready", "under_construction"] as const;

/** The opportunities filters, as the URL carries them (PLAN 2.5; Michael 2026-11-22; lists and ranges 2026-12-05). */
export type Filters = Partial<Record<ListKey, string[]>> &
  Partial<Record<RangeKey, number>> & {
    verified?: boolean;
    /** Only units with the لقطة tag (home "لقطات الأسبوع"); not offered as a filter on the page. */
    deal?: boolean;
    sort?: string;
    view?: "grid" | "list";
    page?: number;
  };

export const SORTS = ["default", "owner_low", "installment_low", "newest"] as const;
export const TYPES = ["residential", "commercial", "administrative", "land"] as const;

const SLUG = /^[a-z0-9-]{1,96}$/;
const VALID: Record<ListKey, (v: string) => boolean> = {
  type: (v) => (TYPES as readonly string[]).includes(v),
  area: (v) => SLUG.test(v),
  compound: (v) => SLUG.test(v),
  developer: (v) => SLUG.test(v),
  bedrooms: (v) => (BEDROOMS as readonly string[]).includes(v),
  delivery: (v) => (DELIVERY_STATES as readonly string[]).includes(v) || /^20\d\d$/.test(v),
};

/** Digits as typed: Arabic-Indic digits read as Western, thousands separators and spaces dropped. */
export function digitsOf(value: string): string {
  return value.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[\s,\u066c.]/g, "");
}

/** Only known values pass, so core never sees a bad query and a crafted URL changes nothing. */
export function parseFilters(params: Record<string, string | string[] | undefined>): Filters {
  const one = (key: string): string | undefined => {
    const value = params[key];
    return typeof value === "string" ? value : undefined;
  };
  const whole = (key: string, max: number): number | undefined => {
    const raw = one(key);
    const value = raw === undefined ? undefined : digitsOf(raw);
    return value !== undefined && /^\d{1,11}$/.test(value) && Number(value) >= 1 && Number(value) <= max ? Number(value) : undefined;
  };
  const filters: Filters = {};
  for (const key of LIST_KEYS) {
    const raw = params[key];
    const values = (Array.isArray(raw) ? raw : raw === undefined ? [] : [raw]).flatMap((v) => v.split(",")).map((v) => v.trim());
    const kept = [...new Set(values.filter((v) => v !== "" && VALID[key](v)))].sort().slice(0, LIST_MAX);
    if (kept.length > 0) filters[key] = kept;
  }
  for (const key of RANGE_KEYS) {
    const value = whole(key, RANGE_TOP[key]);
    if (value) filters[key] = value;
  }
  if (one("verified") === "1") filters.verified = true;
  const sort = one("sort");
  if (sort && (SORTS as readonly string[]).includes(sort) && sort !== "default") filters.sort = sort;
  if (one("view") === "list") filters.view = "list";
  const page = whole("page", 1000);
  if (page && page > 1) filters.page = page;

  return filters;
}

/** The query string of a filter set (only what is set; lists comma-joined), for links and the core call. */
export function filterQuery(filters: Filters, overrides: Partial<Filters> = {}): string {
  const merged: Filters = { ...filters, ...overrides };
  const parts: string[] = [];
  for (const [key, value] of Object.entries(merged)) {
    if (value === undefined || value === false || value === "" || (key === "page" && value === 1) || (key === "view" && value === "grid")) continue;
    if (Array.isArray(value)) {
      if (value.length > 0) parts.push(`${key}=${value.map((v) => encodeURIComponent(String(v))).join(",")}`);
      continue;
    }
    parts.push(`${key}=${encodeURIComponent(value === true ? "1" : String(value))}`);
  }

  return parts.join("&");
}

/** A filtered listing is a search result: never indexed (PLAN 1.2); plain pages 2..n are. */
export function isFiltered(filters: Filters): boolean {
  return Object.entries(filters).some(([key, value]) => key !== "page" && key !== "view" && value !== undefined && !(Array.isArray(value) && value.length === 0));
}

/** A filter set without one value of one filter: the target of a removable chip. */
export function without(filters: Filters, key: ListKey | RangeKey | "verified", value?: string): Filters {
  const next: Filters = { ...filters, page: undefined };
  if ((LIST_KEYS as readonly string[]).includes(key) && value !== undefined) {
    const kept = (filters[key as ListKey] ?? []).filter((v) => v !== value);
    next[key as ListKey] = kept.length > 0 ? kept : undefined;
  } else {
    delete next[key as RangeKey | "verified"];
  }

  return next;
}

/** The unit code at the end of a slug: "…-lk-nc-0124" (PLAN 5.2 point 7). */
export function codeFromSlug(slug: string): string | null {
  const match = /(lk-[a-z0-9]{1,4}-\d{4,6})$/i.exec(slug);

  return match ? match[1]!.toUpperCase() : null;
}

export function money(value: number | null | undefined): string {
  return value === null || value === undefined ? "—" : new Intl.NumberFormat("en-US").format(value);
}

/** "12.2027" as on the board. */
export function monthYear(month: number | null, year: number | null): string | null {
  return year ? `${month ? String(month).padStart(2, "0") + "." : ""}${year}` : null;
}

/** How many filters are set (every value of every list, each bound, verified): the count on the phone button. */
export function panelFilterCount(filters: Filters): number {
  return LIST_KEYS.reduce((n, key) => n + (filters[key]?.length ?? 0), 0) + RANGE_KEYS.filter((key) => filters[key] !== undefined).length + (filters.verified ? 1 : 0);
}

/** The week's لقطة stands wide at the top of page 1 of the plain list only, never on a search or a later page. */
export function showsFeatured(filters: Filters): boolean {
  return !isFiltered(filters) && (filters.page ?? 1) === 1;
}

/** Where a place slug sits in the area tree: its name, for the chips ("New Cairo"). */
export function placeName(tree: { slug: string; name: string; areas: { slug: string; name: string; districts: { slug: string; name: string }[] }[] }[], slug: string | undefined): string | null {
  if (!slug) return null;
  for (const gov of tree) {
    if (gov.slug === slug) return gov.name;
    for (const area of gov.areas) {
      if (area.slug === slug) return area.name;
      const district = area.districts.find((d) => d.slug === slug);
      if (district) return district.name;
    }
  }

  return null;
}
