<?php

use App\Models\Area;
use App\Models\Compound;
use App\Models\Developer;
use App\Models\User;
use App\Support\Uploads\UploadService;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\ReferenceSeeder;
use Database\Seeders\SampleSeeder;
use Illuminate\Support\Facades\Storage;

/*
| The real site starts empty (Michael 2026-12-05): no test data, test photos or review logins may reach production.
| The sample data never runs in production, whatever the database is called, and the launch check fails on any trace.
*/

it('never seeds sample data in production, and seeds the reference data there', function () {
    expect(SampleSeeder::allowed())->toBeTrue(); // the test database, outside production

    $env = app()->environment();
    app()->detectEnvironment(fn () => 'production');
    try {
        expect(SampleSeeder::allowed())->toBeFalse();
        // Called directly: in production `db:seed` would first ask for a confirmation.
        expect(fn () => (new SampleSeeder)->run())->toThrow(RuntimeException::class, 'STOP');
        app(DatabaseSeeder::class)->setContainer(app())->__invoke();
        expect(Developer::query()->where('slug', 'like', 'sample-%')->count())->toBe(0)
            ->and(Area::query()->count())->toBeGreaterThan(0);
    } finally {
        app()->detectEnvironment(fn () => $env);
    }
});

it('reads clean on an empty site, and not clean with an invented account, a sample compound or a stored photo', function () {
    Storage::fake(UploadService::PRIVATE_DISK);
    Storage::fake(UploadService::PUBLIC_DISK);
    $this->seed(ReferenceSeeder::class);
    $this->artisan('launch:check-clean')->expectsOutputToContain('Clean')->assertSuccessful();

    User::factory()->create(['email' => 'review.seller@example.test']);
    $this->artisan('launch:check-clean')->expectsOutputToContain('NOT CLEAN')->assertFailed();
    User::query()->delete();

    Compound::factory()->create(['slug' => 'sample-compound-9-9']);
    $this->artisan('launch:check-clean')->assertFailed();
    Compound::query()->delete();
    Developer::query()->delete();

    Storage::disk(UploadService::PUBLIC_DISK)->put('units/'.str_repeat('a', 40).'.webp', 'x');
    $this->artisan('launch:check-clean')->assertFailed();
});
