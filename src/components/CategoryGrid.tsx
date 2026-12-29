import Image from "next/image";
import { ArrowRight, Files, Gift, House, Package, PenTool } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CategoryView } from "@/lib/data";

const icons: Record<string, typeof House> = {
  "desk-accessories": PenTool,
  "home-decor": House,
  "storage-organization": Package,
  "office-essentials": Files,
  "gift-sets": Gift,
};

export default function CategoryGrid({ categories }: { categories: CategoryView[] }) {
  const t = useTranslations("Categories");
  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[280px_1fr] lg:items-center">
      <div>
        <p className="flex items-center gap-3 text-xs tracking-[0.2em] text-forest uppercase rtl:tracking-normal rtl:normal-case">
          {t("eyebrow")}
          <span className="h-px w-12 bg-forest/40" aria-hidden="true" />
        </p>
        <h2 className="font-display mt-4 text-4xl leading-tight font-medium text-forest">{t("title")}</h2>
        <p className="mt-4 max-w-xs text-ink/80">{t("body")}</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
        >
          {t("cta")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {categories.slice(0, 4).map((c) => {
          const Icon = icons[c.slug] ?? Package;
          return (
            <li key={c.slug}>
              <Link
                href={`/shop?category=${c.slug}`}
                className="group block overflow-hidden rounded-xl bg-sand transition-shadow hover:shadow-lg"
              >
                <div className="relative aspect-[4/4.4] overflow-hidden">
                  <Image
                    src={c.image}
                    alt=""
                    fill
                    sizes="(min-width: 768px) 15vw, 45vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center gap-2 px-3 py-3 text-sm text-forest">
                  <Icon size={18} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                  {c.name}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
