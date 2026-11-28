// Phase 8.7 (H10, H11): the site's Content Security Policy.
import { test } from "node:test";
import assert from "node:assert/strict";
import { contentSecurityPolicy, newNonce, NONCE_PATH, originOf } from "../src/lib/csp.ts";

const directive = (policy: string, name: string) => policy.split("; ").find((d) => d.startsWith(`${name} `)) ?? "";

test("per-request pages: account, selling and sign-in, in both languages; nothing else", () => {
  for (const p of ["/account", "/en/account/units/x", "/sell", "/sell/abc/3", "/en/sell", "/login", "/en/register", "/reset-password/t", "/verify-email"]) {
    assert.ok(NONCE_PATH.test(p), p);
  }
  // "Forgot password" is prerendered: a nonce cannot reach it, so it keeps the cached-page policy.
  for (const p of ["/forgot-password", "/en/forgot-password", "/", "/en", "/opportunities", "/units/a-lk-nc-0001", "/sellers", "/selling", "/en/faq", "/accounting"]) {
    assert.equal(NONCE_PATH.test(p), false, p);
  }
});

test("a nonce page runs only its nonced scripts: no inline, no eval in production", () => {
  const policy = contentSecurityPolicy({ nonce: "abc123==", production: true, imageOrigins: ["https://core.example.com"] });
  const script = directive(policy, "script-src");
  assert.equal(script, "script-src 'self' 'nonce-abc123==' 'strict-dynamic'");
  assert.equal(policy.includes("unsafe-eval"), false);
  assert.match(directive(policy, "img-src"), /https:\/\/core\.example\.com/);
  for (const d of ["object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'", "form-action 'self'", "frame-src 'none'", "upgrade-insecure-requests"]) {
    assert.ok(policy.includes(d), d);
  }
});

test("a cached public page: the site's scripts and Next's inline start-up, never eval in production", () => {
  const policy = contentSecurityPolicy({ production: true, imageOrigins: [] });
  assert.equal(directive(policy, "script-src"), "script-src 'self' 'unsafe-inline'");
  assert.equal(policy.includes("nonce-"), false);
  assert.equal(policy.includes("unsafe-eval"), false);
  // Development only: Next's dev build needs eval and a socket; neither reaches production.
  const dev = contentSecurityPolicy({ production: false, imageOrigins: [] });
  assert.ok(directive(dev, "script-src").includes("'unsafe-eval'"));
  assert.equal(dev.includes("upgrade-insecure-requests"), false);
});

test("image origins are http(s) origins only; nonces are fresh and long", () => {
  assert.equal(originOf("https://core.example.com/storage/units/a.webp"), "https://core.example.com");
  assert.equal(originOf("http://127.0.0.1:8061"), "http://127.0.0.1:8061");
  assert.equal(originOf("javascript:alert(1)"), null);
  assert.equal(originOf("not a url"), null);
  assert.equal(originOf(undefined), null);
  const a = newNonce();
  assert.notEqual(a, newNonce());
  assert.ok(Buffer.from(a, "base64").length === 16);
});
