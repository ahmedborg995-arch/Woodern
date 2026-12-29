"use client";

import { useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/lib/cart";
import { useAccount } from "@/lib/account";

export default function ProductPurchase({ slug }: { slug: string }) {
  const t = useTranslations("Product");
  const { add, ensure } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const { wishlist, toggleWish } = useAccount();
  const wished = wishlist.includes(slug);

  const stepBtn = "grid size-11 place-items-center text-forest hover:bg-sand disabled:opacity-40";

  return (
    <div>
      <div>
        <div>
          <p id="qty-label" className="mb-3 text-xs tracking-[0.12em] text-ink uppercase rtl:tracking-normal rtl:normal-case lg:text-sm lg:tracking-normal lg:normal-case">
            {t("quantity")}
          </p>
          <div role="group" aria-labelledby="qty-label" className="inline-flex items-center overflow-hidden rounded-md border border-forest/25 bg-cream">
            <button type="button" className={stepBtn} aria-label={t("decrease")} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>
              <Minus size={16} />
            </button>
            <output aria-live="polite" className="grid w-12 place-items-center text-sm">
              {qty}
            </output>
            <button type="button" className={stepBtn} aria-label={t("increase")} disabled={qty >= 99} onClick={() => setQty((q) => Math.min(99, q + 1))}>
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row">
        <button
          type="button"
          onClick={() => {
            add(slug, "", qty);
            setAdded(true);
          }}
          className="flex items-center justify-center gap-3 rounded-md border border-forest bg-cream px-8 py-3.5 text-sm font-medium text-forest transition-colors hover:bg-sand lg:flex-1"
        >
          {added ? <Check size={20} aria-hidden="true" /> : <ShoppingCart size={20} aria-hidden="true" />}
          {added ? t("added") : t("addToCart")}
        </button>
        <button
          type="button"
          aria-pressed={wished}
          onClick={() => toggleWish(slug)}
          className="flex items-center justify-center gap-3 rounded-md border border-forest bg-cream px-8 py-3.5 text-sm font-medium text-forest transition-colors hover:bg-sand lg:flex-1"
        >
          <Heart size={20} className={wished ? "fill-forest" : ""} aria-hidden="true" />
          {wished ? t("inWishlist") : t("addToWishlist")}
        </button>
      </div>
      <button
        type="button"
        onClick={() => {
          ensure(slug, "", qty);
          router.push("/checkout");
        }}
        className="mt-3 w-full rounded-md bg-forest px-8 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
      >
        {t("checkout")}
      </button>
      <p role="status" className="mt-3 min-h-5 text-sm">
        {added && (
          <Link href="/cart" className="text-forest underline underline-offset-2">
            {t("viewCart")}
          </Link>
        )}
      </p>
    </div>
  );
}
