"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";

/*
 * Password fields (review round 2026-12-05, note 17): every one has a show/hide button; a new password shows its rules
 * as they are met (8 characters, a letter, a number: the same rules core applies, never fewer), and its confirmation
 * says at once whether the two match. The errors core returns still show under the field, in the page's language.
 */

const RULES = [
  { key: "ruleLength", test: (v: string) => v.length >= 8 },
  { key: "ruleLetter", test: (v: string) => /\p{L}/u.test(v) },
  { key: "ruleNumber", test: (v: string) => /\p{N}/u.test(v) },
] as const;

function Eye({ open }: { open: boolean }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.4">
      <path d="M1.5 9S4.2 3.8 9 3.8 16.5 9 16.5 9 13.8 14.2 9 14.2 1.5 9 1.5 9Z" />
      <circle cx="9" cy="9" r="2.4" />
      {open ? null : <path d="M2.5 15.5l13-13" />}
    </svg>
  );
}

/** One password input with its show/hide button; the hint, the rules and the error are tied to it for screen readers. */
export function PasswordField({
  label,
  name,
  autoComplete,
  error,
  value,
  onChange,
  describedBy,
  required = true,
}: {
  label: string;
  name: string;
  autoComplete: "current-password" | "new-password";
  error?: string | undefined;
  value?: string;
  onChange?: (value: string) => void;
  describedBy?: string;
  required?: boolean;
}) {
  const t = useTranslations("account.password");
  const id = useId();
  const [shown, setShown] = useState(false);
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-small text-text-2">
        {label}
        {required ? (
          <span aria-hidden="true" className="ms-1 text-gold">
            *
          </span>
        ) : null}
      </label>
      {/* A password reads left to right in both languages (Michael, 2026-12-06): the input and its button share one
          left-to-right box, so the input's end padding and the button sit on the same side and the icon never covers
          the text. */}
      <div dir="ltr" className="relative">
        <input
          id={id}
          name={name}
          type={shown ? "text" : "password"}
          dir="ltr"
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          required={required}
          {...(onChange ? { value: value ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement>) => onChange(e.target.value) } : {})}
          aria-invalid={error ? true : undefined}
          aria-describedby={[describedBy, errorId].filter(Boolean).join(" ") || undefined}
          className="lk-field w-full pe-12"
        />
        <button
          type="button"
          onClick={() => setShown((v) => !v)}
          aria-pressed={shown}
          aria-label={t("show")}
          title={shown ? t("hide") : t("show")}
          className="absolute inset-y-1 end-1 grid w-11 place-items-center rounded-sm text-text-2 hover:bg-surface-2 hover:text-text-1"
        >
          <Eye open={!shown} />
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-small text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** A new password and its confirmation, with the live rules under the first and the match line under the second. */
export function NewPasswordFields({ label, confirmLabel, error, confirmError }: { label: string; confirmLabel: string; error?: string | undefined; confirmError?: string | undefined }) {
  const t = useTranslations("account.password");
  const rulesId = useId();
  const matchId = useId();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  return (
    <>
      <div className="flex flex-col gap-2.5">
        <PasswordField label={label} name="password" autoComplete="new-password" value={password} onChange={setPassword} error={error} describedBy={rulesId} />
        <div id={rulesId} className="flex flex-col gap-1.5">
          <span className="sr-only">{t("rulesTitle")}</span>
          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-small">
            {RULES.map((rule) => {
              const met = rule.test(password);

              return (
                <li key={rule.key} className={`flex items-center gap-1.5 ${met ? "text-success" : "text-text-3"}`}>
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                    {met ? <path d="M2.5 7.5l3 3 6-6.5" /> : <circle cx="7" cy="7" r="2" />}
                  </svg>
                  {t(rule.key)}
                  <span className="sr-only">({t(met ? "ruleMet" : "ruleUnmet")})</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <PasswordField label={confirmLabel} name="password_confirmation" autoComplete="new-password" value={confirm} onChange={setConfirm} error={confirmError} describedBy={confirm ? matchId : undefined} />
        {confirm ? (
          <p id={matchId} aria-live="polite" className={`flex items-center gap-1.5 text-small ${confirm === password ? "text-success" : "text-error"}`}>
            <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
              {confirm === password ? <path d="M2.5 7.5l3 3 6-6.5" /> : <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />}
            </svg>
            {t(confirm === password ? "match" : "noMatch")}
          </p>
        ) : null}
      </div>
    </>
  );
}
