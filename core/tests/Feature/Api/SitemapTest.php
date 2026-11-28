<?php

use App\Enums\PhotoKind;
use App\Enums\UnitState;
use App\Models\Compound;
use App\Models\Unit;
use Illuminate\Support\Str;

/*
| The sitemaps' data (PLAN 5.2 point 3, phase 8.4): only unit pages a visitor can open, with their public listing photos
| (never a hidden photo, a floor plan or a private file), and only compounds with a listed unit.
*/

function sitemapPhoto(Unit $unit, PhotoKind $kind, bool $hidden, int $sort): string
{
    $public = 'units/'.Str::lower(Str::random(40)).'.webp';
    $unit->photos()->create([
        'kind' => $kind, 'path' => 'photos/'.Str::lower(Str::random(40)).'.webp', 'public_path' => $hidden ? null : $public,
        'is_hidden' => $hidden, 'sort' => $sort, 'width' => 1600, 'height' => 1200, 'bytes' => 1,
    ]);

    return $public;
}

it('lists the open unit pages with their public listing photos and the compounds that have units', function () {
    $listed = Unit::factory()->published()->create();
    $shown = sitemapPhoto($listed, PhotoKind::Photo, false, 1);
    $hidden = sitemapPhoto($listed, PhotoKind::Photo, true, 2);
    $plan = sitemapPhoto($listed, PhotoKind::FloorPlan, false, 3);
    $reserved = Unit::factory()->published()->create();
    $reserved->forceFill(['state' => UnitState::Reserved])->save();
    $held = Unit::factory()->published()->create();
    $held->forceFill(['held_at' => now()])->save();
    $sold = Unit::factory()->published()->create();
    $sold->forceFill(['state' => UnitState::Sold])->save();
    $draft = Unit::factory()->create(['state' => UnitState::Draft]);
    $empty = Compound::factory()->create();

    $data = $this->getJson('/api/v1/sitemap', apiHeaders())->assertOk()->json('data');

    $slugs = array_column($data['units'], 'slug');
    expect($slugs)->toContain($listed->slug, $reserved->slug)
        ->not->toContain($held->slug, $sold->slug)
        ->and(count($slugs))->toBe(2)
        ->and(array_keys($data['units'][0]))->toBe(['slug', 'updated_at', 'images']);
    $images = collect($data['units'])->firstWhere('slug', $listed->slug)['images'];
    expect($images)->toHaveCount(1)
        ->and($images[0])->toEndWith($shown)
        ->and(json_encode($data))->not->toContain($plan)->not->toContain('photos/')->not->toContain((string) $draft->public_id);

    $compounds = collect($data['compounds']);
    expect($compounds->pluck('slug')->all())->toContain($listed->compound?->slug)->not->toContain($empty->slug)
        ->and($compounds->firstWhere('slug', $listed->compound?->slug)['units'])->toBeGreaterThanOrEqual(1)
        ->and(array_keys($compounds->first()))->toBe(['slug', 'updated_at', 'units']);
    expect($hidden)->toBeString();
});

it('needs the server key', function () {
    $this->getJson('/api/v1/sitemap')->assertUnauthorized();
});
