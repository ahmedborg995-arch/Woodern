import { ArrowRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import CompactProductCard from "../CompactProductCard";
import { Link } from "@/i18n/navigation";
import type { ProductView } from "@/lib/data";

export default async function RelatedProducts({ products }: { products: ProductView[] }) {
  const t = await getTranslations("Product");
  if (products.length === 0) return null;

  return (
    <section aria-labelledby="related-title" className="rounded-xl border border-forest/10 bg-cream p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 id="related-title" className="font-display text-2xl font-medium text-forest">
          {t("alsoLike")}
        </h2>
        <Link href="/shop" className="flex items-center gap-1.5 text-sm text-ink hover:text-forest">
          {t("viewAll")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>

      <ul className="-mx-5 mt-4 flex snap-x gap-3 overflow-x-auto px-5 pb-1 sm:-mx-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:px-0 xl:grid-cols-4">
        {products.map((r) => (
          <li key={r.slug} className="w-[46%] shrink-0 snap-start sm:w-[30%] lg:w-auto">
            <CompactProductCard product={r} />
          </li>
        ))}
      </ul>
    </section>
  );
}
