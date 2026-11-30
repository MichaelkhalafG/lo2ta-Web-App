<?php

use App\Http\Middleware\SecurityHeaders;
use App\Models\AdminPasswordLink;
use App\Models\AdminUser;
use Illuminate\Support\Facades\Route;
use Illuminate\Testing\TestResponse;
use Inertia\DevTools\DevTools;
use Symfony\Component\HttpFoundation\Response;

/*
 * Audit M1 (no safety headers anywhere, PHP version shown) and M4 (session cookie not Secure in production).
 */

function assertSafetyHeaders(TestResponse $response): void
{
    $response->assertHeader('X-Frame-Options', 'DENY')
        ->assertHeader('X-Content-Type-Options', 'nosniff')
        ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
        ->assertHeader('Cross-Origin-Opener-Policy', 'same-origin')
        ->assertHeaderMissing('X-Powered-By');
    expect($response->headers->get('Permissions-Policy'))->toContain('camera=()')
        ->and($response->headers->get('Content-Security-Policy'))->toContain("frame-ancestors 'none'");
}

it('sends the safety headers on the dashboard, the API and an API refusal', function () {
    assertSafetyHeaders($this->get('/dashboard/login'));
    assertSafetyHeaders($this->getJson('/api/v1/areas', apiHeaders()));
    assertSafetyHeaders($this->getJson('/api/v1/areas'));
    assertSafetyHeaders($this->get('/up'));
});

it('sends HSTS in production only', function () {
    $this->get('/dashboard/login')->assertHeaderMissing('Strict-Transport-Security');

    app()->detectEnvironment(fn () => 'production');
    $this->get('/dashboard/login')->assertHeader('Strict-Transport-Security', 'max-age=31536000');
});

it('keeps the strict policy a file download sets for itself', function () {
    // ServeFile answers carry "default-src 'none' ... sandbox": the middleware must not replace it.
    $response = new Response('x', 200, ['Content-Security-Policy' => "default-src 'none'; sandbox"]);
    $out = (new SecurityHeaders)->handle(request(), fn () => $response);
    expect($out->headers->get('Content-Security-Policy'))->toBe("default-src 'none'; sandbox")
        ->and($out->headers->get('X-Frame-Options'))->toBe('DENY');
});

it('makes the session cookie Secure in production unless told otherwise (M4)', function () {
    $read = function (array $env): mixed {
        $saved = [];
        foreach ($env as $name => $value) {
            $saved[$name] = [$_SERVER[$name] ?? null, $_ENV[$name] ?? null, getenv($name)];
            if ($value === null) {
                unset($_SERVER[$name], $_ENV[$name]);
                putenv($name);
            } else {
                $_SERVER[$name] = $_ENV[$name] = $value;
                putenv("{$name}={$value}");
            }
        }
        $secure = (require config_path('session.php'))['secure'];
        foreach ($saved as $name => [$server, $envValue, $put]) {
            unset($_SERVER[$name], $_ENV[$name]);
            if ($server !== null) {
                $_SERVER[$name] = $server;
            }
            if ($envValue !== null) {
                $_ENV[$name] = $envValue;
            }
            putenv($put === false ? $name : "{$name}={$put}");
        }

        return $secure;
    };

    expect($read(['APP_ENV' => 'production', 'SESSION_SECURE_COOKIE' => null]))->toBeTrue()
        ->and($read(['APP_ENV' => 'local', 'SESSION_SECURE_COOKIE' => null]))->toBeFalse()
        ->and($read(['APP_ENV' => 'production', 'SESSION_SECURE_COOKIE' => 'false']))->toBeFalse();
});

// Phase 8.7 (H10, H11): the enforced Content-Security-Policy.
it('gives every dashboard page a fresh nonce policy that its own scripts carry, and the API nothing at all', function () {
    $first = $this->get('/dashboard/login');
    $policy = (string) $first->headers->get('Content-Security-Policy');
    preg_match("/script-src 'self' 'nonce-([A-Za-z0-9+\/=]+)'/", $policy, $m);
    expect($m[1] ?? null)->not->toBeNull()
        ->and($policy)->not->toContain('unsafe-eval')
        ->and($policy)->toContain("object-src 'none'")->toContain("base-uri 'self'")->toContain("form-action 'self'")
        ->and($policy)->toContain("frame-ancestors 'none'");
    // Only the style directive may allow inline (React style attributes); scripts never.
    expect(preg_match("/script-src[^;]*'unsafe-inline'/", $policy))->toBe(0);
    // Every script tag of the page carries this request's nonce.
    preg_match_all('/<script\b[^>]*>/i', (string) $first->getContent(), $tags);
    foreach ($tags[0] as $tag) {
        if (! str_contains($tag, 'application/json')) {
            expect($tag)->toContain('nonce="'.$m[1].'"');
        }
    }
    // A new request, a new nonce.
    preg_match("/'nonce-([^']+)'/", (string) $this->get('/dashboard/login')->headers->get('Content-Security-Policy'), $again);
    expect($again[1] ?? null)->not->toBe($m[1]);

    $this->getJson('/api/v1/areas', apiHeaders())->assertHeader('Content-Security-Policy', SecurityHeaders::DENY_ALL);
    $this->get('/')->assertHeader('Content-Security-Policy', SecurityHeaders::DENY_ALL);
});

it('never runs Inertia DevTools, even with a wrong APP_ENV (security test M1)', function () {
    expect(config('inertia.devtools.enabled'))->toBeFalse();
    $env = app()->environment();
    app()->detectEnvironment(fn () => 'local');
    try {
        expect(DevTools::enabled())->toBeFalse();
    } finally {
        app()->detectEnvironment(fn () => $env);
    }
    $this->get('/_inertia/devtools/entries')->assertNotFound();
    $this->getJson('/_inertia/devtools/entries')->assertNotFound();
});

it('gives dashboard error pages the page policy, so their own CSS and JS load (D172, Q30)', function () {
    $pagePolicy = function (TestResponse $response): void {
        $policy = (string) $response->headers->get('Content-Security-Policy');
        expect($policy)->not->toBe(SecurityHeaders::DENY_ALL)
            ->toMatch("/script-src 'self' 'nonce-[A-Za-z0-9+\/=]+'/")
            ->toContain("style-src 'self'");
        preg_match("/'nonce-([^']+)'/", $policy, $m);
        // Rendered with its own words, even where no dashboard middleware ran (an address that matches no route).
        expect((string) $response->getContent())->toContain('nonce="'.$m[1].'"')->toContain('"component":"Error"')
            ->toContain('\u0635\u0641\u062d\u0629')->not->toContain('errors.404.title');
    };

    // An expired staff set-password link: the set-password page says the link is no longer valid, styled.
    $admin = AdminUser::factory()->create();
    $token = str_repeat('ab', 32);
    AdminPasswordLink::query()->forceCreate([
        'admin_user_id' => $admin->id, 'token_hash' => hash('sha256', $token), 'purpose' => AdminPasswordLink::RESET,
        'expires_at' => now()->subHour(),
    ]);
    $expired = $this->get('/dashboard/password/'.$token)->assertOk();
    expect((string) $expired->headers->get('Content-Security-Policy'))->toContain("'nonce-");

    // A link that is not a link at all, and a missing dashboard page: the dashboard's 404 page.
    $pagePolicy($this->get('/dashboard/password/example-token-not-valid')->assertNotFound());
    $pagePolicy($this->get('/dashboard/no-such-page')->assertNotFound());

    // A server error without debug: the 500 page.
    config(['app.debug' => false]);
    Route::middleware('web')->get('/dashboard/_test-error', fn () => throw new RuntimeException('test'));
    $pagePolicy($this->get('/dashboard/_test-error')->assertStatus(500));
});
