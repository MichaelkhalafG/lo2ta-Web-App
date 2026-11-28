<?php

namespace App\Console\Commands;

use App\Models\UnitPhoto;
use App\Support\Activity\ActivityLogger;
use App\Support\Uploads\PhotoPublisher;
use Illuminate\Console\Command;

/**
 * Phase 8.5: the narrower card copy for every public photo published before it existed (publishing makes it from now
 * on). Safe to run again: a photo that has one is left alone. One log line per run with the count. --dry-run counts
 * only and writes nothing.
 */
class PhotoCardCopies extends Command
{
    protected $signature = 'photos:card-copies {--dry-run : count only, write nothing}';

    protected $description = 'Make the card copy of public photos that have none (phase 8.5)';

    public function handle(PhotoPublisher $publisher, ActivityLogger $log): int
    {
        $query = UnitPhoto::query()->whereNotNull('public_path')->whereNull('public_card_path')->orderBy('id');
        $count = (clone $query)->count();
        if ($this->option('dry-run')) {
            $this->line("would make {$count} card copies");

            return self::SUCCESS;
        }
        $made = 0;
        foreach ($query->lazyById(50) as $photo) {
            if ($publisher->addCardCopy($photo)) {
                $made++;
            }
        }
        if ($made > 0) {
            $log->record('photos.card_copies', null, null, ['made' => $made]);
        }
        $this->line("made {$made} card copies of {$count}");

        return self::SUCCESS;
    }
}
