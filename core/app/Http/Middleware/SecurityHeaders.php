<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * Browser safety headers on every core answer: the dashboard, the API and file downloads (audit M1, Michael
 * 2026-11-23 decision 7A). No page of core may be framed by another site, types are never guessed, the address of
 * a page is not sent to other sites, and the browser features the dashboard never uses stay off. HSTS only in
 * production, where core is served over HTTPS. A header a controller already set (a download's own
 * Content-Security-Policy) is kept.
 *
 * Content-Security-Policy (phase 8.7, H10, H11; enforced): every dashboard page is built per request, so each gets a
 * fresh nonce that Vite puts on its script tags; only those scripts run (no inline script, no eval). Every other
 * answer of core (the API's JSON, redirects, errors) may load nothing at all.
 */
final class SecurityHeaders
{
    /** @var array<string, string> */
    private const HEADERS = [
        'X-Frame-Options' => 'DENY',
        'X-Content-Type-Options' => 'nosniff',
        'Referrer-Policy' => 'strict-origin-when-cross-origin',
        'Permissions-Policy' => 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
        'Cross-Origin-Opener-Policy' => 'same-origin',
    ];

    /** Anything that is not a dashboard page: nothing may load, nothing may frame it. */
    public const DENY_ALL = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";

    /** A dashboard page: scripts only with this request's nonce; styles, images and fonts from core itself. */
    public static function dashboardPolicy(string $nonce): string
    {
        $hot = self::viteDevServer();
        $policy = [
            "default-src 'self'",
            "script-src 'self' 'nonce-{$nonce}'".($hot !== null ? ' '.$hot : ''),
            "style-src 'self' 'unsafe-inline'".($hot !== null ? ' '.$hot : ''),
            "img-src 'self' data: blob:",
            "font-src 'self'".($hot !== null ? ' '.$hot : ''),
            "connect-src 'self'".($hot !== null ? ' '.$hot.' '.preg_replace('#^http#', 'ws', $hot) : ''),
            "object-src 'none'",
            "frame-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "frame-ancestors 'none'",
        ];
        if (app()->environment('production')) {
            $policy[] = 'upgrade-insecure-requests';
        }

        return implode('; ', $policy);
    }

    /** The Vite development server while it runs locally (public/hot); never in production. */
    private static function viteDevServer(): ?string
    {
        $hot = public_path('hot');
        if (app()->environment('production') || ! is_file($hot)) {
            return null;
        }
        $url = trim((string) file_get_contents($hot));

        return preg_match('#^https?://[a-z0-9.\[\]:-]+$#i', $url) === 1 ? $url : null;
    }

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Before the page renders, so @vite writes the nonce on its tags.
        $nonce = $request->is('dashboard', 'dashboard/*') ? Vite::useCspNonce() : null;
        $response = $next($request);
        foreach (self::HEADERS as $name => $value) {
            if (! $response->headers->has($name)) {
                $response->headers->set($name, $value);
            }
        }
        if (! $response->headers->has('Content-Security-Policy')) {
            $html = str_contains((string) $response->headers->get('Content-Type'), 'text/html');
            $response->headers->set('Content-Security-Policy', $nonce !== null && $html ? self::dashboardPolicy($nonce) : self::DENY_ALL);
        }
        if (app()->environment('production')) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000');
        }
        // PHP's own version banner (expose_php is also switched off on the server, DEPLOY_NOTES).
        if (! headers_sent()) {
            header_remove('X-Powered-By');
        }
        $response->headers->remove('X-Powered-By');

        return $response;
    }
}
