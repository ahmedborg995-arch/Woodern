import { useTranslations } from "next-intl";
import type { ProductView } from "@/lib/data";
import ProductCard from "./ProductCard";

export default function BestSellers({ products }: { products: ProductView[] }) {
  const t = useTranslations("Products");
  if (products.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
      <div className="text-center">
        <p className="flex items-center justify-center gap-4 text-xs tracking-[0.25em] text-forest uppercase rtl:tracking-normal rtl:normal-case">
          <span className="h-px w-16 bg-forest/30" aria-hidden="true" />
          {t("eyebrow")}
          <span className="h-px w-16 bg-forest/30" aria-hidden="true" />
        </p>
        <h2 className="font-display mt-2 text-4xl font-medium text-forest">{t("title")}</h2>
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.slug} className="flex">
            <div className="w-full">
              <ProductCard product={p} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
