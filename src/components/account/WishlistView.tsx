"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useAccount } from "@/lib/account";
import type { ProductView } from "@/lib/data";
import ShopProductCard from "../ShopProductCard";

export default function WishlistView({ products }: { products: ProductView[] }) {
  const t = useTranslations("Wishlist");
  const { ready, user, wishlist } = useAccount();
  const items = wishlist.flatMap((slug) => products.find((p) => p.slug === slug) ?? []);

  return (
    <>
      <h1 className="font-display text-center text-4xl font-medium text-forest">{t("title")}</h1>
      {!ready ? (
        <p className="mt-8 text-center text-ink/70">{t("loading")}</p>
      ) : (
        <>
          {!user && (
            <p className="mt-3 text-center text-sm text-ink/70">
              {t("guest")}{" "}
              <Link href="/account" className="text-forest underline underline-offset-2">
                {t("signIn")}
              </Link>
            </p>
          )}
          {items.length === 0 ? (
            <div className="mt-8 rounded-xl bg-sand/60 px-6 py-14 text-center">
              <p className="text-ink/80">{t("empty")}</p>
              <Link href="/shop" className="mt-5 inline-flex rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-cream">
                {t("cta")}
              </Link>
            </div>
          ) : (
            <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {items.map((p) => (
                <li key={p.slug}>
                  <ShopProductCard product={p} view="grid" />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </>
  );
}
