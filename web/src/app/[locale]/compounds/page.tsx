import { Arrow } from "@/components/Arrow";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Crumbs, JsonLd } from "@/components/JsonLd";
import { Link } from "@/i18n/navigation";
import { siteTexts, text } from "@/lib/core";
import { compoundIndex } from "@/lib/listingServer";
import { itemList } from "@/lib/jsonLd";
import { describe, pageLocale, pageMetadata } from "@/lib/page";

const PATH = "/compounds";

export async function generateMetadata({ params }: PageProps<"/[locale]/compounds">): Promise<Metadata> {
  const locale = await pageLocale(params);
  const texts = await siteTexts("compounds", locale);

  return pageMetadata(PATH, locale, text(texts, "compounds.title"), await describe(locale, "compounds"));
}

/** The compounds index (PLAN 1.2, 5.1 point 4): every compound, linked, with its count of available units. */
export default async function CompoundsPage({ params }: PageProps<"/[locale]/compounds">) {
  const locale = await pageLocale(params);
  const [texts, t, compounds] = await Promise.all([siteTexts("compounds", locale), getTranslations("listing.compounds"), compoundIndex(locale)]);
  const withUnits = compounds.filter((c) => c.units > 0);
  const without = compounds.filter((c) => c.units === 0);

  return (
    <section className="px-gutter-mobile pt-8 pb-section-m md:px-gutter md:pt-14 md:pb-section">
      <Crumbs locale={locale} trail={[[text(texts, "compounds.title"), PATH]]} />
      {withUnits.length > 0 ? <JsonLd data={itemList(withUnits.map((c) => `/compounds/${c.slug}`), locale)} /> : null}
      <div className="mx-auto flex max-w-7xl flex-col gap-16">
        <header className="flex flex-col gap-4 md:mt-6">
          <span className="font-mono text-annotation text-text-3" dir="ltr">
            LK-P2
          </span>
          <h1 className="text-display-m md:text-display">{text(texts, "compounds.title")}</h1>
          <p className="max-w-3xl text-lead text-text-2">{text(texts, "compounds.intro")}</p>
        </header>
        {[withUnits, without].map((group, i) =>
          group.length > 0 ? (
            <section key={i} className="flex flex-col gap-8">
              <h2 className="text-h2-m md:text-h2">{i === 0 ? t("withUnits") : t("noUnits")}</h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {group.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/compounds/${c.slug}`} className="lk-panel flex h-full flex-col gap-2 rounded-xl px-7 pt-7 pb-5 hover:bg-surface-2">
                      <span className="text-h3 font-medium text-text-1">{c.name}</span>
                      <span className="text-small text-text-2">{[c.developer?.name, c.place.slice(1).join("، ")].filter(Boolean).join(" · ")}</span>
                      <span className="mt-auto flex items-center justify-between gap-3 border-t border-line pt-4 text-small text-text-3">
                        {t("count", { count: c.units })}
                        <Arrow className="text-text-2" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}
      </div>
    </section>
  );
}
