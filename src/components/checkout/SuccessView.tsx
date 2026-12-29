"use client";

import { useEffect } from "react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/lib/cart";

export default function SuccessView({ order }: { order: string | null }) {
  const t = useTranslations("Checkout");
  const { clear, ready } = useCart();

  // الطلب تم: نفرّغ السلة (مرة واحدة بعد قراءتها من المتصفح)
  useEffect(() => {
    if (order && ready) clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order, ready]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6 lg:py-24">
      <CircleCheck size={56} strokeWidth={1.2} className="mx-auto text-forest" aria-hidden="true" />
      {order ? (
        <>
          <h1 className="font-display mt-5 text-4xl font-medium text-forest sm:text-5xl">{t("success.title")}</h1>
          <p className="mt-6 text-sm text-ink/70">{t("success.number")}</p>
          <p className="mt-1 text-2xl font-semibold tracking-wide text-ink" dir="ltr">
            {order}
          </p>
          <p className="mx-auto mt-6 max-w-md leading-relaxed text-ink/85">{t("success.text")}</p>
          <p className="mt-2 text-ink/85">{t("success.cod")}</p>
        </>
      ) : (
        <p className="mt-6 text-ink/80">{t("success.missing")}</p>
      )}
      <Link
        href="/shop"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-cream hover:bg-forest-deep"
      >
        {t("success.continue")}
        <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
      </Link>
    </div>
  );
}
