/*
 * Content Security Policy of the public site (PLAN 2.8, H10, H11; phase 8.7), enforced.
 *
 * H10: cached public pages (static or ISR) cannot carry a per-request nonce, so they get a strict policy that allows
 * scripts from the site itself plus Next's inline start-up scripts ('unsafe-inline'). Pages built per request for one
 * person (account, selling, sign-in) get a fresh nonce on every request with 'strict-dynamic': only Next's own nonced
 * scripts and what they load may run there. No page allows eval in production; the selling wizard's HEIC converter
 * runs in a worker from a blob: URL (its CSP build, without eval).
 *
 * Images come from the site, data:/blob: previews and the core's public photo copies (imageOrigins).
 */

/**
 * Pages built per request for one person (they get the nonce policy). "Forgot password" is not one of them: it is
 * prerendered (static), and a prerendered page cannot carry a per-request nonce, so it gets the cached-page policy
 * (the phase 8.7 sweep caught its scripts blocked).
 */
export const NONCE_PATH = /^\/(?:en\/)?(?:account|sell|login|register|reset-password|verify-email)(?:\/|$)/;

export type CspOptions = {
  /** A fresh random nonce for a per-request page; absent for a cached public page. */
  nonce?: string;
  production: boolean;
  /** Origins (scheme://host[:port]) the public photos come from: the core's public address. */
  imageOrigins: string[];
};

/** "https://core.example.com/storage/x" → "https://core.example.com"; anything that is not http(s) → null. */
export function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" || u.protocol === "http:" ? u.origin : null;
  } catch {
    return null;
  }
}

export function contentSecurityPolicy({ nonce, production, imageOrigins }: CspOptions): string {
  const dev = production ? [] : ["'unsafe-eval'"]; // Next's development build only; never in production.
  const script = nonce ? ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", ...dev] : ["'self'", "'unsafe-inline'", ...dev];
  const directives: [string, string[]][] = [
    ["default-src", ["'self'"]],
    ["script-src", script],
    ["style-src", ["'self'", "'unsafe-inline'"]],
    ["img-src", ["'self'", "data:", "blob:", ...imageOrigins]],
    ["font-src", ["'self'"]],
    ["connect-src", ["'self'", ...(production ? [] : ["ws:"])]],
    ["worker-src", ["'self'", "blob:"]],
    ["manifest-src", ["'self'"]],
    ["media-src", ["'none'"]],
    ["frame-src", ["'none'"]],
    ["object-src", ["'none'"]],
    ["base-uri", ["'self'"]],
    ["form-action", ["'self'"]],
    ["frame-ancestors", ["'none'"]],
  ];
  const policy = directives.map(([name, values]) => `${name} ${values.join(" ")}`);
  if (production) policy.push("upgrade-insecure-requests");

  return policy.join("; ");
}

/** A nonce: 16 random bytes, base64. */
export function newNonce(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);

  return btoa(String.fromCharCode(...bytes));
}
