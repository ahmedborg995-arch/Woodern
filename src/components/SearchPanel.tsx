"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import Price from "./Price";

interface Result {
  slug: string;
  name: string;
  image: string;
  price: number;
}

export default function SearchPanel({ onClose }: { onClose: () => void }) {
  const t = useTranslations("Search");
  const locale = useLocale();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; results: Result[] }>({ q: "", results: [] });
  const term = q.trim();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // اقتراحات أثناء الكتابة
  useEffect(() => {
    if (!term) return;
    const ctrl = new AbortController();
    const id = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}&locale=${locale}`, { signal: ctrl.signal });
        const data = await res.json();
        setFound({ q: term, results: data.results });
      } catch {
        // طلب ملغي أو خطأ شبكة: يقدر يضغط Enter ويشوف صفحة النتائج
      }
    }, 250);
    return () => {
      clearTimeout(id);
      ctrl.abort();
    };
  }, [term, locale]);

  return (
    <div className="absolute inset-x-0 top-full border-b border-forest/10 bg-cream shadow-lg">
      <div className="mx-auto max-w-2xl px-4 py-4">
        <form
          role="search"
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!term) return;
            router.push({ pathname: "/shop", query: { q: term } });
            onClose();
          }}
        >
          <input
            type="search"
            autoFocus
            value={q}
            maxLength={80}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("placeholder")}
            aria-label={t("placeholder")}
            className="min-w-0 flex-1 rounded-full border [&::-webkit-search-cancel-button]:hidden border-forest/25 bg-cream px-5 py-3 text-base text-ink outline-none focus:border-forest"
          />
          <button type="submit" aria-label={t("submit")} className="grid size-11 shrink-0 place-items-center rounded-full bg-forest text-cream">
            <Search size={20} />
          </button>
          <button type="button" onClick={onClose} aria-label={t("close")} className="grid size-11 shrink-0 place-items-center rounded-full text-forest hover:bg-forest/10">
            <X size={20} />
          </button>
        </form>

        {term && found.q === term && (
          <ul className="mt-3 max-h-[55vh] overflow-y-auto" aria-live="polite">
            {found.results.length === 0 && <li className="p-3 text-sm text-ink/70">{t("none")}</li>}
            {found.results.map((p) => (
              <li key={p.slug}>
                <Link href={`/product/${p.slug}`} onClick={onClose} className="flex items-center gap-3 rounded-lg p-2 hover:bg-sand">
                  <span className="relative size-14 shrink-0 overflow-hidden rounded-md">
                    <Image src={p.image} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{p.name}</span>
                  <Price price={p.price} oldPrice={null} className="text-sm font-medium text-ink" />
                </Link>
              </li>
            ))}
            {found.results.length > 0 && (
              <li>
                <Link href={{ pathname: "/shop", query: { q: term } }} onClick={onClose} className="block p-3 text-center text-sm text-forest underline">
                  {t("all")}
                </Link>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
