"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronUp, Lock, Tag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/lib/cart";
import type { ProductView } from "@/lib/data";
import { formatPrice } from "@/lib/format";

export interface SummaryItem {
  slug: string;
  wood: string;
  qty: number;
  product: ProductView;
}

export default function OrderSummary({
  items,
  totals,
}: {
  items: SummaryItem[];
  totals: { subtotal: number; discount: number; shipping: number; total: number };
  step: number;
}) {
  const t = useTranslations("Checkout");
  const shop = useTranslations("Shop");
  const currency = useTranslations("Products")("currency");
  const locale = useLocale();
  const { coupon, applyCoupon, removeCoupon } = useCart();
  const [open, setOpen] = useState(true);
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);

  const money = (n: number) => formatPrice(n, locale, currency);
  const woodLabel = (w: string) => (w === "walnut" || w === "oak" ? shop(`woods.${w}`) : w);

  function onApply(e: React.FormEvent) {
    e.preventDefault();
    if (applyCoupon(code)) {
      setInvalid(false);
      setCode("");
    } else {
      setInvalid(true);
    }
  }

  return (
    <aside aria-labelledby="co-summary" className="space-y-4 lg:sticky lg:top-24">
      <section className="rounded-xl border border-forest/10 bg-cream p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="co-summary" className="font-display text-2xl font-medium text-forest">
            {t("summary")}
            <span className="ms-2 font-body text-sm font-normal text-ink/70 lg:hidden">({t("items", { count: items.length })})</span>
          </h2>
          <span className="hidden text-sm text-ink/70 lg:block">{t("items", { count: items.length })}</span>
          <button
            type="button"
            aria-expanded={open}
            aria-label={t("toggleSummary")}
            onClick={() => setOpen((v) => !v)}
            className="grid size-9 place-items-center rounded-full text-forest hover:bg-sand lg:hidden"
          >
            <ChevronUp size={20} className={open ? "" : "rotate-180"} />
          </button>
        </div>

        <div className={open ? "" : "max-lg:hidden"}>
          <ul className="mt-5 space-y-4">
            {items.map((i) => (
              <li key={`${i.slug}:${i.wood}`} className="flex gap-4">
                <div className="relative h-[76px] w-[100px] shrink-0 overflow-hidden rounded-lg">
                  <Image src={i.product.image} alt="" fill sizes="100px" className="object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between text-sm">
                  <div>
                    <p className="font-medium text-ink">{i.product.name}</p>
                    {i.wood && <p className="mt-0.5 text-xs text-ink/70">{t("woodType", { wood: woodLabel(i.wood) })}</p>}
                  </div>
                  <p className="text-xs text-ink/80">{t("qty", { qty: i.qty })}</p>
                </div>
                <p className="shrink-0 self-end text-sm text-ink lg:self-end">{money(i.product.price * i.qty)}</p>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2.5 border-t border-forest/10 pt-5 text-sm">
            <div className="flex justify-between">
              <dt>{t("subtotal")}</dt>
              <dd>{money(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>{t("shipping")}</dt>
              <dd className="text-forest">{t("shippingIncluded")}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between">
                <dt>{t("discount")}</dt>
                <dd>- {money(totals.discount)}</dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex items-end justify-between border-t border-forest/10 pt-4">
            <p className="font-medium">
              {t("total")} <span className="text-xs font-normal text-ink/70">{t("includingVat")}</span>
            </p>
            <p className="text-2xl font-semibold text-forest">{money(totals.total)}</p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-forest/10 bg-cream p-5">
        {coupon ? (
          <div className="flex items-center justify-between gap-3 text-sm">
            <p className="flex items-center gap-3 text-forest">
              <Tag size={20} strokeWidth={1.4} aria-hidden="true" />
              {t("coupon.applied", { code: coupon.code, percent: coupon.percent })}
            </p>
            <button type="button" onClick={removeCoupon} className="shrink-0 text-wood hover:underline">
              {t("coupon.remove")}
            </button>
          </div>
        ) : (
          <form onSubmit={onApply}>
            <p className="flex items-center gap-3 text-sm text-ink">
              <Tag size={20} strokeWidth={1.4} className="text-forest" aria-hidden="true" />
              {t("coupon.title")}
            </p>
            <div className="mt-3 flex gap-3">
              <label htmlFor="co-coupon" className="sr-only">
                {t("coupon.placeholder")}
              </label>
              <input
                id="co-coupon"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setInvalid(false);
                }}
                placeholder={t("coupon.placeholder")}
                autoComplete="off"
                dir="ltr"
                className="min-w-0 flex-1 rounded-md border border-forest/25 bg-cream px-3 py-2.5 text-sm uppercase placeholder:normal-case focus:border-forest"
              />
              <button type="submit" className="rounded-md bg-forest px-6 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep">
                {t("coupon.apply")}
              </button>
            </div>
            {invalid && (
              <p role="alert" className="mt-2 text-sm text-red-700">
                {t("coupon.invalid")}
              </p>
            )}
          </form>
        )}
      </section>

      <section className="flex items-start gap-3 rounded-xl border border-forest/10 bg-cream p-5">
        <Lock size={22} strokeWidth={1.4} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-medium text-ink">{t("secure.title")}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink/70">{t("secure.text")}</p>
        </div>
      </section>
    </aside>
  );
}
