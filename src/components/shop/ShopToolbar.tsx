"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useTranslations } from "next-intl";
import FilterPanel, { type FacetOption } from "./FilterPanel";
import SortSelect from "./SortSelect";
import ViewToggle from "./ViewToggle";

export default function ShopToolbar({
  showing,
  total,
  categories,
}: {
  showing: string;
  total: number;
  categories: FacetOption[];
}) {
  const t = useTranslations("Shop");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div>
      {/* الكمبيوتر */}
      <div className="hidden items-center justify-between lg:flex">
        <p className="text-sm text-ink/80" aria-live="polite">
          {showing}
        </p>
        <div className="flex items-center gap-4">
          <span className="text-sm text-ink/80">{t("sortBy")}:</span>
          <SortSelect className="w-44" />
          <ViewToggle />
        </div>
      </div>

      {/* الموبايل */}
      <div className="lg:hidden">
        <div className="flex items-center rounded-2xl border border-forest/15 bg-cream px-3 py-2 shadow-sm">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            className="flex flex-1 items-center gap-2 py-2 text-sm text-ink"
          >
            <SlidersHorizontal size={20} className="text-forest" aria-hidden="true" />
            {t("filters")}
          </button>
          <span className="h-9 w-px bg-forest/15" aria-hidden="true" />
          <div className="flex flex-1 items-center gap-2 px-3">
            <span className="text-xs leading-tight text-ink/70">{t("sortBy")}</span>
            <SortSelect className="min-w-0 flex-1 [&_select]:border-0 [&_select]:bg-transparent [&_select]:ps-1" />
          </div>
          <span className="h-9 w-px bg-forest/15" aria-hidden="true" />
          <div className="flex items-center gap-2 ps-3">
            <span className="hidden text-xs text-ink/70 min-[400px]:block">{t("view")}</span>
            <ViewToggle />
          </div>
        </div>
        <p className="mt-3 text-sm text-ink/70" aria-live="polite">
          {showing}
        </p>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label={t("filters")}>
          <button
            type="button"
            aria-label={t("close")}
            className="absolute inset-0 bg-ink/50"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 start-0 flex w-[88%] max-w-sm flex-col bg-cream shadow-xl">
            <div className="flex justify-end px-4 pt-3">
              <button
                type="button"
                aria-label={t("close")}
                onClick={() => setOpen(false)}
                className="grid size-10 place-items-center rounded-full text-forest hover:bg-forest/10"
              >
                <X size={22} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 pb-6">
              <FilterPanel categories={categories} showSort={false} />
            </div>
            <div className="border-t border-forest/15 p-4">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="w-full rounded-full bg-forest py-3 text-sm font-medium text-cream hover:bg-forest-deep"
              >
                {t("showResults", { count: total })}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
