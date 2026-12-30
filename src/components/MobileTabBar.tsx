"use client";

import { Heart, House, ShoppingBag, User } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export default function MobileTabBar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();

  if (pathname.startsWith("/checkout")) return null; // صفحة الدفع بدون شريط سفلي

  const tab = (href: string, label: string, Icon: typeof House, active: boolean) => (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex flex-col items-center gap-1 py-2 text-xs ${active ? "text-forest" : "text-ink/70"}`}
    >
      <Icon size={24} strokeWidth={1.5} className={active ? "fill-forest/90 text-forest" : ""} aria-hidden="true" />
      {label}
    </Link>
  );

  return (
    <>
    <div className="h-16 md:hidden" aria-hidden="true" />
    <nav
      aria-label={t("mobile")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-forest/10 bg-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2">
        {tab("/", t("home"), House, pathname === "/")}
        {tab("/shop", t("shop"), ShoppingBag, pathname.startsWith("/shop"))}
        {tab("/wishlist", t("wishlist"), Heart, pathname.startsWith("/wishlist"))}
        {tab("/account", t("account"), User, pathname.startsWith("/account"))}
      </div>
    </nav>
    </>
  );
}
