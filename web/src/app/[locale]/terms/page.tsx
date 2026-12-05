import type { Metadata } from "next";
import { pageLocale } from "@/lib/page";
import { CompanyFacts } from "@/components/CompanyFacts";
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
    <>
    <TextPage
      path={PATH}
      group="legal"
      locale={locale}
      label="LK-L2"
      titleKey="legal.terms.title"
      sections={[{body: "legal.terms.body"}]}
    />
      <section className="px-gutter-mobile pb-10 md:px-gutter md:pb-12">
        <div className="mx-auto max-w-3xl border-t border-line pt-10">
          <CompanyFacts locale={locale} variant="page" />
        </div>
      </section>
    </>
  );
}
