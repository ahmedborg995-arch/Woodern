"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronDown, Heart, Languages, Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Link, usePathname } from "@/i18n/navigation";
import { useAccount } from "@/lib/account";
import { useCart } from "@/lib/cart";
import SearchPanel from "./SearchPanel";
import type { CategoryView } from "@/lib/data";

export default function Header({ categories = [] }: { categories?: CategoryView[] }) {
  const t = useTranslations("Nav");
  const brand = useTranslations("Hero")("title");
  const locale = useLocale();
  const pathname = usePathname();
  const { count } = useCart();
  const { wishlist, user } = useAccount();
  const [searchOpen, setSearchOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const catRef = useRef<HTMLDivElement>(null);
  const otherLocale = locale === "ar" ? "en" : "ar";

  useEffect(() => {
    if (!catOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!catRef.current?.contains(e.target as Node)) setCatOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCatOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [catOpen]);

  const iconBtn =
    "grid size-10 place-items-center rounded-full text-forest transition-colors hover:bg-forest/10";
  const navLink = (active: boolean) =>
    `border-b-2 py-1 text-sm transition-colors ${
      active ? "border-forest text-forest" : "border-transparent text-ink/80 hover:text-forest"
    }`;
  const isShop = pathname.startsWith("/shop");

  return (
    <header className="sticky top-0 z-40 border-b border-forest/10 bg-cream/95 backdrop-blur">
      <div className="mx-auto grid h-14 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 sm:px-6 md:flex md:justify-between md:gap-4 md:h-16">
        <button
          type="button"
          className={`${iconBtn} justify-self-start md:hidden`}
          aria-expanded={open}
          aria-label={t("menu")}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>

        <Link href="/" className="flex items-center gap-2" aria-label={brand}>
          <Image src="/images/logo.png" alt="" width={48} height={34} priority />
          <span className="leading-none">
            <span className="font-display block text-2xl font-medium tracking-wide text-forest rtl:tracking-normal md:text-3xl">
              {brand}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex lg:gap-10" aria-label={t("main")}>
          <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={navLink(pathname === "/")}>
            {t("home")}
          </Link>
          <Link href="/shop" aria-current={isShop ? "page" : undefined} className={navLink(isShop)}>
            {t("shop")}
          </Link>

          <div ref={catRef} className="relative">
            <button
              type="button"
              aria-expanded={catOpen}
              aria-haspopup="true"
              onClick={() => setCatOpen((v) => !v)}
              className={`${navLink(false)} flex items-center gap-1`}
            >
              {t("categories")}
              <ChevronDown size={14} className={`transition-transform ${catOpen ? "rotate-180" : ""}`} />
            </button>
            {catOpen && (
              <ul className="absolute start-0 top-full z-50 mt-2 min-w-52 rounded-xl border border-forest/10 bg-cream p-2 shadow-lg">
                <li>
                  <Link
                    href="/shop"
                    onClick={() => setCatOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm text-forest hover:bg-sand"
                  >
                    {t("allProducts")}
                  </Link>
                </li>
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link
                      href={`/shop?category=${c.slug}`}
                      onClick={() => setCatOpen(false)}
                      className="block rounded-lg px-3 py-2 text-sm text-ink/80 hover:bg-sand hover:text-forest"
                    >
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link href="/about" className={navLink(pathname === "/about")}>
            {t("about")}
          </Link>
          <Link href="/blog" className={navLink(pathname === "/blog")}>
            {t("blog")}
          </Link>
          <Link href="/contact" className={navLink(pathname === "/contact")}>
            {t("contact")}
          </Link>
        </nav>

        <div className="flex items-center justify-self-end md:gap-1">
          <Link
            href={pathname}
            locale={otherLocale}
            lang={otherLocale}
            className="me-1 hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm text-forest hover:bg-forest/10 lg:flex"
          >
            <Languages size={16} aria-hidden="true" />
            {t("language")}
          </Link>
          <button
            type="button"
            className={iconBtn}
            aria-label={t("search")}
            aria-expanded={searchOpen}
            onClick={() => {
              setOpen(false);
              setSearchOpen((v) => !v);
            }}
          >
            <Search size={22} />
          </button>
          <Link href="/account" className={`${iconBtn} relative hidden md:grid`} aria-label={t("account")}>
            <User size={22} />
            {user && <span className="absolute end-1.5 top-1.5 size-2.5 rounded-full bg-forest ring-2 ring-cream" />}
          </Link>
          <Link href="/wishlist" className={`${iconBtn} relative hidden md:grid`} aria-label={`${t("wishlist")} (${wishlist.length})`}>
            <Heart size={22} />
            {wishlist.length > 0 && (
              <span className="absolute end-0 top-0 grid size-[18px] place-items-center rounded-full bg-forest text-[10px] text-cream">
                {wishlist.length > 99 ? "99+" : wishlist.length}
              </span>
            )}
          </Link>
          <Link href="/cart" className={`${iconBtn} relative`} aria-label={`${t("cart")} (${count})`}>
            <ShoppingCart size={22} />
            <span className="absolute end-0 top-0 grid size-[18px] place-items-center rounded-full bg-forest text-[10px] text-cream">
              {count > 99 ? "99+" : count}
            </span>
          </Link>
        </div>
      </div>

      {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}

      {open && (
        <nav className="max-h-[70vh] overflow-y-auto border-t border-forest/10 bg-cream px-4 py-3 md:hidden" aria-label={t("mobile")}>
          <ul className="flex flex-col">
            {[
              { href: "/", label: t("home") },
              { href: "/shop", label: t("shop") },
              { href: "/about", label: t("about") },
              { href: "/blog", label: t("blog") },
              { href: "/contact", label: t("contact") },
            ].map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-3 text-forest hover:bg-sand"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            {categories.length > 0 && (
              <li className="mt-2 border-t border-forest/10 pt-2">
                <p className="px-3 py-1 text-xs tracking-widest text-ink/60 uppercase rtl:tracking-normal rtl:normal-case">
                  {t("categories")}
                </p>
                <ul>
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/shop?category=${c.slug}`}
                        onClick={() => setOpen(false)}
                        className="block rounded-lg px-3 py-2.5 text-sm text-ink/80 hover:bg-sand"
                      >
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}
            <li className="mt-2 border-t border-forest/10 pt-2">
              <Link
                href={pathname}
                locale={otherLocale}
                lang={otherLocale}
                className="flex items-center gap-2 rounded-lg px-3 py-3 text-forest hover:bg-sand"
              >
                <Languages size={16} aria-hidden="true" />
                {t("language")}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
