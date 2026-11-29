"use client";

import { useActionState, useEffect, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { favoriteAction, favoriteStateAction } from "@/lib/actions/account";
import { signedInHint } from "@/lib/signedInHint";
import { favoriteSaved, firstAsk, setFavoriteSaved, subscribeFavorites } from "./favoriteStore";

/**
 * The heart on a unit card or page (PLAN 2.3). Signed out, it leads to sign-in and the unit is saved on the way
 * back (return-to-action). Works without JavaScript: a plain form post to a server action.
 *
 * The unit page is cached for everyone, so it renders the heart unsaved; after load the button asks whether the
 * signed-in visitor saved this unit and shows "Saved" when they did; signed out (no hint cookie) it does not ask.
 * My favorites passes `saved` and does not ask.
 * Every heart for the same unit shares one state (favoriteStore), so a click shows on all of them. Its own dark
 * ground keeps it readable where it sits on a photo (the phone gallery).
 */
export function FavoriteButton({ code, saved: initial }: { code: string; saved: boolean }) {
  const t = useTranslations("account.favorite");
  const locale = useLocale();
  const pathname = usePathname();
  const [toggled, formAction, pending] = useActionState(favoriteAction, null);

  useEffect(() => {
    if (initial || !signedInHint() || !firstAsk(code)) {
      return;
    }
    favoriteStateAction(code).then(
      (state) => {
        if (state !== null) {
          setFavoriteSaved(code, state);
        }
      },
      () => undefined,
    );
  }, [code, initial]);

  useEffect(() => {
    if (toggled !== null) {
      setFavoriteSaved(code, toggled);
    }
  }, [code, toggled]);

  const shared = useSyncExternalStore(
    subscribeFavorites,
    () => favoriteSaved(code),
    () => undefined,
  );
  const saved = shared ?? toggled ?? initial;

  return (
    <form action={formAction}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="code" value={code} />
      <input type="hidden" name="next" value={pathname} />
      <input type="hidden" name="saved" value={saved ? "1" : "0"} />
      <button
        type="submit"
        aria-pressed={saved}
        aria-busy={pending || undefined}
        disabled={pending}
        aria-label={saved ? t("remove", { code }) : t("save", { code })}
        data-saved={saved ? "1" : "0"}
        className="inline-flex h-control-md items-center gap-2 rounded-sm border border-line-strong bg-bg-0/90 px-3 text-small text-text-1 transition-colors duration-150 hover:bg-surface-2 disabled:opacity-70"
      >
        <span aria-hidden="true" className={saved ? "text-text-1" : "text-text-2"}>
          {saved ? "♥" : "♡"}
        </span>
        {saved ? t("saved") : t("label")}
      </button>
    </form>
  );
}
