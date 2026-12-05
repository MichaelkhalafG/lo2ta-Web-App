import { usePage } from '@inertiajs/react';

import { cn } from '@/lib/utils';

/**
 * The client's logo (2026-12-04, redrawn as vector: public/brand), the version for dark backgrounds: the full logo in
 * the dashboard's language (the Arabic logo, or the English "Lokta" one), or the house mark alone when the sidebar
 * is collapsed. The name in text stays the site name.
 */
export function Wordmark({ compact = false, className }: { compact?: boolean; className?: string }) {
    const { locale, siteName } = usePage().props as { locale?: string; siteName?: string };
    const en = locale === 'en';
    const src = compact ? '/brand/lokta-icon-dark.svg' : `/brand/lokta-logo-${en ? 'en' : 'ar'}-dark.svg`;
    const size = compact ? { width: 768, height: 359 } : { width: 1056, height: 664 };

    return <img src={src} alt={siteName ?? (en ? 'Lokta' : 'لقطه')} width={size.width} height={size.height} className={cn('block w-auto', compact ? 'h-5' : 'h-11', className)} />;
}
