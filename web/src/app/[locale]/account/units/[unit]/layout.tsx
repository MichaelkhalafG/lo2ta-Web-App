import { ClientMessages } from "@/components/ClientMessages";

/** The text groups this section's client components use (phase 8.3; checked by tests/clientMessages.test.ts). */
export default async function AccountUnitsUnitLayout({ children, params }: LayoutProps<"/[locale]/account/units/[unit]">) {
  const { locale } = await params;

  return (
    <ClientMessages locale={locale} groups={["account", "nav", "sell.common", "sell.fields", "sell.frame", "sell.manage", "sell.step3", "sell.step4", "sell.step5", "sell.steps"]}>
      {children}
    </ClientMessages>
  );
}
