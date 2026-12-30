"use client";

import Image from "next/image";
import { useEffect, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Lock,
  Minus,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import Breadcrumb from "@/components/Breadcrumb";
import CompactProductCard from "@/components/CompactProductCard";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/lib/cart";
import type { ProductView } from "@/lib/data";
import { formatPrice } from "@/lib/format";

function Stepper({ qty, max, name, onChange }: { qty: number; max: number; name: string; onChange: (n: number) => void }) {
  const t = useTranslations("Product");
  const btn = "grid size-10 place-items-center text-forest hover:bg-sand disabled:opacity-40";
  return (
    <div role="group" aria-label={`${t("quantity")}: ${name}`} className="inline-flex items-center overflow-hidden rounded-md border border-forest/25 bg-cream">
      <button type="button" className={btn} aria-label={t("decrease")} disabled={qty <= 1} onClick={() => onChange(qty - 1)}>
        <Minus size={16} />
      </button>
      <output className="grid w-10 place-items-center text-sm">{qty}</output>
      <button type="button" className={btn} aria-label={t("increase")} disabled={qty >= Math.min(99, max)} onClick={() => onChange(qty + 1)}>
        <Plus size={16} />
      </button>
    </div>
  );
}

export default function CartView({ products }: { products: ProductView[] }) {
  const t = useTranslations("Cart");
  const nav = useTranslations("Nav");
  const shop = useTranslations("Shop");
  const prod = useTranslations("Product");
  const currency = useTranslations("Products")("currency");
  const locale = useLocale();
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const { lines, ready, setQty, remove, coupon, applyCoupon, removeCoupon } = useCart();

  const [couponOpen, setCouponOpen] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState(false);

  const money = (n: number) => formatPrice(n, locale, currency);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const items = lines.flatMap((l) => {
    const product = bySlug.get(l.slug);
    return product ? [{ ...l, product }] : [];
  });

  // لو المخزون قلّ عن الكمية المحفوظة في السلة نقللها
  useEffect(() => {
    if (!ready) return;
    for (const l of lines) {
      const stock = products.find((p) => p.slug === l.slug)?.stock;
      if (stock && l.qty > stock) setQty(l.slug, l.wood, stock);
    }
  }, [ready, lines, products, setQty]);

  const hasSoldOut = items.some((i) => i.product.stock < 1);
  const stockNote = (stock: number) => (stock < 1 ? prod("soldOut") : stock === 1 ? prod("lastPiece") : t("inStock"));

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);
  const discount = coupon ? Math.round((subtotal * coupon.percent) / 100) : 0;
  const total = subtotal - discount;

  const inCart = new Set(items.map((i) => i.slug));
  const suggestions = products
    .filter((p) => !inCart.has(p.slug))
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 6);

  const woodLabel = (w: string) => (w === "walnut" || w === "oak" ? shop(`woods.${w}`) : w);

  function onApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (applyCoupon(couponInput)) {
      setCouponError(false);
      setCouponOpen(false);
      setCouponInput("");
    } else {
      setCouponError(true);
    }
  }

  const header = (
    <>
      <h1 className="font-display text-4xl font-medium text-forest sm:text-5xl">
        {t("title")}
        {ready && items.length > 0 && <span> ({items.length})</span>}
      </h1>
      <div className="mt-4">
        <Breadcrumb label={shop("breadcrumb")} items={[{ label: nav("home"), href: "/" }, { label: t("title") }]} />
      </div>
    </>
  );

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {header}
        <p role="status" className="mt-10 text-ink/70">
          {t("loading")}
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {header}
        <div className="mt-8 rounded-xl border border-forest/10 bg-sand/50 px-6 py-16 text-center">
          <ShoppingBag size={44} strokeWidth={1.2} className="mx-auto text-forest" aria-hidden="true" />
          <h2 className="font-display mt-4 text-3xl text-forest">{t("emptyTitle")}</h2>
          <p className="mt-2 text-ink/75">{t("emptyText")}</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-cream hover:bg-forest-deep"
          >
            {t("continue")}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const trash = (name: string, slug: string, wood: string) => (
    <button
      type="button"
      aria-label={t("remove", { name })}
      onClick={() => remove(slug, wood)}
      className="grid size-10 place-items-center rounded-full text-ink/70 transition-colors hover:bg-sand hover:text-forest"
    >
      <Trash2 size={20} strokeWidth={1.5} />
    </button>
  );

  const service = (Icon: typeof Truck, key: "shipping" | "returns" | "payment") => (
    <li key={key} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 sm:py-0 lg:py-3">
      <Icon size={26} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
      <span className="text-xs leading-snug">
        <span className="block font-medium text-ink">{prod(`services.${key}.title`)}</span>
        <span className="text-ink/70">{prod(`services.${key}.text`)}</span>
      </span>
    </li>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {header}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-4">
          {/* الكمبيوتر: جدول */}
          <div className="hidden rounded-xl border border-forest/10 bg-cream p-6 lg:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-forest/10 text-ink/80">
                  <th scope="col" className="pb-4 text-start font-normal">{t("cols.product")}</th>
                  <th scope="col" className="pb-4 text-center font-normal">{t("cols.price")}</th>
                  <th scope="col" className="pb-4 text-center font-normal">{t("cols.quantity")}</th>
                  <th scope="col" className="pb-4 text-center font-normal">{t("cols.subtotal")}</th>
                  <th scope="col" className="pb-4 text-center font-normal">{t("cols.remove")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {items.map((i) => (
                  <tr key={`${i.slug}:${i.wood}`}>
                    <td className="py-5">
                      <div className="flex items-center gap-4">
                        <Link href={`/product/${i.slug}`} className="relative block h-24 w-36 shrink-0 overflow-hidden rounded-lg">
                          <Image src={i.product.image} alt="" fill sizes="144px" className="object-cover" />
                        </Link>
                        <div>
                          <Link href={`/product/${i.slug}`} className="font-medium text-ink hover:text-forest">
                            {i.product.name}
                          </Link>
                          {i.wood && <p className="mt-1 text-xs text-ink/70">{t("woodType", { wood: woodLabel(i.wood) })}</p>}
                          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-forest">
                            <CircleCheck size={14} aria-hidden="true" />
                            {stockNote(i.product.stock)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-5 text-center">{money(i.product.price)}</td>
                    <td className="py-5 text-center">
                      <Stepper qty={i.qty} max={i.product.stock} name={i.product.name} onChange={(n) => setQty(i.slug, i.wood, n)} />
                    </td>
                    <td className="py-5 text-center">{money(i.product.price * i.qty)}</td>
                    <td className="py-5 text-center">{trash(i.product.name, i.slug, i.wood)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-2 flex items-center justify-between border-t border-forest/10 pt-6">
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-md border border-forest/25 px-4 py-2.5 text-sm text-ink hover:bg-sand"
              >
                <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
                {t("continue")}
              </Link>
              <button
                type="button"
                onClick={() => startRefresh(() => router.refresh())}
                className="inline-flex items-center gap-2 rounded-md border border-forest/25 px-4 py-2.5 text-sm text-ink hover:bg-sand"
              >
                <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} aria-hidden="true" />
                {t("update")}
              </button>
            </div>
          </div>

          {/* الموبايل: كروت */}
          <ul className="space-y-3 lg:hidden">
            {items.map((i) => (
              <li key={`${i.slug}:${i.wood}`} className="flex gap-4 rounded-xl border border-forest/10 bg-cream p-2 pe-4">
                <Link href={`/product/${i.slug}`} className="relative block aspect-[4/3] w-[36%] shrink-0 self-start overflow-hidden rounded-lg">
                  <Image src={i.product.image} alt="" fill sizes="40vw" className="object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-2">
                  <div className="flex items-start justify-between gap-2">
                    <Link href={`/product/${i.slug}`} className="font-medium text-ink hover:text-forest">
                      {i.product.name}
                    </Link>
                    <p className="shrink-0 font-medium text-ink">{money(i.product.price * i.qty)}</p>
                  </div>
                  {i.wood && <p className="mt-1 text-sm text-ink/70">{t("woodType", { wood: woodLabel(i.wood) })}</p>}
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm text-forest">
                    <CircleCheck size={16} aria-hidden="true" />
                    {stockNote(i.product.stock)}
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <Stepper qty={i.qty} max={i.product.stock} name={i.product.name} onChange={(n) => setQty(i.slug, i.wood, n)} />
                    {trash(i.product.name, i.slug, i.wood)}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {/* كود الخصم */}
          <div className="rounded-xl border border-forest/10 bg-cream px-4 py-3 sm:px-5">
            {coupon ? (
              <div className="flex items-center justify-between gap-3 text-sm">
                <p className="flex items-center gap-3 text-forest">
                  <Tag size={20} strokeWidth={1.4} aria-hidden="true" />
                  {t("couponApplied", { code: coupon.code, percent: coupon.percent })}
                </p>
                <button type="button" onClick={removeCoupon} className="shrink-0 text-wood hover:underline">
                  {t("couponRemove")}
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  aria-expanded={couponOpen}
                  onClick={() => setCouponOpen((v) => !v)}
                  className="flex w-full items-center justify-between gap-3 text-sm"
                >
                  <span className="flex items-center gap-3 text-ink">
                    <Tag size={20} strokeWidth={1.4} className="text-forest" aria-hidden="true" />
                    {t("haveCoupon")}
                  </span>
                  <span className="flex items-center gap-1 text-wood">
                    {t("applyCode")}
                    <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />
                  </span>
                </button>
                {couponOpen && (
                  <form onSubmit={onApplyCoupon} className="mt-3 flex gap-2">
                    <label htmlFor="coupon" className="sr-only">
                      {t("couponLabel")}
                    </label>
                    <input
                      id="coupon"
                      value={couponInput}
                      onChange={(e) => {
                        setCouponInput(e.target.value);
                        setCouponError(false);
                      }}
                      placeholder={t("couponLabel")}
                      autoComplete="off"
                      dir="ltr"
                      className="min-w-0 flex-1 rounded-md border border-forest/25 bg-cream px-3 py-2 text-sm uppercase placeholder:normal-case focus:border-forest"
                    />
                    <button type="submit" className="rounded-md bg-forest px-5 py-2 text-sm font-medium text-cream hover:bg-forest-deep">
                      {t("apply")}
                    </button>
                  </form>
                )}
                {couponError && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {t("couponInvalid")}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* ملخص الطلب */}
        <aside aria-labelledby="summary-title" className="rounded-xl border border-forest/10 bg-cream p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 id="summary-title" className="font-display text-2xl font-medium text-forest">
            {t("summary")}
          </h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt>{t("subtotal")}</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-forest">
                <dt>{t("discount")}</dt>
                <dd>-{money(discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt>{t("shipping")}</dt>
              <dd className="text-forest">{t("shippingIncluded")}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-end justify-between border-t border-forest/10 pt-5">
            <div>
              <p className="font-medium">{t("total")}</p>
              <p className="text-xs text-ink/70">{t("includingVat")}</p>
            </div>
            <p className="text-2xl font-semibold text-forest">{money(total)}</p>
          </div>

          <div className="mt-5 space-y-3">
            {hasSoldOut ? (
              <p role="alert" className="text-sm text-red-700">
                {t("removeSoldOut")}
              </p>
            ) : (
            <Link
              href="/checkout"
              className="flex items-center justify-center gap-2 rounded-md bg-forest py-3.5 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
            >
              <Lock size={16} aria-hidden="true" />
              {t("checkout")}
            </Link>
            )}
            <button
              type="button"
              disabled
              className="flex cursor-not-allowed items-center justify-center rounded-md border border-forest/20 bg-sand/40 py-3.5 text-sm text-ink/50"
            >
              {t("checkoutValu")}
            </button>
          </div>

          <ul className="mt-6 divide-y divide-forest/10 border-t border-forest/10 pt-5 sm:grid sm:grid-cols-3 sm:gap-3 sm:divide-y-0 lg:block lg:divide-y">
            {service(Truck, "shipping")}
            {service(Package, "returns")}
            {service(ShieldCheck, "payment")}
          </ul>
        </aside>
      </div>

      {suggestions.length > 0 && (
        <section aria-labelledby="also-title" className="mt-12">
          <div className="flex items-center justify-between">
            <h2 id="also-title" className="font-display text-2xl font-medium text-forest">
              {prod("alsoLike")}
            </h2>
            <Link href="/shop" className="flex items-center gap-1.5 text-sm text-ink hover:text-forest">
              {prod("viewAll")}
              <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
          <ul className="-mx-4 mt-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 xl:grid-cols-6">
            {suggestions.map((p) => (
              <li key={p.slug} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
                <CompactProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
