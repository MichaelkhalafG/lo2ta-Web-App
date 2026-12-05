<?php

use App\Enums\PhotoKind;
use App\Models\Unit;
use App\Models\UnitPhoto;
use App\Models\User;
use App\Support\Uploads\PhotoFloor;
use App\Support\Uploads\PhotoPublisher;
use App\Support\Uploads\UploadService;
use Illuminate\Support\Facades\Storage;

/*
| The photo floor of the redesign (PLAN 2.11, D232): at least 1200 x 675 and a mean brightness of at least 18%. Below it a
| photo is accepted and marked for the seller and the team, but not published (Q33, Michael 2026-11-30): the unit shows
| its other photos, or the drawn plate when none is left.
*/

beforeEach(function () {
    Storage::fake(UploadService::PRIVATE_DISK);
    Storage::fake(UploadService::PUBLIC_DISK);
    $this->seller = User::factory()->create();
    $this->unit = newDraft($this->seller);
    $this->h = sellerHeaders($this->seller);
});

/** A plain JPEG of one grey level, 0 to 255. */
function greyImage(int $width, int $height, int $level): string
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, (int) imagecolorallocate($image, $level, $level, $level));
    ob_start();
    imagejpeg($image, null, 90);

    return (string) ob_get_clean();
}

it('measures the brightness at upload and marks a small or too dark photo for the seller, without refusing it', function () {
    photoUpload($this->unit, $this->h, upload('fine.jpg', greyImage(1600, 1200, 128)))->assertCreated();
    photoUpload($this->unit, $this->h, upload('dark.jpg', greyImage(1600, 1200, 20)))->assertCreated();
    photoUpload($this->unit, $this->h, upload('small.jpg', greyImage(1000, 750, 128)))->assertCreated();
    $answer = photoUpload($this->unit, $this->h, upload('portrait.jpg', greyImage(900, 1200, 250)))->assertCreated();

    $photos = UnitPhoto::query()->orderBy('id')->get();
    expect($photos->pluck('light_pct')->all())->toBe([50, 8, 50, 98]);

    // The seller's own answer carries the marks (a bright photo is not marked); the order is the upload order.
    expect(collect($answer->json('data.photos'))->pluck('floor')->all())->toBe([[], ['light'], ['resolution'], []]);
});

it('publishes the usual phone and WhatsApp sizes and marks only small photos and strips wider than 16:9', function () {
    $photo = fn (int $w, int $h): UnitPhoto => new UnitPhoto(['kind' => PhotoKind::Photo, 'width' => $w, 'height' => $h, 'light_pct' => 50]);

    // WhatsApp's compressed sizes (16:9 and 4:3), a 3:2 export, a 16:9 portrait and the exact corner all pass.
    foreach ([[1280, 720], [1600, 900], [1600, 1200], [1280, 854], [900, 1600], [1200, 675]] as [$w, $h]) {
        expect(PhotoFloor::flags($photo($w, $h)))->toBe([], "{$w} x {$h}");
    }
    // Under 1200 on the long side, or a strip wider than 16:9, is marked.
    foreach ([[1100, 825], [1024, 768], [1600, 600], [674, 1200]] as [$w, $h]) {
        expect(PhotoFloor::flags($photo($w, $h)))->toBe(['resolution'], "{$w} x {$h}");
    }
});

it('never marks a floor plan, and a portrait photo meets the floor by its long and short sides', function () {
    $unit = Unit::factory()->create();
    $plan = new UnitPhoto(['kind' => PhotoKind::FloorPlan, 'width' => 400, 'height' => 300, 'light_pct' => 99]);
    $portrait = new UnitPhoto(['kind' => PhotoKind::Photo, 'width' => 900, 'height' => 1200, 'light_pct' => 50]);
    $unmeasured = new UnitPhoto(['kind' => PhotoKind::Photo, 'width' => 2000, 'height' => 1500, 'light_pct' => null]);

    expect(PhotoFloor::flags($plan))->toBe([])
        ->and(PhotoFloor::flags($portrait))->toBe([])
        ->and(PhotoFloor::flags($unmeasured))->toBe([])
        ->and($unit->exists)->toBeTrue();
});

it('measures older photos once with photos:measure-light, and the dry run writes nothing', function () {
    photoUpload($this->unit, $this->h, upload('a.jpg', greyImage(1600, 1200, 200)))->assertCreated();
    $photo = UnitPhoto::query()->sole();
    $photo->forceFill(['light_pct' => null])->save();

    $this->artisan('photos:measure-light', ['--dry-run' => true])->expectsOutput('would measure 1 photos')->assertSuccessful();
    expect($photo->fresh()?->light_pct)->toBeNull();

    $this->artisan('photos:measure-light')->expectsOutput('measured 1 photos of 1, 0 below the floor taken off the site')->assertSuccessful();
    expect($photo->fresh()?->light_pct)->toBe(78);
    $this->artisan('photos:measure-light')->expectsOutput('measured 0 photos of 0, 0 below the floor taken off the site')->assertSuccessful();
});

/** A stored listing photo of a published unit, with a public copy unless it is below the floor. */
function floorPhoto(Unit $unit, int $sort, int $width, int $height, ?int $light, string $level = '128'): UnitPhoto
{
    $path = 'photos/'.$sort.'-'.$level.'.webp';
    $image = imagecreatetruecolor(16, 12);
    ob_start();
    imagewebp($image, null, 80);
    Storage::disk(UploadService::PRIVATE_DISK)->put($path, (string) ob_get_clean());
    $photo = $unit->photos()->create([
        'kind' => PhotoKind::Photo, 'path' => $path, 'sort' => $sort, 'width' => $width, 'height' => $height, 'bytes' => 10, 'light_pct' => $light,
    ]);
    app(PhotoPublisher::class)->publish($photo);

    return $photo->refresh();
}

it('does not publish a photo below the floor: the unit shows its other photos and the card the first good one', function () {
    $unit = Unit::factory()->published()->create();
    $small = floorPhoto($unit, 1, 1000, 750, 50);
    $good = floorPhoto($unit, 2, 1600, 1200, 50);
    $dark = floorPhoto($unit, 3, 1600, 1200, 10);
    $unmeasured = floorPhoto($unit, 4, 1200, 1600, null);

    expect($small->public_path)->toBeNull()
        ->and($dark->public_path)->toBeNull()
        ->and($good->public_path)->toBeString()
        ->and($unmeasured->public_path)->toBeString();

    $photos = $this->getJson('/api/v1/units/'.$unit->code, apiHeaders())->assertOk()->json('data.photos');
    expect($photos)->toHaveCount(2)
        ->and($photos[0]['src'])->toEndWith((string) $good->public_path)
        ->and($photos[1]['src'])->toEndWith((string) $unmeasured->public_path);

    $card = collect($this->getJson('/api/v1/units', apiHeaders())->assertOk()->json('data'))->firstWhere('code', $unit->code);
    expect($card['cover']['src'])->toEndWith((string) ($good->public_card_path ?? $good->public_path));

    // A public copy made before the photo was measured is not shown either (the relations apply the same floor).
    $dark->forceFill(['public_path' => 'units/old-dark.webp'])->save();
    expect($this->getJson('/api/v1/units/'.$unit->code, apiHeaders())->json('data.photos'))->toHaveCount(2);
});

it('shows the drawn plate when no photo meets the floor, and the seller sees no cover on a weak photo', function () {
    $unit = Unit::factory()->published()->for($this->seller, 'seller')->create();
    floorPhoto($unit, 1, 1000, 750, 50);
    floorPhoto($unit, 2, 1600, 1200, 5);

    expect($this->getJson('/api/v1/units/'.$unit->code, apiHeaders())->json('data.photos'))->toBe([]);
    $card = collect($this->getJson('/api/v1/units', apiHeaders())->json('data'))->firstWhere('code', $unit->code);
    expect($card['cover'])->toBeNull();

    $mine = $this->getJson('/api/v1/me/units/'.$unit->public_id, $this->h)->assertOk()->json('data.photos');
    expect(collect($mine)->pluck('is_cover')->all())->toBe([false, false])
        ->and(collect($mine)->pluck('floor')->all())->toBe([['resolution'], ['light']]);
});

it('takes a published photo off the site when measuring finds it too dark', function () {
    $unit = Unit::factory()->published()->create();
    $path = 'photos/dark.webp';
    $webp = (function (): string {
        $image = imagecreatetruecolor(1600, 1200);
        imagefill($image, 0, 0, (int) imagecolorallocate($image, 15, 15, 15));
        ob_start();
        imagewebp($image, null, 80);

        return (string) ob_get_clean();
    })();
    Storage::disk(UploadService::PRIVATE_DISK)->put($path, $webp);
    $photo = $unit->photos()->create(['kind' => PhotoKind::Photo, 'path' => $path, 'sort' => 1, 'width' => 1600, 'height' => 1200, 'bytes' => strlen($webp)]);
    app(PhotoPublisher::class)->publish($photo);
    $public = (string) $photo->refresh()->public_path;
    Storage::disk(UploadService::PUBLIC_DISK)->assertExists($public);

    $this->artisan('photos:measure-light')->expectsOutput('measured 1 photos of 1, 1 below the floor taken off the site')->assertSuccessful();

    expect($photo->fresh()?->public_path)->toBeNull();
    Storage::disk(UploadService::PUBLIC_DISK)->assertMissing($public);
});
