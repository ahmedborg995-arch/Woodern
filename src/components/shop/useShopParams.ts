"use client";

import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

const RESETS_PAGE = ["q", "category", "wood", "min", "max", "sort"];

export function useShopParams() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const list = (key: string) => (sp.get(key) ?? "").split(",").filter(Boolean);

  function update(patch: Record<string, string | null>) {
    const next = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    if (Object.keys(patch).some((k) => RESETS_PAGE.includes(k))) next.delete("limit");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggle(key: string, value: string) {
    const current = list(key);
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    update({ [key]: next.length ? next.join(",") : null });
  }

  function clearAll() {
    const next = new URLSearchParams();
    const view = sp.get("view");
    if (view) next.set("view", view);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const hasFilters = ["q", "category", "wood", "min", "max"].some((k) => sp.has(k));

  return { sp, list, update, toggle, clearAll, hasFilters };
}
