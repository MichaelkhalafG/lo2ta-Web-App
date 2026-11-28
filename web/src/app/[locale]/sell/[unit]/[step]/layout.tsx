import { ClientMessages } from "@/components/ClientMessages";

/** The text groups this section's client components use (phase 8.3; checked by tests/clientMessages.test.ts). */
export default async function SellUnitStepLayout({ children, params }: LayoutProps<"/[locale]/sell/[unit]/[step]">) {
  const { locale } = await params;

  return (
    <ClientMessages locale={locale} groups={["nav", "sell.common", "sell.exit", "sell.frame", "sell.step1", "sell.step2", "sell.step3", "sell.step4", "sell.step5", "sell.step6", "sell.steps"]}>
      {children}
    </ClientMessages>
  );
}
