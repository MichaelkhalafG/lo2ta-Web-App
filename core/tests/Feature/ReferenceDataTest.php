<?php

use App\Enums\AdminRole;
use App\Enums\DeclarationKind;
use App\Enums\DeliveryPreference;
use App\Enums\DeliveryStatus;
use App\Enums\DocumentStatus;
use App\Enums\DocumentType;
use App\Enums\FeatureGroup;
use App\Enums\Finishing;
use App\Enums\InstallmentFrequency;
use App\Enums\MailState;
use App\Enums\MainType;
use App\Enums\OverdueSettlement;
use App\Enums\PhotoKind;
use App\Enums\ReviewOutcome;
use App\Enums\SubType;
use App\Enums\TextSource;
use App\Enums\UnitState;
use App\Models\AdminUser;
use App\Models\Area;
use App\Models\Feature;
use App\Models\SiteText;
use Database\Seeders\ReferenceSeeder;
use Database\Seeders\SampleSeeder;

it('has the 25 approved sub-types mapped to the four main types', function () {
    $counts = collect(SubType::cases())->countBy(fn (SubType $s) => $s->mainType()->value)->all();

    expect(SubType::cases())->toHaveCount(25)
        ->and($counts)->toBe(['residential' => 13, 'commercial' => 6, 'administrative' => 2, 'land' => 4]);
});

it('hides the fields that do not apply (PLAN 2.2.3)', function () {
    expect(SubType::StandaloneVilla->hasFloor())->toBeFalse()
        ->and(SubType::IVilla->hasFloor())->toBeTrue()
        ->and(SubType::Shop->hasRooms())->toBeFalse()
        ->and(SubType::Studio->fixedBedrooms())->toBe(0)
        ->and(SubType::ResidentialLand->hasFinishing())->toBeFalse()
        ->and(SubType::RestaurantCafe->hasGarden())->toBeTrue()
        ->and(SubType::Penthouse->hasRoof())->toBeTrue()
        ->and(SubType::Penthouse->hasGarden())->toBeFalse();
});

it('labels every code of every enum in Arabic and English', function () {
    $enums = [UnitState::class, MainType::class, SubType::class, Finishing::class, DeliveryStatus::class,
        InstallmentFrequency::class, DocumentType::class, DocumentStatus::class, ReviewOutcome::class,
        DeclarationKind::class, PhotoKind::class, FeatureGroup::class, AdminRole::class, MailState::class,
        TextSource::class, OverdueSettlement::class, DeliveryPreference::class];

    foreach ($enums as $enum) {
        foreach ($enum::cases() as $case) {
            foreach (['ar', 'en'] as $locale) {
                expect($case->label($locale))->not->toStartWith('enums.', "{$enum}::{$case->name} has no {$locale} label");
            }
            expect($case->label('ar'))->not->toBe($case->label('en'));
        }
    }
});

it('seeds reference data add-only and leaves dashboard edits alone', function () {
    $this->seed(ReferenceSeeder::class);

    $governorates = Area::query()->whereNull('parent_id')->pluck('id');
    $areas = Area::query()->whereIn('parent_id', $governorates)->get();
    $districts = Area::query()->whereIn('parent_id', $areas->pluck('id'))->get();

    // Three levels (PLAN 3.3): the code sits on the area; governorates and districts have none.
    expect($governorates)->toHaveCount(10)
        ->and($areas)->toHaveCount(42)
        ->and($areas->whereNull('code'))->toHaveCount(0)
        ->and($districts)->toHaveCount(19)
        ->and($districts->whereNotNull('code'))->toHaveCount(0)
        ->and(Area::query()->whereIn('id', $governorates)->whereNotNull('code')->count())->toBe(0)
        ->and(Area::query()->count())->toBe(71)
        ->and(Feature::query()->count())->toBe(35)
        // K7: no placeholder left. The legal texts (PLAN 6 rows 6, 7, 8, 8a, 9, 10) and the FAQ pair that uses the
        // legal notes were approved by Eng. Enas (2026-12-04), so they are client texts now, like the About page
        // (Michael 2026-11-26) and the company facts the client sent; only the cookie paragraph awaits legal review;
        // every other text awaits the client's review.
        ->and(SiteText::query()->where('is_placeholder', true)->count())->toBe(0)
        ->and(SiteText::query()->where('source', TextSource::Placeholder->value)->count())->toBe(0)
        ->and(SiteText::query()->where('source', TextSource::Client->value)->orderBy('key')->pluck('key')->all())->toBe([
            'about.enas.body', 'about.enas.name', 'about.enas.role', 'about.enas.title', 'about.how', 'about.how_title',
            'about.intro', 'about.story', 'about.tawfik.body', 'about.tawfik.name', 'about.tawfik.role', 'about.tawfik.title',
            'buyer.fee_consent', 'calculator.disclaimer', 'company.address', 'company.founded', 'company.legal_name', 'company.phone_1',
            'company.phone_2', 'exit_report.disclaimer_text', 'faq.a10', 'faq.q10', 'legal.privacy.body',
            'legal.privacy.id_retention', 'legal.terms.body', 'seller.declaration.data_matches',
            'seller.declaration.owner_not_broker', 'seller.declaration.terms_privacy', 'seller.no_over.body',
            'seller.no_over.confirm', 'seller.no_over.title', 'seller.notice.owner_only',
        ])
        ->and(SiteText::query()->where('source', TextSource::LegalReview->value)->pluck('key')->all())->toBe(['legal.privacy.cookies'])
        // Eng. Enas's story in the feminine (Michael 2026-11-26).
        ->and(SiteText::query()->where('key', 'about.enas.body')->value('ar'))->toContain('كنت مؤمنة')->not->toContain('مؤمن إن')
        ->and(SiteText::query()->where('key', 'about.enas.role')->value('ar'))->toBe('الشريكة المحامية')
        ->and(SiteText::query()->where('key', 'home.trust.body')->value('ar'))->toContain('ومحامية تحوّلت إلى مستثمرة عقارية')
        // The home's partner captions and sub-labels are gone (review round 2026-12-05): the founders show by name.
        ->and(SiteText::query()->whereIn('key', ['home.trust.step1_sub', 'home.trust.partner_lawyer', 'home.trust.partner_architect'])->count())->toBe(0)
        // No text refers to Eng. Enas in the masculine (Michael 2026-11-26).
        ->and(SiteText::query()->where('ar', 'like', '%محامٍ%')->orWhere('ar', 'like', '%الشريك المحامي%')->orWhere('ar', 'like', '%المحامي الشريك%')->count())->toBe(0)
        // Only the cookie paragraph awaits legal review (asserted above with the client texts).
        // Nothing we wrote still says it is a placeholder.
        ->and(SiteText::query()->where('ar', 'like', '%نص مؤقت%')->orWhere('en', 'like', '%Placeholder%')->count())->toBe(0);

    Feature::query()->where('code', 'gym')->update(['name_en' => 'Fitness centre']);
    $this->seed(ReferenceSeeder::class);

    expect(Feature::query()->where('code', 'gym')->value('name_en'))->toBe('Fitness centre')
        ->and(Feature::query()->count())->toBe(35);
});

it('stores the site name and the Arabic seed texts with the right code points', function () {
    $this->seed(ReferenceSeeder::class);

    $label = SiteText::query()->where('key', 'seller.photos.project_image_label')->value('ar');
    expect($label)->toBe("\u{0635}\u{0648}\u{0631}\u{0629} \u{0645}\u{0646} \u{0627}\u{0644}\u{0645}\u{0634}\u{0631}\u{0648}\u{0639}")
        // The brand is spelled with ه, not ة (the client's decision, 2026-12-05).
        ->and(config('locales.supported.ar.site_name'))->toBe("\u{0644}\u{0642}\u{0637}\u{0647}");
});

it('refuses to seed sample data outside a scratch or test database', function () {
    $this->seed(ReferenceSeeder::class);
    $connection = config('database.default');
    config(["database.connections.{$connection}.database" => 'lo2ta_production']);

    expect(fn () => $this->seed(SampleSeeder::class))->toThrow(RuntimeException::class, 'STOP');
});

it('creates a staff account only with a typed password of 12 or more characters, with a letter and a number', function () {
    $this->seed(ReferenceSeeder::class);

    foreach (['short-1', 'a-long-enough-pass', '123456789012'] as $weak) {
        $this->artisan('admin:create', ['email' => 'boss@example.test', 'name' => 'Boss', '--role' => 'admin'])
            ->expectsQuestion('Password (at least 12 characters, with a letter and a number)', $weak)
            ->expectsQuestion('Password again', $weak)
            ->assertFailed();
    }
    expect(AdminUser::query()->where('email', 'boss@example.test')->exists())->toBeFalse();

    $this->artisan('admin:create', ['email' => 'boss@example.test', 'name' => 'Boss', '--role' => 'admin'])
        ->expectsQuestion('Password (at least 12 characters, with a letter and a number)', 'a-long-enough-pass-7')
        ->expectsQuestion('Password again', 'a-long-enough-pass-7')
        ->assertSuccessful();

    expect(AdminUser::query()->where('email', 'boss@example.test')->sole()->isAdmin())->toBeTrue();
});
