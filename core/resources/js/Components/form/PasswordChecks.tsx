import { Check, Circle, X } from 'lucide-react';

import { useT } from '@/lib/i18n';

/**
 * The live checks under a new password (review round 2026-12-05, note 17; Q41): the length core asks for, a letter
 * and a number, each met or not yet, and whether the confirmation matches. They mirror the server rule
 * (StaffPasswords::rule), so the checks never promise more or less than core enforces.
 */
export function PasswordChecks({ password, confirm, minLength }: { password: string; confirm: string; minLength: number }) {
    const t = useT();
    const rules = [
        { key: 'length', met: [...password].length >= minLength, text: t('password_checks.length', { min: minLength }) },
        { key: 'letter', met: /\p{L}/u.test(password), text: t('password_checks.letter') },
        { key: 'number', met: /\p{N}/u.test(password), text: t('password_checks.number') },
    ];
    const same = confirm === password;

    return (
        <div className="-mt-2 flex flex-col gap-1.5 text-sm" aria-live="polite">
            {rules.map((rule) => (
                <p key={rule.key} className={`flex items-center gap-1.5 ${rule.met ? 'text-success' : 'text-muted-foreground'}`}>
                    {rule.met ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Circle className="h-2 w-2" aria-hidden="true" />}
                    {rule.text}
                    <span className="sr-only">({t(rule.met ? 'password_checks.met' : 'password_checks.unmet')})</span>
                </p>
            ))}
            {confirm !== '' ? (
                <p className={`flex items-center gap-1.5 ${same ? 'text-success' : 'text-destructive'}`}>
                    {same ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <X className="h-3.5 w-3.5" aria-hidden="true" />}
                    {t(same ? 'password_checks.match' : 'password_checks.no_match')}
                </p>
            ) : null}
        </div>
    );
}
