<?php

namespace App\Console\Commands;

use App\Enums\PhotoKind;
use App\Models\UnitPhoto;
use App\Support\Activity\ActivityLogger;
use App\Support\Uploads\PhotoFloor;
use App\Support\Uploads\PhotoPublisher;
use App\Support\Uploads\UploadService;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;

/**
 * The photo floor (PLAN 2.11): the brightness of every listing photo uploaded before it was measured at upload. It
 * reads the private, already sanitized WebP and writes `light_pct`; a photo that turns out too dark loses its public
 * copies (it is not published below the floor, Q33). Safe to run again: a measured photo is left alone. One log line
 * per run with the counts. --dry-run counts only and writes nothing.
 */
class PhotoMeasureLight extends Command
{
    protected $signature = 'photos:measure-light {--dry-run : count only, write nothing}';

    protected $description = 'Measure the brightness of listing photos uploaded before the photo floor (redesign 2026-11-30)';

    public function handle(ActivityLogger $log, PhotoPublisher $publisher): int
    {
        $query = UnitPhoto::query()->where('kind', PhotoKind::Photo->value)->whereNull('light_pct')->orderBy('id');
        $count = (clone $query)->count();
        if ($this->option('dry-run')) {
            $this->line("would measure {$count} photos");

            return self::SUCCESS;
        }
        $done = 0;
        $withdrawn = 0;
        foreach ($query->lazyById(50) as $photo) {
            $bytes = Storage::disk(UploadService::PRIVATE_DISK)->get($photo->path);
            $light = is_string($bytes) ? PhotoFloor::lightOfBytes($bytes) : null;
            if ($light !== null) {
                $photo->forceFill(['light_pct' => $light])->save();
                $done++;
                if (is_string($photo->public_path) && ! PhotoFloor::meets($photo)) {
                    $publisher->withdraw($photo);
                    $withdrawn++;
                }
            }
        }
        if ($done > 0) {
            $log->record('photos.measure_light', null, null, ['measured' => $done, 'withdrawn' => $withdrawn]);
        }
        $this->line("measured {$done} photos of {$count}, {$withdrawn} below the floor taken off the site");

        return self::SUCCESS;
    }
}
