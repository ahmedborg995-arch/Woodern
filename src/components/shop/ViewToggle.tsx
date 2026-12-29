"use client";

import { LayoutGrid, List } from "lucide-react";
import { useTranslations } from "next-intl";
import { useShopParams } from "./useShopParams";

export default function ViewToggle() {
  const t = useTranslations("Shop");
  const { sp, update } = useShopParams();
  const view = sp.get("view") === "list" ? "list" : "grid";

  const btn = (mode: "grid" | "list", label: string, Icon: typeof List) => (
    <button
      type="button"
      aria-label={label}
      aria-pressed={view === mode}
      onClick={() => update({ view: mode === "grid" ? null : mode })}
      className={`grid size-10 place-items-center rounded-lg transition-colors ${
        view === mode ? "bg-forest text-cream" : "bg-sand text-forest/70 hover:text-forest"
      }`}
    >
      <Icon size={20} />
    </button>
  );

  return (
    <div className="flex gap-2">
      {btn("grid", t("grid"), LayoutGrid)}
      {btn("list", t("list"), List)}
    </div>
  );
}
