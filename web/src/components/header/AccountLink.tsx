"use client";

import { useSyncExternalStore } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { signedInHint } from "@/lib/signedInHint";

const noSubscription = () => () => undefined;

/**
 * The header's account link. Pages are cached for everyone, so the server always draws "Sign in"; in the browser the
 * link becomes "My account" when the visitor is signed in (the hint cookie, read again on every page change).
 */
export function AccountLink({
  labels,
  className,
}: {
  labels: { login: string; account: string };
  className?: string | undefined;
}) {
  usePathname();
  const signedIn = useSyncExternalStore(noSubscription, signedInHint, () => false);

  return (
    <Link href={signedIn ? "/account" : "/login"} className={className}>
      {signedIn ? labels.account : labels.login}
    </Link>
  );
}
