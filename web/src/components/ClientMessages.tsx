import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import type { ReactNode } from "react";
import { BASE_GROUPS, pickMessages, type Messages } from "@/i18n/clientMessages";

/**
 * Sends the browser only the text groups a section's client components use, plus the base groups (phase 8.3). The
 * nearest provider wins for its subtree, so a section's layout lists every group its pages need.
 */
export async function ClientMessages({ locale, groups, children }: { locale: string; groups: readonly string[]; children: ReactNode }) {
  const all = (await getMessages({ locale })) as Messages;

  return <NextIntlClientProvider messages={pickMessages(all, [...BASE_GROUPS, ...groups])}>{children}</NextIntlClientProvider>;
}
