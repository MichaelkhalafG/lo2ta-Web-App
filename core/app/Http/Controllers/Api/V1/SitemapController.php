<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\PhotoKind;
use App\Http\Controllers\Controller;
use App\Models\Compound;
use App\Models\Unit;
use App\Models\UnitPhoto;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;

/**
 * What the site's sitemaps list (PLAN 5.2 point 3, phase 8.4): the unit pages a visitor can open (published or
 * reserved, not held), each with its last change and its public listing photos; and the compounds with at least one
 * listed unit (an empty compound page is noindex). Public facts only: slugs, dates and the public photo copies.
 */
class SitemapController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $units = Unit::query()->public()->whereNotNull('slug')
            ->with(['visiblePhotos' => fn ($q) => $q->where('kind', PhotoKind::Photo->value)])
            ->orderBy('id')->get(['id', 'slug', 'updated_at', 'compound_id']);

        $latest = [];
        $counts = [];
        foreach ($units as $unit) {
            if ($unit->compound_id === null) {
                continue;
            }
            $counts[$unit->compound_id] = ($counts[$unit->compound_id] ?? 0) + 1;
            $latest[$unit->compound_id] = max($latest[$unit->compound_id] ?? 0, $unit->updated_at?->getTimestamp() ?? 0);
        }

        $compounds = Compound::query()->active()->whereKey(array_keys($counts))->orderBy('id')->get(['id', 'slug', 'updated_at'])
            ->map(static fn (Compound $c): array => [
                'slug' => $c->slug,
                'updated_at' => date(DATE_ATOM, max($c->updated_at?->getTimestamp() ?? 0, $latest[$c->id] ?? 0)),
                'units' => $counts[$c->id] ?? 0,
            ])->values()->all();

        return response()->json(['data' => [
            'units' => $units->map(static fn (Unit $u): array => [
                'slug' => (string) $u->slug,
                'updated_at' => $u->updated_at?->toAtomString(),
                'images' => $u->visiblePhotos->map(static fn (UnitPhoto $p): string => Storage::disk('public')->url((string) $p->public_path))->values()->all(),
            ])->values()->all(),
            'compounds' => $compounds,
        ]]);
    }
}
