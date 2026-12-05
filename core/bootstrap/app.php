<?php

use App\Http\Middleware\AccountWriteLimit;
use App\Http\Middleware\EnsureAdminActive;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RequireServerKey;
use App\Http\Middleware\SecurityHeaders;
use App\Http\Middleware\SetApiLocale;
use App\Http\Middleware\SetDashboardLocale;
use App\Support\Uploads\UploadRefused;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Safety headers on every answer (audit M1).
        $middleware->append(SecurityHeaders::class);
        // The language is set before Inertia shares the strings of that language.
        $middleware->web(append: [
            SetDashboardLocale::class,
            HandleInertiaRequests::class,
        ]);
        $middleware->api(append: [
            SetApiLocale::class,
        ]);
        $middleware->alias([
            'server.key' => RequireServerKey::class,
            'admin.active' => EnsureAdminActive::class,
            'account.write' => AccountWriteLimit::class,
        ]);
        // Guests of the dashboard go to its login; a signed-in admin on the login page goes home.
        // API guests get a JSON 401 (null = no redirect), never the dashboard login page.
        $middleware->redirectGuestsTo(fn (Request $request) => $request->is('api/*') ? null : route('dashboard.login'));
        $middleware->redirectUsersTo(fn () => route('dashboard.home'));
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || ($request->expectsJson() && ! $request->hasHeader('X-Inertia')),
        );

        // A refused upload (PLAN 2.2.15): 422 with the reason, nothing stored.
        $exceptions->render(fn (UploadRefused $e) => response()->json([
            'message' => $e->text(),
            'errors' => ['file' => [$e->text()]],
            'reason' => $e->reason,
        ], 422));

        // Dashboard errors render the dashboard's own Error page in the reader's language. 500 and 503 keep
        // Laravel's debug page while debugging, so a developer still sees the trace.
        $exceptions->respond(function (Response $response, Throwable $e, Request $request) {
            $status = $response->getStatusCode();
            $dashboard = $request->is('dashboard', 'dashboard/*');
            $shown = in_array($status, [403, 404, 419], true) || (in_array($status, [500, 503], true) && ! config('app.debug'));

            if ($dashboard && $shown && ! $request->is('api/*')) {
                // The content type is set here: a response rendered from an exception is not prepared before the
                // middleware sees it, and without "text/html" SecurityHeaders gave the page the deny-all policy,
                // which blocked its own CSS and JS (the blank 404 of D172, Q30).
                // What the page needs, given here: an address that matches no dashboard route never runs the
                // dashboard middleware, so the shared words, direction and site name would be missing.
                $locale = app()->getLocale();
                $page = Inertia::render('Error', [
                    'status' => $status,
                    'locale' => $locale,
                    't' => ['errors' => trans('dashboard.errors')],
                    'dir' => config("locales.supported.$locale.dir", 'rtl'),
                    'siteName' => config("locales.supported.$locale.site_name"),
                ])->toResponse($request)->setStatusCode($status);
                if (! $page->headers->has('Content-Type')) {
                    $page->headers->set('Content-Type', 'text/html; charset=UTF-8');
                }

                return $page;
            }

            return $response;
        });
    })->create();
