#!/usr/bin/env node
// Our own crawler (PLAN 2.8, phase 8; handover 6 and 8): GET only, paced, one retry on a network error, same origin
// only, no cookies, an honest user agent. It starts from the home pages and the sitemaps (when the site has them),
// follows the links in the server HTML, and checks every HTML page against PLAN 5.2. Nothing is sent but GETs.
//
//   node scripts/seo/crawl.mjs <origin> [--out report.json] [--max 400] [--delay 250] [--expect-index]
//
// --expect-index: the site is meant to be indexable (production after launch, H1), so a public page marked noindex
// fails. Without it, the site-wide noindex before launch is reported, not failed.
// Exit code 1 when any check fails.

import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const origin = (args[0] ?? "").replace(/\/+$/, "");
if (!/^https?:\/\/[^/]+$/.test(origin)) {
  console.error("usage: node scripts/seo/crawl.mjs <origin> [--out file] [--max n] [--delay ms] [--expect-index]");
  process.exit(2);
}
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i > 0 ? args[i + 1] : fallback;
};
const outFile = opt("--out", null);
const maxPages = Number(opt("--max", "400"));
const delay = Number(opt("--delay", "250"));
const expectIndex = args.includes("--expect-index");
const UA = "lokta-site-check/1.0 (own crawler, GET only)";

const HREFLANGS = ["ar-EG", "en", "x-default"];
const TITLE_MAX = 60;
const DESCRIPTION_RANGE = [50, 165];
// Pages that are never meant for search (PLAN 2.5, guard.ts): their noindex is expected.
const PRIVATE = /^\/(en\/)?(account|sell\/|login|register|forgot-password|reset-password|verify-email)/;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/xml;q=0.9,*/*;q=0.8" }, redirect: "manual" });
      const body = await res.text();
      return { status: res.status, type: res.headers.get("content-type") ?? "", location: res.headers.get("location"), headers: res.headers, body };
    } catch {
      if (attempt === 1) return { status: 0, type: "", location: null, headers: new Headers(), body: "" };
      await sleep(1000);
    }
  }
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}=("([^"]*)"|'([^']*)')`, "i"));
  return m ? decode(m[2] ?? m[3] ?? "") : null;
};
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => m[0]);
const metaContent = (html, key, value) => tags(html, "meta").filter((t) => attr(t, key) === value).map((t) => attr(t, "content"));
const textOf = (html) => decode(html.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();

function parse(html) {
  const head = html.split(/<\/head>/i)[0] ?? html;
  const htmlTag = tags(html, "html")[0] ?? "";
  const links = tags(head, "link");
  const titleMatch = head.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const ld = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return { __invalid: m[1].slice(0, 80) };
    }
  });
  return {
    lang: attr(htmlTag, "lang"),
    dir: attr(htmlTag, "dir"),
    title: titleMatch ? textOf(titleMatch[1]) : null,
    description: metaContent(head, "name", "description")[0] ?? null,
    robots: metaContent(head, "name", "robots")[0] ?? null,
    canonical: links.filter((t) => attr(t, "rel") === "canonical").map((t) => attr(t, "href")),
    alternates: links.filter((t) => attr(t, "rel") === "alternate" && attr(t, "hreflang")).map((t) => ({ lang: attr(t, "hreflang"), href: attr(t, "href") })),
    og: Object.fromEntries(["og:title", "og:description", "og:image", "og:url", "og:locale"].map((k) => [k, metaContent(head, "property", k)[0] ?? null])),
    h1: [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1])),
    hrefs: tags(html, "a").map((t) => attr(t, "href")).filter(Boolean),
    ld,
  };
}

const sameOrigin = (href, base) => {
  try {
    const u = new URL(href, base);
    return u.origin === origin ? u : null;
  } catch {
    return null;
  }
};

// Seeds: both home pages and every URL in the sitemaps, when there are any.
const queue = [`${origin}/`, `${origin}/en`];
const seen = new Set();
const sitemapUrls = new Set();
async function readSitemap(url, depth = 0) {
  const res = await get(url);
  await sleep(delay);
  if (res.status !== 200 || depth > 2) return;
  for (const m of res.body.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const loc = decode(m[1].trim());
    if (/<sitemapindex/i.test(res.body)) await readSitemap(loc.replace(/^https?:\/\/[^/]+/, origin), depth + 1);
    else sitemapUrls.add(loc);
  }
}
await readSitemap(`${origin}/sitemap.xml`);
for (const u of sitemapUrls) queue.push(u.replace(/^https?:\/\/[^/]+/, origin));

const pages = [];
while (queue.length > 0 && pages.length < maxPages) {
  const url = queue.shift();
  const key = url.replace(/\/$/, "") || url;
  if (seen.has(key)) continue;
  seen.add(key);
  const res = await get(url);
  await sleep(delay);
  const page = { url, status: res.status, checks: {} };
  pages.push(page);
  if (res.status >= 300 && res.status < 400 && res.location) {
    const next = sameOrigin(res.location, url);
    if (next) queue.push(next.href);
    page.redirect = res.location;
    continue;
  }
  if (!res.type.includes("text/html")) continue;
  const p = parse(res.body);
  page.meta = { title: p.title, description: p.description, robots: p.robots, lang: p.lang, dir: p.dir, h1: p.h1, canonical: p.canonical, og: p.og, ld: p.ld.flatMap((x) => (Array.isArray(x) ? x : [x])).map((x) => x["@type"] ?? (x.__invalid ? "INVALID" : "?")) };
  for (const href of p.hrefs) {
    const u = sameOrigin(href, url);
    if (u && !/\.(pdf|png|jpe?g|webp|svg|xml|txt)$/i.test(u.pathname)) queue.push(u.origin + u.pathname + u.search);
  }

  const path = new URL(url).pathname;
  const english = path === "/en" || path.startsWith("/en/");
  const noindex = /noindex/i.test(p.robots ?? "");
  const isPrivate = PRIVATE.test(path);
  const filtered = new URL(url).search.replace(/^\?/, "").split("&").some((kv) => kv && !/^page=\d+$/.test(kv));
  // The page number stays in a canonical (a numbered page is its own page); every other parameter goes (H2).
  const pageParam = new URL(url).searchParams.get("page");
  const clean = origin + path + (pageParam && /^\d+$/.test(pageParam) && pageParam !== "1" ? `?page=${pageParam}` : "");
  const self = clean;
  // "https://site" and "https://site/" are the same address.
  const same = (a, b) => (a ?? "").replace(/\/(\?|$)/, "$1") === (b ?? "").replace(/\/(\?|$)/, "$1");
  const c = page.checks;
  const ok = (name, pass, note = "") => (c[name] = pass ? "PASS" : `FAIL${note ? ": " + note : ""}`);

  ok("status 200", res.status === 200, String(res.status));
  if (res.status !== 200) continue;
  ok("lang and dir", english ? p.lang === "en" && p.dir === "ltr" : p.lang === "ar" && p.dir === "rtl", `${p.lang}/${p.dir}`);
  ok("title", Boolean(p.title) && p.title.length <= TITLE_MAX, p.title ? `${p.title.length} chars` : "missing");
  ok("one h1", p.h1.length === 1, `${p.h1.length}`);
  ok("ld+json valid", p.ld.every((x) => !x.__invalid), "invalid JSON");
  if (isPrivate) {
    ok("private page noindex", noindex, p.robots ?? "no robots meta");
    continue;
  }
  if (filtered) {
    // Before launch every page is noindex, nofollow (H1); after it, a variant is noindex, follow (H2).
    const followOk = expectIndex ? /follow/i.test(p.robots ?? "") && !/nofollow/i.test(p.robots ?? "") : true;
    ok("filtered page noindex,follow", noindex && followOk, p.robots ?? "none");
    ok("filtered page canonical to the clean page", p.canonical.length === 1 && same(p.canonical[0], clean), p.canonical.join(" "));
    continue;
  }
  // A public page may say noindex on purpose (a compound with no unit, Q14); the sitemap check below fails it only if the
  // sitemap lists it. Before launch every page says noindex (H1).
  c["indexable"] = !noindex ? "PASS" : expectIndex ? "NOTE: noindex on purpose, not in the sitemap (checked below)" : "NOTE: noindex (before launch, H1)";
  page.noindex = noindex;
  ok("description", Boolean(p.description) && p.description.length >= DESCRIPTION_RANGE[0] && p.description.length <= DESCRIPTION_RANGE[1], p.description ? `${p.description.length} chars` : "missing");
  ok("canonical self", p.canonical.length === 1 && same(p.canonical[0], self), p.canonical.join(" ") || "missing");
  const langs = p.alternates.map((a) => a.lang);
  ok("hreflang set", HREFLANGS.every((l) => langs.includes(l)) && p.alternates.every((a) => /^https?:\/\//.test(a.href ?? "")), langs.join(","));
  ok("og title, description, image", Boolean(p.og["og:title"] && p.og["og:description"] && p.og["og:image"]), Object.entries(p.og).filter(([, v]) => !v).map(([k]) => k).join(","));
  page.alternates = p.alternates;
}

// Reciprocal hreflang: every alternate named by a page is a crawled page that names it back.
const byUrl = new Map(pages.map((pg) => [pg.url.replace(/\/$/, ""), pg]));
for (const pg of pages) {
  if (!pg.alternates) continue;
  const back = pg.alternates.filter((a) => a.lang !== "x-default").every((a) => {
    const other = byUrl.get(a.href.replace(/^https?:\/\/[^/]+/, origin).replace(/\/$/, ""));
    return !other?.alternates || other.alternates.some((b) => b.href.replace(/^https?:\/\/[^/]+/, origin).replace(/\/$/, "") === pg.url.replace(/\/$/, ""));
  });
  pg.checks["hreflang reciprocal"] = back ? "PASS" : "FAIL";
}
// Duplicate titles among indexable pages.
const titles = new Map();
for (const pg of pages) if (pg.checks.description) titles.set(pg.meta.title, [...(titles.get(pg.meta.title) ?? []), pg.url]);
for (const pg of pages) if (pg.checks.description) pg.checks["unique title"] = titles.get(pg.meta.title).length === 1 ? "PASS" : `FAIL: shared with ${titles.get(pg.meta.title).length - 1}`;
// The sitemap lists only pages that answer 200 and are not private.
const sitemapProblems = [...sitemapUrls].filter((u) => {
  const pg = byUrl.get(u.replace(/^https?:\/\/[^/]+/, origin).replace(/\/$/, ""));
  // Every sitemap URL answers 200, is public, and (after launch) is indexable.
  return !pg || pg.status !== 200 || PRIVATE.test(new URL(u).pathname) || (expectIndex && pg.noindex);
});

const failed = pages.filter((pg) => Object.values(pg.checks).some((v) => v.startsWith("FAIL")));
const summary = { origin, at: new Date().toISOString(), pages: pages.length, sitemapUrls: sitemapUrls.size, sitemapProblems, failedPages: failed.length };
for (const pg of failed) console.log("FAIL", pg.url, Object.entries(pg.checks).filter(([, v]) => v.startsWith("FAIL")).map(([k, v]) => `${k} (${v})`).join("; "));
console.log(JSON.stringify(summary));
if (outFile) writeFileSync(outFile, JSON.stringify({ summary, pages }, null, 2));
process.exit(failed.length > 0 || sitemapProblems.length > 0 ? 1 : 0);
