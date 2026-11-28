import type { Metadata } from "next";
import { pageLocale } from "@/lib/page";
import { TextPage, textPageMetadata } from "@/components/TextPage";

export const revalidate = 300;

const PATH = "/terms";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const locale = await pageLocale(params);
  return textPageMetadata("legal", PATH, locale, { titleKey: "legal.terms.title", descriptionKey: "terms" });
}

export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const locale = await pageLocale(params);

  return (
    <TextPage
      path={PATH}
      group="legal"
      locale={locale}
      label="LK-L2"
      titleKey="legal.terms.title"
      sections={[{body: "legal.terms.body"}]}
    />
  );
}
