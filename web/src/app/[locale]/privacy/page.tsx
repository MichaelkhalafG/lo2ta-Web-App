import type { Metadata } from "next";
import { pageLocale } from "@/lib/page";
import { TextPage, textPageMetadata } from "@/components/TextPage";

export const revalidate = 300;

const PATH = "/privacy";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("legal", PATH, locale, { titleKey: "legal.privacy.title", descriptionKey: "privacy" });
}

export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const locale = await pageLocale(params);

  return (
    <TextPage
      path={PATH}
      group="legal"
      locale={locale}
      label="LK-L1"
      titleKey="legal.privacy.title"
      sections={[{body: "legal.privacy.body"}, {body: "legal.privacy.id_retention"}]}
    />
  );
}
