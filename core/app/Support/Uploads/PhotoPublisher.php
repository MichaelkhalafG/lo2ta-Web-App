<?php

namespace App\Support\Uploads;

use App\Models\UnitPhoto;
use Illuminate\Support\Facades\Storage;

/**
 * The only way a photo becomes public (PLAN 2.2.15): a copy of the private WebP under a NEW random name on the public
 * disk, and a narrower copy for cards and thumbnails under another new name (phase 8.5, PLAN 5.3 point 3). Publishing
 * a unit calls publish() for each photo that is not hidden; hiding a photo calls withdraw(), which deletes both public
 * copies, so an old link stops working at once. A listing photo below the photo floor gets no public copy (PhotoFloor,
 * Q33): it waits for the owner's new photos.
 */
final class PhotoPublisher
{
    /** Cards and thumbnails show a photo at most about 400 px wide: 800 px is sharp on a 2x screen. */
    public const CARD_WIDTH = 800;

    public function publish(UnitPhoto $photo): void
    {
        if ($photo->is_hidden || is_string($photo->public_path) || ! PhotoFloor::meets($photo)) {
            return;
        }
        $bytes = Storage::disk(UploadService::PRIVATE_DISK)->get($photo->path);
        if (! is_string($bytes)) {
            return;
        }
        $public = UploadService::randomName('units', 'webp');
        Storage::disk(UploadService::PUBLIC_DISK)->put($public, $bytes);
        $photo->forceFill(['public_path' => $public, ...$this->cardCopy($bytes)])->save();
    }

    /** The narrower copy of a photo already public without one (photos published before phase 8.5). */
    public function addCardCopy(UnitPhoto $photo): bool
    {
        if (! is_string($photo->public_path) || is_string($photo->public_card_path)) {
            return false;
        }
        $bytes = Storage::disk(UploadService::PUBLIC_DISK)->get($photo->public_path);
        if (! is_string($bytes)) {
            return false;
        }
        $photo->forceFill($this->cardCopy($bytes))->save();

        return true;
    }

    public function withdraw(UnitPhoto $photo): void
    {
        foreach ([$photo->public_path, $photo->public_card_path] as $path) {
            if (is_string($path)) {
                Storage::disk(UploadService::PUBLIC_DISK)->delete($path);
            }
        }
        if (is_string($photo->public_path) || is_string($photo->public_card_path)) {
            $photo->forceFill(['public_path' => null, 'public_card_path' => null, 'card_width' => null, 'card_height' => null])->save();
        }
    }

    /**
     * @return array{public_card_path: string, card_width: int, card_height: int}
     */
    private function cardCopy(string $webp): array
    {
        $card = ImageSanitizer::narrower($webp, self::CARD_WIDTH);
        $path = UploadService::randomName('units', 'webp');
        Storage::disk(UploadService::PUBLIC_DISK)->put($path, $card['bytes']);

        return ['public_card_path' => $path, 'card_width' => $card['width'], 'card_height' => $card['height']];
    }
}
