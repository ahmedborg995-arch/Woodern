import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/lib/format";

// السعر المطلوب، وبجانبه السعر القديم مشطوبًا لو موجود
export default function Price({ price, oldPrice, className }: { price: number; oldPrice: number | null; className?: string }) {
  const locale = useLocale();
  const currency = useTranslations("Products")("currency");
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className ?? ""}`}>
      <span>{formatPrice(price, locale, currency)}</span>
      {oldPrice && oldPrice > price ? (
        <del className="text-[0.7em] font-normal text-ink/50">{formatPrice(oldPrice, locale, currency)}</del>
      ) : null}
    </p>
  );
}
