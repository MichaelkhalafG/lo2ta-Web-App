<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
 * The photo floor (redesign of 2026-11-30, PLAN 2.11): each photo's mean brightness, 0 to 100, measured once from the
 * sanitized pixels when it is uploaded. Null for photos uploaded before (`php artisan photos:measure-light` fills
 * them). Nothing public reads it: it only marks a photo as poorly lit for the seller and the team.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('unit_photos', function (Blueprint $table): void {
            $table->unsignedTinyInteger('light_pct')->nullable()->after('height');
        });
    }

    public function down(): void
    {
        Schema::table('unit_photos', function (Blueprint $table): void {
            $table->dropColumn('light_pct');
        });
    }
};
