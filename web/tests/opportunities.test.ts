// The opportunities filters (approved proposal 2026-11-24; lists and ranges, review round 2026-12-05 note 10): the
// URL form, the phone filter count, the chips, the featured card rule, the place names.
import { test } from "node:test";
import assert from "node:assert/strict";
import { filterQuery, isFiltered, panelFilterCount, parseFilters, placeName, showsFeatured, without } from "../src/lib/listing.ts";

test("lists arrive comma-separated or repeated, and only known values pass, sorted and once", () => {
  assert.deepEqual(parseFilters({ area: "new-cairo,madinaty", type: ["land", "residential", "castle"] }), { area: ["madinaty", "new-cairo"], type: ["land", "residential"] });
  assert.deepEqual(parseFilters({ area: "New Cairo;drop", bedrooms: "2,9,2", delivery: "ready,2027,1890,soon" }), { bedrooms: ["2"], delivery: ["2027", "ready"] });
  assert.deepEqual(parseFilters({ area: Array.from({ length: 50 }, (_, i) => `a${i}`).join(",") }).area?.length, 40);
});

test("ranges take whole amounts as typed, separators and Arabic digits included", () => {
  assert.deepEqual(parseFilters({ owner_min: "1,500,000", owner_max: "٢٠٠٠٠٠٠", installment_max: "0", total_min: "abc" }), { owner_min: 1_500_000, owner_max: 2_000_000 });
});

test("the address keeps lists comma-joined, and only what is set", () => {
  assert.equal(filterQuery({ area: ["madinaty", "new-cairo"], owner_max: 3_000_000, verified: true, page: 1, view: "grid" }), "area=madinaty,new-cairo&owner_max=3000000&verified=1");
  assert.equal(filterQuery({ type: [] }), "");
  assert.deepEqual(parseFilters(Object.fromEntries(new URLSearchParams(filterQuery({ area: ["a", "b"], bedrooms: ["5"] })))), { area: ["a", "b"], bedrooms: ["5"] });
});

test("a chip removes one value of one filter, and the page", () => {
  const filters = { area: ["a", "b"], type: ["land"], owner_min: 1, verified: true, page: 3 };
  assert.deepEqual(without(filters, "area", "a"), { area: ["b"], type: ["land"], owner_min: 1, verified: true, page: undefined });
  assert.equal(filterQuery(without(filters, "type", "land")), "area=a,b&owner_min=1&verified=1");
  assert.equal(filterQuery(without(filters, "owner_min")), "area=a,b&type=land&verified=1");
  assert.equal(filterQuery(without(filters, "verified")), "area=a,b&type=land&owner_min=1");
});

test("the phone filter button counts every value set, never the sort, the view or the page", () => {
  assert.equal(panelFilterCount({}), 0);
  assert.equal(panelFilterCount({ sort: "newest", view: "list", page: 2 }), 0);
  assert.equal(panelFilterCount({ area: ["new-cairo", "madinaty"], type: ["land"], owner_max: 3_000_000 }), 4);
  assert.equal(panelFilterCount({ verified: false }), 0);
});

test("a filtered page is a search result; an empty list is not a filter", () => {
  assert.equal(isFiltered({ type: [] }), false);
  assert.equal(isFiltered({ view: "list", page: 2 }), false);
  assert.equal(isFiltered({ bedrooms: ["3"] }), true);
});

test("the featured card only on page 1 of the plain list", () => {
  assert.equal(showsFeatured({}), true);
  assert.equal(showsFeatured({ view: "list" }), true);
  assert.equal(showsFeatured({ page: 2 }), false);
  assert.equal(showsFeatured({ type: ["land"] }), false);
  assert.equal(showsFeatured({ verified: true }), false);
  assert.equal(showsFeatured({ sort: "newest" }), false);
});

test("placeName finds a governorate, an area or a district", () => {
  const tree = [{ slug: "cairo", name: "القاهرة", areas: [{ slug: "new-cairo", name: "القاهرة الجديدة", districts: [{ slug: "fifth", name: "التجمع الخامس" }] }] }];
  assert.equal(placeName(tree, "cairo"), "القاهرة");
  assert.equal(placeName(tree, "new-cairo"), "القاهرة الجديدة");
  assert.equal(placeName(tree, "fifth"), "التجمع الخامس");
  assert.equal(placeName(tree, "nowhere"), null);
  assert.equal(placeName(tree, undefined), null);
});
