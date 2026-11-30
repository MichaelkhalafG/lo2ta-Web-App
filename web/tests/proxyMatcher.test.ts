// Security test of 2026-11-29, L3: the proxy (language routing and the Content Security Policy) runs on every page,
// a page whose path contains a dot included, and skips only the API, Next's own files and the files the site serves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
const literal = source.match(/matcher: ("(?:[^"\\]|\\.)*")/)?.[1] ?? "";
const matcher = new RegExp(`^${JSON.parse(literal) as string}$`);

test("pages run through the proxy, dots in the path included", () => {
  for (const p of ["/", "/en", "/en/faq", "/units/a-lk-nc-0001", "/en/does.not.exist", "/en/units/x.y", "/compounds/new.cairo", "/account"]) {
    assert.ok(matcher.test(p), p);
  }
});

test("files, the API and Next's own paths do not", () => {
  for (const p of ["/robots.txt", "/sitemap.xml", "/sitemaps/units.xml", "/icon.svg", "/logo.png", "/og/home.png", "/api/seller/x/photos/y", "/_next/static/chunks/a.js", "/favicon.ico", "/site.webmanifest"]) {
    assert.equal(matcher.test(p), false, p);
  }
});
