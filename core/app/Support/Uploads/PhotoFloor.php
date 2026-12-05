<?php

namespace App\Support\Uploads;

use App\Enums\PhotoKind;
use App\Models\UnitPhoto;
use GdImage;
use Illuminate\Database\Eloquent\Builder;

/**
 * The photo floor of the redesign (PLAN 2.11, boards of 2026-11-29): a listing photo should be at least 1200 x 675
 * (long side x short side, so a portrait photo counts the same) and not too dark (mean brightness at least 18%).
 * The short side is a 16:9 photo at the 1200 px long side (Q37 closed 2026-12-05, D232; it was 900): every usual
 * shape (4:3, 3:2, 16:9, square, portrait) passes exactly when its long side reaches 1200, so phone photos and photos
 * sent through WhatsApp (1280 x 720, 1600 x 900, 1600 x 1200) are published, and only strips wider than 16:9 are
 * caught by the short side.
 * Below the floor a photo is still accepted, and marked for the seller on the photo step and for the team in review
 * ("دقّة ضعيفة", "إضاءة ضعيفة"), but it is not published (Michael, 2026-11-30, Q33): the publisher makes no public copy
 * of it and the public relations (Unit::visiblePhotos, Unit::coverPhoto) leave it out, so the unit shows its other
 * photos, or the drawn plate when none is left, until the owner sends new ones. Floor plans are drawings and are never
 * marked. The upload limits that refuse a photo (photo_min_px and the size caps) are unchanged.
 */
final class PhotoFloor
{
    public const MIN_LONG = 1200;

    public const MIN_SHORT = 675;

    public const LIGHT_MIN = 18;

    /** The image is measured on a copy this many pixels on the long side: enough for a mean, and cheap. */
    private const SAMPLE = 64;

    /**
     * The marks a photo carries: "resolution" (smaller than the floor), "light" (too dark). A photo not measured yet
     * (light_pct null, before photos:measure-light) is judged by its size only.
     *
     * @return list<'resolution'|'light'>
     */
    public static function flags(UnitPhoto $photo): array
    {
        if ($photo->kind !== PhotoKind::Photo) {
            return [];
        }
        $flags = [];
        $long = max($photo->width, $photo->height);
        $short = min($photo->width, $photo->height);
        if ($long < self::MIN_LONG || $short < self::MIN_SHORT) {
            $flags[] = 'resolution';
        }
        $light = $photo->light_pct;
        if (is_int($light) && $light < self::LIGHT_MIN) {
            $flags[] = 'light';
        }

        return $flags;
    }

    /** True when the photo may be published: a floor plan, or a listing photo with no mark. */
    public static function meets(UnitPhoto $photo): bool
    {
        return self::flags($photo) === [];
    }

    /**
     * The same rule as meets(), as a query condition on unit_photos, for the public relations. Plain comparisons only
     * (no GREATEST or LEAST), so it reads the same on every database.
     *
     * @template TModel of \Illuminate\Database\Eloquent\Model
     *
     * @param  Builder<TModel>  $query
     */
    public static function constrain(Builder $query): void
    {
        $query->where(static function (Builder $q): void {
            $q->where('kind', '!=', PhotoKind::Photo->value)->orWhere(static function (Builder $photo): void {
                $photo->where(static function (Builder $size): void {
                    $size->where(static function (Builder $landscape): void {
                        $landscape->whereColumn('width', '>=', 'height')->where('width', '>=', self::MIN_LONG)->where('height', '>=', self::MIN_SHORT);
                    })->orWhere(static function (Builder $portrait): void {
                        $portrait->whereColumn('height', '>', 'width')->where('height', '>=', self::MIN_LONG)->where('width', '>=', self::MIN_SHORT);
                    });
                })->where(static function (Builder $light): void {
                    $light->whereNull('light_pct')->orWhere('light_pct', '>=', self::LIGHT_MIN);
                });
            });
        });
    }

    /**
     * Mean brightness of an already decoded image, 0 to 100 (luma of the encoded values, Rec. 709 weights), read on a
     * small copy. The image passed in is not changed.
     */
    public static function light(GdImage $image): int
    {
        $width = imagesx($image);
        $height = imagesy($image);
        $scale = min(1, self::SAMPLE / max($width, $height));
        $w = max(1, (int) round($width * $scale));
        $h = max(1, (int) round($height * $scale));
        $sample = imagecreatetruecolor($w, $h);
        if (! $sample instanceof GdImage) {
            return 50;
        }
        imagecopyresampled($sample, $image, 0, 0, 0, 0, $w, $h, $width, $height);

        $sum = 0.0;
        for ($y = 0; $y < $h; $y++) {
            for ($x = 0; $x < $w; $x++) {
                $rgb = imagecolorat($sample, $x, $y);
                if (! is_int($rgb)) {
                    continue;
                }
                $sum += 0.2126 * (($rgb >> 16) & 0xFF) + 0.7152 * (($rgb >> 8) & 0xFF) + 0.0722 * ($rgb & 0xFF);
            }
        }

        return (int) max(0, min(100, round($sum / ($w * $h) / 255 * 100)));
    }

    /** The same measure from stored WebP bytes (photos uploaded before the floor existed); null if unreadable. */
    public static function lightOfBytes(string $bytes): ?int
    {
        $image = @imagecreatefromstring($bytes);

        return $image instanceof GdImage ? self::light($image) : null;
    }
}
