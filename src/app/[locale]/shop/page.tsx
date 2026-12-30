import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { ChevronDown } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ShopHero from "@/components/ShopHero";
import ShopProductCard from "@/components/ShopProductCard";
import FilterPanel from "@/components/shop/FilterPanel";
import ShopToolbar from "@/components/shop/ShopToolbar";
import { Link } from "@/i18n/navigation";
import { PAGE_SIZE, getCategories, getShopProducts, parseShopQuery, type Locale } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Shop" });
  return pageMeta({ locale, path: "/shop", title: t("metaTitle"), description: t("metaDescription") });
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const raw = await searchParams;
  const q = parseShopQuery(raw);

  const [t, categories, result] = await Promise.all([
    getTranslations("Shop"),
    getCategories(locale as Locale),
    getShopProducts(locale as Locale, q),
  ]);

  const categoryFacets = categories.map((c) => ({
    value: c.slug,
    label: c.name,
    count: result.categoryCounts[c.slug] ?? 0,
  }));
  const showing = result.total
    ? t("showing", { from: 1, to: result.products.length, total: result.total })
    : "";

  const loadMoreQuery: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    const val = Array.isArray(v) ? v[0] : v;
    if (val) loadMoreQuery[k] = val;
  }
  loadMoreQuery.limit = String(q.limit + PAGE_SIZE);

  const gridClass =
    q.view === "list"
      ? "flex flex-col gap-4"
      : "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4";

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main>
        <ShopHero />

        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:grid lg:grid-cols-[260px_1fr] lg:gap-10 lg:py-10">
          <aside className="hidden lg:block lg:border-e lg:border-forest/15 lg:pe-8" aria-label={t("filters")}>
            <FilterPanel categories={categoryFacets} />
          </aside>

          <div>
            <ShopToolbar showing={showing} total={result.total} categories={categoryFacets} />

            {q.q && (
              <p className="mt-4 flex flex-wrap items-center gap-3 text-sm text-ink">
                {t("searchResults", { q: q.q })}
                <Link href="/shop" className="text-forest underline underline-offset-2">
                  {t("clearSearch")}
                </Link>
              </p>
            )}

            {result.products.length === 0 ? (
              <div className="mt-10 rounded-xl border border-forest/10 bg-sand/60 px-6 py-14 text-center">
                <p className="text-ink/80">{t("noResults")}</p>
                <Link
                  href="/shop"
                  className="mt-5 inline-flex rounded-full bg-forest px-6 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep"
                >
                  {t("clearFilters")}
                </Link>
              </div>
            ) : (
              <ul className={`mt-5 ${gridClass}`}>
                {result.products.map((p) => (
                  <li key={p.slug}>
                    <ShopProductCard product={p} view={q.view} />
                  </li>
                ))}
              </ul>
            )}

            {result.products.length < result.total && (
              <Link
                href={{ pathname: "/shop", query: loadMoreQuery }}
                scroll={false}
                className="mt-6 flex items-center justify-center gap-2 rounded-full border border-forest/15 bg-sand/60 py-3.5 text-sm text-ink transition-colors hover:bg-sand"
              >
                {t("loadMore")}
                <ChevronDown size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
