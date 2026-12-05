<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\DeliveryStatus;
use App\Enums\MainType;
use App\Http\Controllers\Controller;
use App\Http\Resources\UnitCardResource;
use App\Http\Resources\UnitResource;
use App\Models\Area;
use App\Models\Compound;
use App\Models\Developer;
use App\Models\Unit;
use App\Support\Listing\UnitFacts;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Published units for the opportunities page (PLAN 2.5 filters, 2.6) and one unit by code. Every filter value is
 * validated first; unknown values answer 422 rather than being ignored or reaching SQL.
 */
class UnitsController extends Controller
{
    public const PER_PAGE = 24;

    /** Sorts (PLAN D22): the default of 2.2.6, then the three a buyer asks for most. */
    public const SORTS = ['default', 'owner_low', 'installment_low', 'newest'];

    /** The filters that take several values (review round 2026-12-05, note 10). */
    public const LISTS = ['type', 'area', 'compound', 'developer', 'bedrooms', 'delivery'];

    /** At most this many values in one list. */
    public const LIST_MAX = 40;

    /** The bedrooms choice that means "this many or more". */
    public const BEDROOMS_TOP = 5;

    public function index(Request $request): JsonResponse
    {
        // Lists (review round 2026-12-05, note 10): every list filter takes several values, comma-separated
        // (area=a,b) or repeated (area[]=a&area[]=b); one value works as before. Values in one list widen the result
        // (any of them); different filters narrow it (all of them).
        $lists = [];
        foreach (self::LISTS as $key) {
            $lists[$key] = self::listOf($request->query($key));
        }
        $active = static fn (string $table) => Rule::exists($table, 'slug')->where('is_active', true);
        validator(['lists' => $lists], [
            'lists.*' => ['array', 'max:'.self::LIST_MAX],
            'lists.type.*' => [Rule::enum(MainType::class)],
            'lists.area.*' => ['string', 'max:96', $active('areas')],
            'lists.compound.*' => ['string', 'max:96', $active('compounds')],
            'lists.developer.*' => ['string', 'max:96', $active('developers')],
            'lists.bedrooms.*' => ['integer', 'between:0,'.self::BEDROOMS_TOP],
            'lists.delivery.*' => ['string', Rule::in(self::deliveryChoices())],
        ])->validate();
        $request->validate([
            'owner_min' => ['nullable', 'integer', 'between:1,1000000000'],
            'owner_max' => ['nullable', 'integer', 'between:1,1000000000'],
            'installment_min' => ['nullable', 'integer', 'between:1,100000000'],
            'installment_max' => ['nullable', 'integer', 'between:1,100000000'],
            'total_min' => ['nullable', 'integer', 'between:1,10000000000'],
            'total_max' => ['nullable', 'integer', 'between:1,10000000000'],
            'verified' => ['nullable', 'boolean'],
            'deal' => ['nullable', 'boolean'],
            'sort' => ['nullable', Rule::in(self::SORTS)],
            'page' => ['nullable', 'integer', 'between:1,1000'],
            'per_page' => ['nullable', 'integer', 'between:1,'.self::PER_PAGE],
        ]);

        $query = Unit::query()->listed()->with(UnitCardResource::WITH);
        if ($lists['type'] !== []) {
            $query->whereIn('main_type', $lists['type']);
        }
        if ($lists['area'] !== []) {
            $query->whereIn('area_id', array_values(array_unique(array_merge(...array_map(self::areaAndBelow(...), $lists['area'])))));
        }
        if ($lists['compound'] !== []) {
            $query->whereHas('compound', fn (Builder $q) => $q->whereIn('slug', $lists['compound']));
        }
        if ($lists['developer'] !== []) {
            $query->whereHas('developer', fn (Builder $q) => $q->whereIn('slug', $lists['developer']));
        }
        if ($lists['bedrooms'] !== []) {
            // The top choice means "that many or more".
            $exact = array_map('intval', $lists['bedrooms']);
            $query->where(function (Builder $q) use ($exact): void {
                $q->whereIn('bedrooms', $exact);
                if (in_array(self::BEDROOMS_TOP, $exact, true)) {
                    $q->orWhere('bedrooms', '>=', self::BEDROOMS_TOP);
                }
            });
        }
        if ($lists['delivery'] !== []) {
            // A year (when the developer delivers) or a state (ready, under construction).
            $years = array_map('intval', array_filter($lists['delivery'], 'ctype_digit'));
            $states = array_values(array_filter($lists['delivery'], fn ($v) => ! ctype_digit($v)));
            $query->where(function (Builder $q) use ($years, $states): void {
                if ($years !== []) {
                    $q->orWhereIn('delivery_year', $years);
                }
                if ($states !== []) {
                    $q->orWhereIn('delivery_status', $states);
                }
            });
        }
        if ($request->filled('owner_min')) {
            $query->whereRaw('('.UnitFacts::OWNER_FROM_SQL.') >= ?', [$request->integer('owner_min')]);
        }
        if ($request->filled('owner_max')) {
            $query->whereRaw('('.UnitFacts::OWNER_FROM_SQL.') <= ?', [$request->integer('owner_max')]);
        }
        if ($request->filled('installment_min')) {
            // A lower bound asks for units still paying installments, so a fully paid unit does not fit.
            $query->where('installment_amount', '>=', $request->integer('installment_min'));
        }
        if ($request->filled('installment_max')) {
            // A fully paid unit has no installment and always fits.
            $max = $request->integer('installment_max');
            $query->where(fn (Builder $q) => $q->whereNull('installment_amount')->orWhere('installment_amount', '<=', $max));
        }
        if ($request->filled('total_min')) {
            $query->where('total_price', '>=', $request->integer('total_min'));
        }
        if ($request->filled('total_max')) {
            $query->where('total_price', '<=', $request->integer('total_max'));
        }
        if ($request->boolean('verified')) {
            $query->whereNotNull('verified_at');
        }
        if ($request->boolean('deal')) {
            $query->where('deal_tag', true);
        }

        match ($request->filled('sort') ? $request->string('sort')->toString() : 'default') {
            'owner_low' => $query->orderByRaw(UnitFacts::OWNER_FROM_SQL.' asc')->orderByDesc('id'),
            'installment_low' => $query->orderByRaw('installment_amount IS NULL, installment_amount asc')->orderByDesc('id'),
            'newest' => $query->orderByDesc('published_at')->orderByDesc('id'),
            default => $query->defaultOrder(),
        };

        $perPage = $request->filled('per_page') ? $request->integer('per_page') : self::PER_PAGE;
        $page = $query->paginate($perPage);

        return response()->json([
            'data' => UnitCardResource::collection($page->getCollection())->resolve($request),
            'meta' => [
                'page' => $page->currentPage(),
                'last_page' => $page->lastPage(),
                'per_page' => $page->perPage(),
                'total' => $page->total(),
            ],
        ]);
    }

    /**
     * What the listed units cover (review round 2026-12-05): the counts behind the home page's figures and the
     * opportunities filters. Counted from the listed units only; nothing is estimated. Place counts roll up, so a
     * governorate counts the units of its areas and their districts.
     */
    public function facets(): JsonResponse
    {
        $locale = app()->getLocale();
        $units = Unit::query()->listed()
            ->get(['id', 'main_type', 'area_id', 'compound_id', 'developer_id', 'bedrooms', 'delivery_year', 'delivery_status', 'verified_at', 'deal_tag']);

        /** @param iterable<mixed> $values */
        $count = static function (iterable $values): array {
            /** @var array<string, int> $out */
            $out = [];
            foreach ($values as $value) {
                if (is_int($value) || (is_string($value) && $value !== '')) {
                    $out[(string) $value] = ($out[(string) $value] ?? 0) + 1;
                }
            }
            ksort($out, SORT_NATURAL);

            return $out;
        };

        // Places: each unit's own place and every level above it.
        $areas = Area::query()->get(['id', 'parent_id', 'slug'])->keyBy('id');
        $places = [];
        foreach ($units as $unit) {
            $id = $unit->area_id;
            for ($depth = 0; $id !== null && $depth < 3; $depth++) {
                $area = $areas->get($id);
                if (! $area instanceof Area) {
                    break;
                }
                $places[$area->slug] = ($places[$area->slug] ?? 0) + 1;
                $id = $area->parent_id;
            }
        }

        $named = static function (string $model, array $counts) use ($locale): array {
            if ($counts === []) {
                return [];
            }
            /** @var class-string<Compound|Developer> $model */
            $rows = $model::query()->whereIn('id', array_keys($counts))->where('is_active', true)->get();
            $out = [];
            foreach ($rows as $row) {
                $out[] = ['slug' => $row->slug, 'name' => $row->nameFor($locale), 'count' => $counts[(string) $row->id]];
            }
            usort($out, static fn (array $a, array $b): int => $b['count'] <=> $a['count'] ?: strcmp($a['name'], $b['name']));

            return $out;
        };

        // The areas covered: the middle level (an area under a governorate), never its districts twice.
        $areaSlugs = $areas->filter(static fn (Area $a): bool => $a->parent_id !== null && $areas->get($a->parent_id)?->parent_id === null)
            ->map(static fn (Area $a): string => $a->slug)->values()->all();
        $placesWithUnits = array_intersect_key($places, array_flip($areaSlugs));
        $compounds = $named(Compound::class, $count($units->pluck('compound_id')));

        return response()->json(['data' => [
            'total' => $units->count(),
            'verified' => $units->whereNotNull('verified_at')->count(),
            'deal' => $units->where('deal_tag', true)->count(),
            'types' => $count($units->map(static fn (Unit $u): ?string => $u->main_type?->value)),
            'places' => $places,
            'place_count' => count($placesWithUnits),
            'compounds' => $compounds,
            'developers' => $named(Developer::class, $count($units->pluck('developer_id'))),
            'bedrooms' => $count($units->pluck('bedrooms')),
            'delivery_years' => $count($units->pluck('delivery_year')),
            'delivery_statuses' => $count($units->map(static fn (Unit $u): ?string => $u->delivery_status?->value)),
        ]]);
    }

    public function show(string $code): UnitResource
    {
        $unit = Unit::query()
            ->where('code', strtoupper($code))
            ->public()
            ->with(UnitResource::WITH)
            ->firstOrFail();

        return new UnitResource($unit);
    }

    /**
     * A list filter's values: comma-separated text or a repeated parameter, trimmed, empty values and repeats dropped.
     *
     * @return list<string>
     */
    private static function listOf(mixed $value): array
    {
        $parts = [];
        foreach (is_array($value) ? $value : [$value] as $item) {
            if (is_string($item) || is_int($item)) {
                foreach (explode(',', (string) $item) as $part) {
                    $part = trim($part);
                    if ($part !== '') {
                        $parts[] = $part;
                    }
                }
            }
        }

        return array_values(array_unique($parts));
    }

    /**
     * The delivery choices: the delivery states and the years from this year back 3 and on 12.
     *
     * @return list<string>
     */
    private static function deliveryChoices(): array
    {
        $year = (int) now('Africa/Cairo')->format('Y');

        return [...array_map(fn (DeliveryStatus $s) => $s->value, DeliveryStatus::cases()), ...array_map('strval', range($year - 3, $year + 12))];
    }

    /**
     * The area and every level under it: a governorate takes its areas and their districts, an area its districts.
     *
     * @return list<int>
     */
    public static function areaAndBelow(string $slug): array
    {
        $area = Area::query()->where('slug', $slug)->first(['id']);
        if (! $area instanceof Area) {
            return [];
        }
        $ids = [$area->id];
        $level = [$area->id];
        for ($depth = 0; $depth < 2 && $level !== []; $depth++) {
            $level = [];
            foreach (Area::query()->whereIn('parent_id', $ids)->whereNotIn('id', $ids)->get(['id']) as $child) {
                $level[] = $child->id;
            }
            $ids = [...$ids, ...$level];
        }

        return $ids;
    }
}
