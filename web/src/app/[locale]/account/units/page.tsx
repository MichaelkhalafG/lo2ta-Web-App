import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AccountPage } from "@/components/account/AccountPage";
import { Link } from "@/i18n/navigation";
import { deleteDraftAction } from "@/lib/actions/sell";
import { accountMetadata, requireAccount } from "@/lib/guard";
import { pageLocale } from "@/lib/page";
import { draftDeletable, type SellerUnitSummary } from "@/lib/sell";
import { sellerUnits } from "@/lib/sellServer";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/units">): Promise<Metadata> {
  return accountMetadata(await pageLocale(params), "/account/units", "units.title");
}

/** Where a unit's seller goes next, by its state (PLAN 2.2.7). */
function nextHref(unit: SellerUnitSummary): string {
  return unit.state.code === "draft" || unit.state.code === "changes_requested" ? `/sell/${unit.id}/${Math.min(Math.max(unit.step_reached, 1), 6)}` : `/account/units/${unit.id}`;
}

/** My units (PLAN 2.2.7): every unit of the seller with its state and the next step. */
export default async function AccountUnitsPage({ params }: PageProps<"/[locale]/account/units">) {
  const locale = await pageLocale(params);
  // The sign-in check and the page's own read run side by side (speed pass of 2026-12-06): a missing session still
  // sends the visitor to sign-in, and a signed-in visitor no longer waits for two core calls in a row.
  const [, t, units] = await Promise.all([requireAccount(locale, "/account/units"), getTranslations("account.units"), sellerUnits(locale)]);

  return (
    <AccountPage label="LK-U2" title={t("title")} intro={t("intro")}>
      {units.length === 0 ? (
        <div className="flex flex-col items-start gap-4 lk-panel p-5 md:p-7">
          <p className="text-body text-text-2">{t("empty")}</p>
          <Link href="/sell" className="lk-btn lk-btn-gold">
            {t("sell")}
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {units.map((unit) => (
            <li key={unit.id} className="lk-panel flex flex-col">
              <Link href={nextHref(unit)} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-surface-2">
                <span className="font-mono text-annotation text-text-3" dir="ltr">
                  {unit.code ?? unit.reference ?? "—"}
                </span>
                <span className="text-body">{[unit.sub_type, unit.compound].filter(Boolean).join(" · ") || t("untitled")}</span>
                <span className="lk-chip">{unit.state.label}</span>
                <span className="ms-auto text-small text-text-1">{t(`next.${unit.state.code}`)}</span>
              </Link>
              {draftDeletable(unit) ? (
                // Two steps without a browser dialog: open, read what goes, then confirm.
                <details className="group border-t border-line px-5">
                  <summary className="flex min-h-control-md cursor-pointer list-none items-center text-small text-text-2 hover:text-text-1">{t("delete")}</summary>
                  <form action={deleteDraftAction} className="flex flex-wrap items-center gap-3 pb-4">
                    <input type="hidden" name="id" value={unit.id} />
                    <input type="hidden" name="locale" value={locale} />
                    <p className="w-full text-small text-text-2">{t("deleteConfirm")}</p>
                    <button type="submit" className="inline-flex min-h-control-md items-center rounded-sm border border-error px-4 text-small font-semibold text-error hover:bg-surface-2">
                      {t("deleteYes")}
                    </button>
                  </form>
                </details>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <Link href="/sell" className="inline-flex min-h-control-md items-center self-start text-small text-text-1 underline underline-offset-4">
        {t("another")}
      </Link>
    </AccountPage>
  );
}
