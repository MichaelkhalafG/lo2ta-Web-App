<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/*
| Phase 8.5 (PLAN 5.3 point 3): a public photo gets a second, narrower copy for cards and thumbnails (at most 800 px
| wide), written and removed with the full copy. Its own random name, like every public file.
*/

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('unit_photos', function (Blueprint $table): void {
            $table->string('public_card_path', 191)->nullable()->after('public_path');
            $table->unsignedSmallInteger('card_width')->nullable()->after('public_card_path');
            $table->unsignedSmallInteger('card_height')->nullable()->after('card_width');
        });
    }

    public function down(): void
    {
        Schema::table('unit_photos', function (Blueprint $table): void {
            $table->dropColumn(['public_card_path', 'card_width', 'card_height']);
        });
    }
};
