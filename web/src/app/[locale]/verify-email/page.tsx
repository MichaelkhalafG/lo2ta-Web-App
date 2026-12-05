import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthFrame } from "@/components/account/AccountFrame";
import { Notice } from "@/components/account/Form";
import { Link } from "@/i18n/navigation";
import { core } from "@/lib/account";
import { accountMetadata } from "@/lib/guard";
import { pageLocale } from "@/lib/page";

export async function generateMetadata({ params }: PageProps<"/[locale]/verify-email">): Promise<Metadata> {
  return accountMetadata(await pageLocale(params), "/verify-email", "verify.title");
}

/** The link in the verification e-mail lands here; core checks its signature and marks the e-mail verified. */
export default async function VerifyEmailPage({ params, searchParams }: PageProps<"/[locale]/verify-email">) {
  const locale = await pageLocale(params);
  const query = await searchParams;
  const t = await getTranslations("account.verify");
  const field = (name: string) => (typeof query[name] === "string" ? query[name] : "");

  const result = await core("POST", "auth/verify-email", locale, {
    body: { id: Number(field("id")), hash: field("hash"), expires: Number(field("expires")), signature: field("signature") },
  });

  return (
    <AuthFrame label="LK-U5" title={t("title")}>
      <div className="flex flex-col gap-6">
        {result.ok ? <Notice tone="success">{t("ok")}</Notice> : <Notice tone="error">{t("failed")}</Notice>}
        {/* The page's one action, as a button (it was a 19 px link: under the 24 px target, sweep of 2026-12-05). */}
        <Link href="/account" className="lk-btn lk-btn-gold self-start">
          {t("toAccount")}
        </Link>
      </div>
    </AuthFrame>
  );
}
