<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 * `php artisan db:seed` = reference data (safe everywhere, add-only), then sample data only on a local scratch or test
 * database (SampleSeeder::allowed): in production, or on any other database, the sample data is skipped, so the real
 * site starts empty (Michael 2026-12-05). No staff account is seeded: create one with `php artisan admin:create`.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call(ReferenceSeeder::class);
        if (SampleSeeder::allowed()) {
            $this->call(SampleSeeder::class);
        } else {
            $this->command?->line('  sample data: skipped (not a local scratch or test database)');
        }
    }
}
