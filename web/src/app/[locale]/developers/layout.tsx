import { ClientMessages } from "@/components/ClientMessages";

/** The text groups this section's client components use (phase 8.3; checked by tests/clientMessages.test.ts). */
export default async function DevelopersLayout({ children, params }: LayoutProps<"/[locale]/developers">) {
  const { locale } = await params;

  return (
    <ClientMessages locale={locale} groups={["forms"]}>
      {children}
    </ClientMessages>
  );
}
