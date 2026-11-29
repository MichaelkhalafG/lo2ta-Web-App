/*
 * The browser side of the "signed in" hint cookie (session.ts). Only a hint for cached pages: it changes what the
 * header links to and whether the heart asks for its saved state, never what anyone may see or do.
 */

const HINT = /(?:^|;\s*)lk_signed_in=1(?:;|$)/;

export function signedInHint(): boolean {
  return typeof document !== "undefined" && HINT.test(document.cookie);
}
