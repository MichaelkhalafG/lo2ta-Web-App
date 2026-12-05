<?php

namespace App\Console\Commands;

use App\Models\AdminUser;
use App\Models\BuyerBudget;
use App\Models\Compound;
use App\Models\ContactMessage;
use App\Models\Developer;
use App\Models\PartnershipRequest;
use App\Models\Unit;
use App\Models\UnitDocument;
use App\Models\UnitPhoto;
use App\Models\UnitRequest;
use App\Models\User;
use App\Support\Uploads\UploadService;
use Illuminate\Console\Command;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Storage;

/**
 * The launch check that the live site starts empty (Michael 2026-12-05): no test data, test photos or review logins
 * may reach production. Read-only. Run it on the host after the first deploy and before opening the site:
 * every line must read 0, and the command fails otherwise. What it looks for: invented accounts (e-mails on the
 * reserved example domains used by every local tool), the sample developers and compounds, any unit, photo, document,
 * request, budget or message (the real site starts with none), and any stored upload file.
 */
class LaunchCheckClean extends Command
{
    protected $signature = 'launch:check-clean';

    protected $description = 'Before opening the live site: fail if any test data, test photo or review login is present';

    /** The reserved domains (RFC 2606) every local tool and test uses for invented accounts. */
    private const INVENTED = ['%@example.test', '%@example.com', '%@example.org', '%@example.net', '%.test'];

    /**
     * How many accounts of the query use an invented e-mail address.
     *
     * @template TModel of User|AdminUser
     *
     * @param  Builder<TModel>  $query
     */
    private static function invented(Builder $query): int
    {
        return $query->where(static function (Builder $q): void {
            foreach (self::INVENTED as $pattern) {
                $q->orWhere('email', 'like', $pattern);
            }
        })->count();
    }

    public function handle(): int
    {
        $files = fn (string $disk, string $dir): int => count(Storage::disk($disk)->allFiles($dir));
        $checks = [
            'invented site accounts' => self::invented(User::query()),
            'invented staff accounts (review logins included)' => self::invented(AdminUser::query()),
            'sample developers' => Developer::query()->where('slug', 'like', 'sample-%')->count(),
            'sample compounds' => Compound::query()->where('slug', 'like', 'sample-%')->count(),
            'units' => Unit::query()->count(),
            'unit photos' => UnitPhoto::query()->count(),
            'unit documents' => UnitDocument::query()->count(),
            'unit requests' => UnitRequest::query()->count(),
            'buyer budgets' => BuyerBudget::query()->count(),
            'contact messages' => ContactMessage::query()->count(),
            'partnership requests' => PartnershipRequest::query()->count(),
            'stored photo and document files (private)' => $files(UploadService::PRIVATE_DISK, 'photos') + $files(UploadService::PRIVATE_DISK, 'documents'),
            'public photo files' => $files(UploadService::PUBLIC_DISK, 'units'),
        ];
        $dirty = 0;
        foreach ($checks as $what => $count) {
            $this->line(sprintf('%-48s %d', $what, $count));
            $dirty += $count;
        }
        if ($dirty > 0) {
            $this->error('NOT CLEAN: test data is present. Do not open the site.');

            return self::FAILURE;
        }
        $this->info('Clean: the live site starts empty.');

        return self::SUCCESS;
    }
}
