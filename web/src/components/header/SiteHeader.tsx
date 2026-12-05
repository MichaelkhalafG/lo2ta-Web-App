import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { directLinks, menus, paths } from "@/lib/nav";
import { LanguageLink } from "../LanguageLink";
import { Wordmark } from "../Wordmark";
import { AccountLink } from "./AccountLink";
import { MobileMenu } from "./MobileMenu";
import { NavLink } from "./NavLink";
import { NavMenu } from "./NavMenu";

/**
 * The site header (REV 5 boards): 104px on wide screens and 72px on phones, no rule under it; the wordmark and the
 * nav pills on the inline start, the audience link, the outlined "Sell your unit", the language link and sign-in
 * ("My account" once signed in, AccountLink) on the inline end. Below the xl breakpoint (1280 px) it becomes the
 * phone menu: the English labels need that width (the closing run of 2026-11-24 found the language link cut off).
 */
export async function SiteHeader() {
  const t = await getTranslations("nav");

  const menuItems = menus.map((menu) => ({
    key: menu.key,
    label: t(menu.key),
    items: menu.items.map((item) => ({
      href: paths[item.key],
      code: item.code,
      label: t(item.key),
      hint: item.hint ? t(`${item.hint}Hint`) : null,
    })),
  }));

  const mobileGroups = [
    { title: null, items: directLinks.map((key) => ({ href: paths[key], label: t(key) })) },
    ...menuItems.map((menu) => ({ title: menu.label, items: menu.items.map(({ href, label }) => ({ href, label })) })),
    { title: null, items: [{ href: paths.buyers, label: t("buyers") }] },
  ];

  return (
    <header data-site-chrome className="relative z-30 border-b border-line bg-bg-0">
      <a
        href="#main"
        className="absolute start-4 top-2 z-50 -translate-y-24 rounded-sm bg-gold px-4 py-2 text-on-gold focus:translate-y-0"
      >
        {t("skip")}
      </a>
      <div className="flex h-[4.5rem] items-center justify-between gap-6 px-gutter-mobile xl:h-[5.5rem] xl:px-gutter">
        <div className="flex items-center gap-10">
          <Link href="/" aria-label={t("homeLink")} className="flex min-h-11 items-center">
            <Wordmark alt="" className="h-[3.25rem] xl:h-[4.25rem]" />
          </Link>
          <nav aria-label={t("main")} className="hidden items-center gap-1.5 text-[0.875rem] whitespace-nowrap text-text-2 xl:flex">
            {directLinks.map((key) => (
              <NavLink key={key} href={paths[key]}>
                {t(key)}
              </NavLink>
            ))}
            {menuItems.map((menu) => (
              <NavMenu key={menu.key} label={menu.label} items={menu.items} />
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-6.5 text-[0.875rem] whitespace-nowrap xl:flex">
          <Link href={paths.buyers} className="inline-flex min-h-control-md items-center text-text-2 hover:text-text-1">
            {t("buyers")}
          </Link>
          <Link
            href={paths.sell}
            className="lk-btn lk-btn-line lk-btn-sm px-[22px] text-[0.875rem] md:min-h-control-md"
          >
            {t("sell")}
          </Link>
          <LanguageLink
            label={t("switchLanguage")}
            title={t("switchLanguageLabel")}
            className="inline-flex min-h-control-md items-center text-text-2 hover:text-text-1"
          />
          <AccountLink
            labels={{ login: t("login"), account: t("myAccount") }}
            className="inline-flex min-h-control-md items-center font-medium text-text-1"
          />
        </div>

        <div className="flex items-center xl:hidden">
          <MobileMenu
            groups={mobileGroups}
            sell={{ href: paths.sell, label: t("sell") }}
            labels={{
              open: t("menu"),
              close: t("closeMenu"),
              login: t("login"),
              account: t("myAccount"),
              language: t("switchLanguage"),
              languageTitle: t("switchLanguageLabel"),
            }}
          />
        </div>
      </div>
    </header>
  );
}
