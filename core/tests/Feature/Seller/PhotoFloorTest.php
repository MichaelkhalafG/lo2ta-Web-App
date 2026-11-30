<?php

use App\Enums\PhotoKind;
use App\Models\Unit;
use App\Models\UnitPhoto;
use App\Models\User;
use App\Support\Uploads\PhotoFloor;
use App\Support\Uploads\UploadService;
use Illuminate\Support\Facades\Storage;

/*
| The photo floor of the redesign (PLAN 2.11): at least 1200 x 900 and a mean brightness from 18% to 85%. Below it a
| photo is only marked, for the seller and the team; it is still accepted and published.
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

it('measures the brightness at upload and marks a small or badly lit photo for the seller, without refusing it', function () {
    photoUpload($this->unit, $this->h, upload('fine.jpg', greyImage(1600, 1200, 128)))->assertCreated();
    photoUpload($this->unit, $this->h, upload('dark.jpg', greyImage(1600, 1200, 20)))->assertCreated();
    photoUpload($this->unit, $this->h, upload('small.jpg', greyImage(1000, 750, 128)))->assertCreated();
    $answer = photoUpload($this->unit, $this->h, upload('portrait.jpg', greyImage(900, 1200, 250)))->assertCreated();

    $photos = UnitPhoto::query()->orderBy('id')->get();
    expect($photos->pluck('light_pct')->all())->toBe([50, 8, 50, 98]);

    // The seller's own answer carries the marks; the order is the upload order.
    expect(collect($answer->json('data.photos'))->pluck('floor')->all())->toBe([[], ['light'], ['resolution'], ['light']]);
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

    $this->artisan('photos:measure-light')->expectsOutput('measured 1 photos of 1')->assertSuccessful();
    expect($photo->fresh()?->light_pct)->toBe(78);
    $this->artisan('photos:measure-light')->expectsOutput('measured 0 photos of 0')->assertSuccessful();
});
