<?php

namespace App\Support\Uploads;

use App\Enums\PhotoKind;
use App\Models\UnitPhoto;
use GdImage;

/**
 * The photo floor of the redesign (PLAN 2.11, boards of 2026-11-29): a listing photo should be at least 1200 x 900
 * (long side x short side, so a portrait photo counts the same) and neither too dark nor too bright (mean brightness
 * from 18% to 85%). Below the floor a photo is still accepted and still published: it is only marked, for the seller
 * on the photo step and for the team in review ("دقّة ضعيفة", "إضاءة ضعيفة"). Floor plans are drawings and are never
 * marked. The upload limits that refuse a photo (photo_min_px and the size caps) are unchanged.
 */
final class PhotoFloor
{
    public const MIN_LONG = 1200;

    public const MIN_SHORT = 900;

    public const LIGHT_MIN = 18;

    public const LIGHT_MAX = 85;

    /** The image is measured on a copy this many pixels on the long side: enough for a mean, and cheap. */
    private const SAMPLE = 64;

    /**
     * The marks a photo carries: "resolution" (smaller than the floor), "light" (too dark or too bright).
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
        if (is_int($light) && ($light < self::LIGHT_MIN || $light > self::LIGHT_MAX)) {
            $flags[] = 'light';
        }

        return $flags;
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
