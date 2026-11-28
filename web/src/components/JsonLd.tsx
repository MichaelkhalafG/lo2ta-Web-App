import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { breadcrumbs, jsonLdText } from "@/lib/jsonLd";

/** One structured-data block (a data block, never run as a script). */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(data) }} />;
}

/** The breadcrumb markup of a page below home: Home, then each [name, path] down to the page itself. */
export async function Crumbs({ locale, trail }: { locale: Locale; trail: [string, string][] }) {
  const common = await getTranslations({ locale, namespace: "common" });

  return <JsonLd data={breadcrumbs([[common("home"), "/"], ...trail], locale)} />;
}
