import { ClientMessages } from "@/components/ClientMessages";

/** The text groups this section's client components use (phase 8.3; checked by tests/clientMessages.test.ts). */
export default async function ResetPasswordLayout({ children, params }: LayoutProps<"/[locale]/reset-password">) {
  const { locale } = await params;

  return (
    <ClientMessages locale={locale} groups={["account"]}>
      {children}
    </ClientMessages>
  );
}
