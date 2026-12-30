"use client";

import { useEffect, useRef, useState } from "react";
import { Banknote, Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Price from "@/components/Price";
import { useCart, type CartResult } from "@/lib/cart";
import { useAccount } from "@/lib/account";

export default function ProductPurchase({
  slug,
  stock,
  price,
  oldPrice,
}: {
  slug: string;
  stock: number;
  price: number;
  oldPrice: number | null;
}) {
  const t = useTranslations("Product");
  const { add, ensure, lines } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [qty, setQty] = useState(1);
  const { wishlist, toggleWish } = useAccount();
  const wished = wishlist.includes(slug);

  const [problem, setProblem] = useState<"stock" | "error" | null>(null);
  const [showBar, setShowBar] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);

  const max = Math.min(99, stock);
  const soldOut = max < 1;
  const inCart = lines.find((l) => l.slug === slug)?.qty ?? 0;

  // الشريط الثابت يظهر بعد ما زرار "أضف إلى السلة" الأصلي يطلع فوق الشاشة
  useEffect(() => {
    const check = () => setShowBar((addRef.current?.getBoundingClientRect().bottom ?? 1) < 0);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  function report(res: CartResult) {
    setAdded(res.ok);
    setProblem(res.ok ? null : res.reason);
  }
  const addToCart = async () => report(await add(slug, "", qty));

  const note = soldOut ? t("soldOut") : stock === 1 ? t("lastPiece") : qty >= max ? t("maxQty", { count: max }) : "";
  const problemText = problem === "stock" ? t("stockLimit", { count: inCart }) : problem === "error" ? t("cartError") : "";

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
            <button type="button" className={stepBtn} aria-label={t("increase")} disabled={qty >= max} onClick={() => setQty((q) => Math.min(max, q + 1))}>
              <Plus size={16} />
            </button>
          </div>
          {note && <p className="mt-2 text-sm font-medium text-wood">{note}</p>}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 lg:flex-row">
        <button
          ref={addRef}
          type="button"
          disabled={soldOut}
          onClick={addToCart}
          className="disabled:opacity-50 flex items-center justify-center gap-3 rounded-md border border-forest bg-cream px-8 py-3.5 text-sm font-medium text-forest transition-colors hover:bg-sand lg:flex-1"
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
        disabled={soldOut}
        onClick={async () => {
          const res = await ensure(slug, "", qty);
          if (res.ok) router.push("/checkout");
          else report(res);
        }}
        className="disabled:opacity-50 mt-3 w-full rounded-md bg-forest px-8 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
      >
        {t("checkout")}
      </button>
      <p className="mt-2 flex items-center justify-center gap-2 text-sm text-ink/75">
        <Banknote size={18} className="shrink-0 text-forest" aria-hidden="true" />
        {t("codNote")}
      </p>
      <div role="status" className="mt-3 min-h-5 text-sm">
        {problemText && <p className="text-red-700">{problemText}</p>}
        {(added || problem === "stock") && (
          <Link href="/cart" className="text-forest underline underline-offset-2">
            {t("viewCart")}
          </Link>
        )}
      </div>

      {/* الموبايل: شريط الشراء الثابت فوق الشريط السفلي */}
      {showBar && !soldOut && (
        <div className="fixed inset-x-0 bottom-[calc(61px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-3 border-t border-forest/10 bg-cream px-4 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.06)] md:hidden">
          <div>
            <Price price={price} oldPrice={oldPrice} className="text-lg font-semibold text-ink" />
            {problemText && <p className="max-w-40 text-xs text-red-700">{problemText}</p>}
          </div>
          <button
            type="button"
            onClick={addToCart}
            className="flex shrink-0 items-center gap-2 rounded-md bg-forest px-6 py-3 text-sm font-medium text-cream"
          >
            {added ? <Check size={18} aria-hidden="true" /> : <ShoppingCart size={18} aria-hidden="true" />}
            {added ? t("added") : t("addToCart")}
          </button>
        </div>
      )}
    </div>
  );
}
