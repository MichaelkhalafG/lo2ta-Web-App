import { ClientMessages } from "@/components/ClientMessages";

/** The text groups this section's client components use (phase 8.3; checked by tests/clientMessages.test.ts). */
export default async function UnitsSlugLayout({ children, params }: LayoutProps<"/[locale]/units/[slug]">) {
  const { locale } = await params;

  return (
    <ClientMessages locale={locale} groups={["account.favorite", "listing.request"]}>
      {children}
    </ClientMessages>
  );
}
