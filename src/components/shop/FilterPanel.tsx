"use client";

import { useEffect, useState } from "react";
import { Check, ChevronUp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { formatPrice } from "@/lib/format";
import { PRICE_MAX, PRICE_MIN } from "@/lib/site";
import SortSelect from "./SortSelect";
import { useShopParams } from "./useShopParams";

export interface FacetOption {
  value: string;
  label: string;
  count: number;
}

const STEP = 100;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-forest/15 py-5">
      <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-medium tracking-[0.12em] text-ink uppercase rtl:tracking-normal rtl:normal-case [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronUp size={16} className="text-forest transition-transform group-not-open:rotate-180" />
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}

function CheckRow({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count: number;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-sm text-ink/85">
      <span className="relative grid size-5 shrink-0 place-items-center">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 size-5 cursor-pointer appearance-none rounded border border-forest/40 bg-cream checked:border-forest checked:bg-forest"
        />
        <Check size={14} strokeWidth={3} className="pointer-events-none relative text-cream opacity-0 peer-checked:opacity-100" />
      </span>
      <span>
        {label} <span className="text-ink/60">({count})</span>
      </span>
    </label>
  );
}

export default function FilterPanel({
  categories,
  showSort = true,
}: {
  categories: FacetOption[];
  showSort?: boolean;
}) {
  const t = useTranslations("Shop");
  const currency = useTranslations("Products")("currency");
  const locale = useLocale();
  const { sp, list, update, toggle, clearAll, hasFilters } = useShopParams();

  const urlMin = Number(sp.get("min") ?? PRICE_MIN) || PRICE_MIN;
  const urlMax = Number(sp.get("max") ?? PRICE_MAX) || PRICE_MAX;
  const [range, setRange] = useState<[number, number]>([urlMin, urlMax]);

  // مزامنة الشريط عند تغيّر الرابط (مثلًا عند "مسح الكل")
  useEffect(() => setRange([urlMin, urlMax]), [urlMin, urlMax]);

  // تطبيق السعر بعد توقف المستخدم عن السحب
  useEffect(() => {
    if (range[0] === urlMin && range[1] === urlMax) return;
    const id = setTimeout(
      () =>
        update({
          min: range[0] === PRICE_MIN ? null : String(range[0]),
          max: range[1] === PRICE_MAX ? null : String(range[1]),
        }),
      350,
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [range]);

  const span = PRICE_MAX - PRICE_MIN;
  const left = ((range[0] - PRICE_MIN) / span) * 100;
  const right = ((range[1] - PRICE_MIN) / span) * 100;
  const selectedCats = list("category");

  return (
    <div>
      <div className="flex items-center justify-between border-b border-forest/15 pb-4">
        <h2 className="font-display text-xl font-medium text-forest">{t("filters")}</h2>
        {hasFilters && (
          <button type="button" onClick={clearAll} className="text-xs text-ink/70 underline-offset-2 hover:text-forest hover:underline">
            {t("clearAll")}
          </button>
        )}
      </div>

      <Section title={t("categories")}>
        <div className="space-y-3">
          {categories.map((c) => (
            <CheckRow
              key={c.value}
              label={c.label}
              count={c.count}
              checked={selectedCats.includes(c.value)}
              onChange={() => toggle("category", c.value)}
            />
          ))}
        </div>
      </Section>

      <Section title={t("priceRange")}>
        <div dir="ltr">
          <div className="flex justify-between text-sm text-ink/80">
            <span>{formatPrice(range[0], "en", currency)}</span>
            <span>{formatPrice(range[1], "en", currency)}</span>
          </div>
          <div className="relative mt-3 h-6">
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded bg-forest/20" />
            <div
              className="absolute top-1/2 h-1 -translate-y-1/2 rounded bg-forest"
              style={{ left: `${left}%`, width: `${right - left}%` }}
            />
            <input
              type="range"
              className="range-thumb"
              style={{ zIndex: range[0] > PRICE_MIN + span / 2 ? 3 : 1 }}
              aria-label={t("minPrice")}
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={STEP}
              value={range[0]}
              onChange={(e) => setRange([Math.min(Number(e.target.value), range[1] - 50), range[1]])}
            />
            <input
              type="range"
              className="range-thumb"
              style={{ zIndex: 2 }}
              aria-label={t("maxPrice")}
              min={PRICE_MIN}
              max={PRICE_MAX}
              step={STEP}
              value={range[1]}
              onChange={(e) => setRange([range[0], Math.max(Number(e.target.value), range[0] + 50)])}
            />
          </div>
        </div>
      </Section>

      {showSort && (
        <Section title={t("sortBy")}>
          <SortSelect />
        </Section>
      )}
    </div>
  );
}
