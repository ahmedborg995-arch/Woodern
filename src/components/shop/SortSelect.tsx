"use client";

import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useShopParams } from "./useShopParams";

const options = ["featured", "price-asc", "price-desc", "rating"] as const;

export default function SortSelect({ className = "" }: { className?: string }) {
  const t = useTranslations("Shop");
  const { sp, update } = useShopParams();
  const value = sp.get("sort") ?? "featured";

  return (
    <div className={`relative ${className}`}>
      <select
        aria-label={t("sortBy")}
        value={options.includes(value as (typeof options)[number]) ? value : "featured"}
        onChange={(e) => update({ sort: e.target.value === "featured" ? null : e.target.value })}
        className="w-full appearance-none rounded-md border border-forest/20 bg-cream py-2 ps-3 pe-9 text-sm text-ink focus:border-forest"
      >
        {options.map((o) => (
          <option key={o} value={o}>
            {t(`sort.${o}`)}
          </option>
        ))}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-forest" />
    </div>
  );
}
