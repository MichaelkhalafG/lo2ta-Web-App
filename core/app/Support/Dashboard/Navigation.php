<?php

namespace App\Support\Dashboard;

use App\Models\AdminUser;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

/**
 * The dashboard sidebar (PLAN 1.3), built on the server so each role sees only its screens (PLAN 2.4: the reviewer
 * has no settings, site texts, staff, commissions or activity log). Every item has a route: a screen joins the
 * sidebar when it exists (Michael 2026-11-29: Features and Settings left out until they are built).
 *
 * @phpstan-type NavItem array{key: string, label: string, icon: string, href: string, active: bool, badge: int|null}
 * @phpstan-type NavGroup array{key: string, label: string, items: list<NavItem>}
 */
final class Navigation
{
    /**
     * [group => [[key, icon, route name, ability or null], …]]
     *
     * @var array<string, list<array{0: string, 1: string, 2: string, 3: string|null}>>
     */
    private const GROUPS = [
        'home' => [
            ['overview', 'LayoutDashboard', 'dashboard.home', null],
        ],
        'units' => [
            ['review_queue', 'ClipboardCheck', 'dashboard.units', 'review-units'],
            ['pending_changes', 'History', 'dashboard.changes', 'review-units'],
            ['duplicates', 'Copy', 'dashboard.duplicates', 'review-units'],
        ],
        'people' => [
            ['users', 'Users', 'dashboard.people', 'work-clients'],
            ['budgets', 'Wallet', 'dashboard.budgets', 'work-clients'],
        ],
        'deals' => [
            ['matching', 'Handshake', 'dashboard.matching', 'work-clients'],
            ['deals', 'Handshake', 'dashboard.deals', 'work-clients'],
            ['commissions', 'Percent', 'dashboard.commissions', 'manage-commissions'],
        ],
        'inbox' => [
            ['unit_requests', 'Inbox', 'dashboard.requests', 'work-clients'],
            ['partnership_requests', 'Mail', 'dashboard.inbox.partnership', 'work-clients'],
            ['contact_messages', 'Mail', 'dashboard.inbox.contact', 'work-clients'],
        ],
        'lists' => [
            ['compounds', 'Building2', 'dashboard.lists.compounds', 'review-units'],
            ['developers', 'Building2', 'dashboard.lists.developers', 'review-units'],
            ['areas', 'MapPin', 'dashboard.lists.areas', 'review-units'],
        ],
        'content' => [
            ['reports', 'FileText', 'dashboard.indicators', 'manage-settings'],
            ['calculator', 'Calculator', 'dashboard.calculator', 'manage-settings'],
            ['site_texts', 'FileText', 'dashboard.site_texts', 'manage-site-texts'],
        ],
        'admin' => [
            ['staff', 'ShieldCheck', 'dashboard.staff', 'manage-admins'],
            ['activity', 'History', 'dashboard.activity', 'view-activity'],
        ],
    ];

    /**
     * @return list<NavGroup>
     */
    public static function for(AdminUser $admin, Request $request): array
    {
        $current = $request->route()?->getName();
        $groups = [];

        foreach (self::GROUPS as $group => $items) {
            $out = [];
            foreach ($items as [$key, $icon, $route, $ability]) {
                if ($ability !== null && ! Gate::forUser($admin)->allows($ability)) {
                    continue;
                }
                $out[] = [
                    'key' => $key,
                    'label' => Text::get("nav_items.{$key}"),
                    'icon' => $icon,
                    'href' => route($route, [], false),
                    'active' => $current === $route || str_starts_with((string) $current, $route.'.'),
                    'badge' => null,
                ];
            }
            if ($out !== []) {
                $groups[] = ['key' => $group, 'label' => Text::get("nav_groups.{$group}"), 'items' => $out];
            }
        }

        return $groups;
    }
}
