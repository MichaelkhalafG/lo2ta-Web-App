import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PartnershipForm } from "@/components/forms/PublicForms";
import { TextPage, textPageMetadata } from "@/components/TextPage";
import { publicSettings } from "@/lib/core";
import { pageLocale } from "@/lib/page";

export const revalidate = 300;

const PATH = "/developers";

export async function generateMetadata({ params }: PageProps<"/[locale]/developers">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("developers", PATH, locale);
}

/** For developers (PLAN 1.2, 2.5 developer row, 5.1 point 10): the page text and the partnership form, no unit data. */
export default async function DevelopersPage({ params }: PageProps<"/[locale]/developers">) {
  const locale = await pageLocale(params);
  const [settings, t] = await Promise.all([publicSettings(locale), getTranslations("forms")]);
  const max = typeof settings.form_message_max === "number" ? settings.form_message_max : 2000;

  return (
    <>
      <TextPage path={PATH} group="developers" locale={locale} label="LK-P3" sections={[{ body: "developers.body" }]} />
      <section className="px-gutter-mobile pb-section-m md:px-gutter md:pb-section">
        <div className="lk-panel mx-auto flex max-w-4xl flex-col gap-8 rounded-xl p-6 md:p-10">
          <h2 className="text-h2-m md:text-h2">{t("partnershipTitle")}</h2>
          <PartnershipForm max={max} />
        </div>
      </section>
    </>
  );
}
