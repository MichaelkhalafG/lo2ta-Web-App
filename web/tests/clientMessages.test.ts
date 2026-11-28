// Phase 8.3: the browser gets only the text groups a section's client components use. These tests keep that safe: the
// picker keeps the catalogue's shape and refuses unknown paths, and every page's client components find their groups
// in the nearest section layout (or the base groups), so no text can go missing in the browser.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { BASE_GROUPS, pickMessages, type Messages } from "../src/i18n/clientMessages.ts";

const SRC = resolve(import.meta.dirname, "../src");
const APP = join(SRC, "app", "[locale]");
const en = JSON.parse(readFileSync(resolve(import.meta.dirname, "../messages/en.json"), "utf8")) as Messages;

test("picks dotted paths in the catalogue's shape and refuses an unknown one", () => {
  const picked = pickMessages(en, ["listing.unit.code", "account.favorite", "states"]);
  assert.deepEqual(Object.keys(picked).sort(), ["account", "listing", "states"]);
  assert.deepEqual(picked.listing, { unit: { code: (en.listing as Messages).unit && ((en.listing as Messages).unit as Messages).code } });
  assert.deepEqual((picked.account as Messages).favorite, (en.account as Messages).favorite);
  assert.equal("fields" in (picked.account as Messages), false);
  assert.throws(() => pickMessages(en, ["listing.nope"]), /Unknown message path/);
});

test("the base groups are small: far below the whole catalogue", () => {
  const base = JSON.stringify(pickMessages(en, BASE_GROUPS)).length;
  assert.ok(base < 1500, `base groups are ${base} characters`);
  assert.ok(JSON.stringify(en).length > 20 * base);
});

// The groups each file's client components ask for, following its imports.
const resolveImport = (from: string, spec: string): string | null => {
  const base = spec.startsWith("@/") ? join(SRC, spec.slice(2)) : spec.startsWith(".") ? resolve(dirname(from), spec) : null;
  if (!base) return null;
  for (const c of [base, `${base}.tsx`, `${base}.ts`, join(base, "index.tsx"), join(base, "index.ts")]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
};
function wanted(file: string, seen = new Set<string>()): Set<string> {
  const out = new Set<string>();
  if (seen.has(file)) return out;
  seen.add(file);
  const src = readFileSync(file, "utf8");
  if (src.includes('"use client"')) {
    for (const m of src.matchAll(/useTranslations\("([^"]+)"\)/g)) out.add(m[1]!);
  }
  for (const m of src.matchAll(/from\s+"([^"]+)"/g)) {
    const r = resolveImport(file, m[1]!);
    if (r) for (const g of wanted(r, seen)) out.add(g);
  }
  return out;
}
// The groups the nearest layout with ClientMessages gives a file (the root layout gives the base groups only).
function given(file: string): string[] {
  for (let dir = dirname(file); dir.startsWith(APP); dir = dirname(dir)) {
    const layout = join(dir, "layout.tsx");
    if (layout !== file && existsSync(layout)) {
      const m = readFileSync(layout, "utf8").match(/<ClientMessages[^>]*groups=\{\[([^\]]*)\]\}/);
      if (m) return [...BASE_GROUPS, ...[...m[1]!.matchAll(/"([^"]+)"/g)].map((x) => x[1]!)];
    }
    if (dir === APP) break;
  }
  return [...BASE_GROUPS];
}
const covered = (group: string, groups: string[]) => groups.some((g) => group === g || group.startsWith(`${g}.`));
const walk = (d: string): string[] => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));

test("every page finds the text groups of its client components", () => {
  const missing: string[] = [];
  let checked = 0;
  for (const file of walk(APP).filter((f) => /(page|layout|loading|error|not-found)\.tsx$/.test(f))) {
    // The root error and not-found pages read only `listing.unit.code` of their `listing.unit` group (base groups).
    const isRootBoundary = dirname(file) === APP && /(error|not-found)\.tsx$/.test(file);
    for (const group of wanted(file)) {
      checked++;
      const ok = isRootBoundary && group === "listing.unit" ? true : covered(group, given(file));
      if (!ok) missing.push(`${file.slice(APP.length + 1).split(sep).join("/")}: ${group}`);
    }
  }
  assert.deepEqual(missing, []);
  assert.ok(checked > 30, `only ${checked} groups checked`);
});
