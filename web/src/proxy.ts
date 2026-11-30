import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";
import { contentSecurityPolicy, newNonce, NONCE_PATH, originOf } from "./lib/csp";

const handleLocale = createMiddleware(routing);

/**
 * Language routing (next-intl) plus the Content Security Policy of every page (phase 8.7, H10, H11). A page built per
 * request for one person gets a fresh nonce: it travels to the render in the request's own policy header, where Next
 * reads it and puts it on its scripts; the same policy goes out with the answer. Cached public pages get the policy
 * without a nonce.
 */
export default function proxy(request: NextRequest) {
  const production = process.env.NODE_ENV === "production";
  // The core's public address serves the public photo copies (CORE_PUBLIC_URL when the API is reached another way).
  const imageOrigins = [originOf(process.env.CORE_PUBLIC_URL) ?? originOf(process.env.CORE_API_URL)].filter((o): o is string => o !== null);
  const nonce = NONCE_PATH.test(request.nextUrl.pathname) ? newNonce() : undefined;
  const policy = contentSecurityPolicy({ nonce, production, imageOrigins });

  const headers = new Headers(request.headers);
  // A policy header from the visitor is never trusted; ours replaces it.
  headers.delete("content-security-policy");
  if (nonce) {
    headers.set("content-security-policy", policy);
  }
  const response = handleLocale(new NextRequest(request, { headers }));
  response.headers.set("Content-Security-Policy", policy);

  return response;
}

export const config = {
  // Everything except API routes, Next internals and the files the site serves (by their extension). A page whose
  // path merely contains a dot (/en/units/x.y) still gets the policy (security test of 2026-11-29, L3).
  matcher: "/((?!api|_next|_vercel|.*\\.(?:txt|xml|ico|png|jpe?g|webp|avif|gif|svg|webmanifest|json|js|css|map|woff2?|ttf|pdf)$).*)",
};
