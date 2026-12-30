import type { Metadata } from "next";
import { Banknote, Gift, Headset, Leaf, Package, RefreshCw, ShieldCheck, Truck } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Breadcrumb from "@/components/Breadcrumb";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Stars from "@/components/Stars";
import ProductGallery from "@/components/product/ProductGallery";
import ProductPurchase from "@/components/product/ProductPurchase";
import ProductTabs, { type Spec } from "@/components/product/ProductTabs";
import RelatedProducts from "@/components/product/RelatedProducts";
import { getCategories, getProduct, getRelatedProducts, type Locale } from "@/lib/data";
import Price from "@/components/Price";
import { TrackView } from "@/components/Tracking";
import { localePath, pageMeta, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic"; // المخزون لازم يكون محدّث

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(locale as Locale, slug);
  if (!product) return {};
  const brand = (await getTranslations({ locale, namespace: "Hero" }))("title");
  return pageMeta({
    locale,
    path: `/product/${product.slug}`,
    title: `${product.name} | ${brand}`,
    description: product.desc,
    image: `/api/og/${product.slug}?v=${encodeURIComponent(product.image.split("/").pop() ?? "")}`,
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const [product, categories] = await Promise.all([getProduct(locale as Locale, slug), getCategories(locale as Locale)]);
  if (!product) notFound();
  const related = await getRelatedProducts(locale as Locale, product);

  const [t, nav, shop, feat] = await Promise.all([
    getTranslations("Product"),
    getTranslations("Nav"),
    getTranslations("Shop"),
    getTranslations("Features"),
  ]);

  const category = categories.find((c) => c.slug === product.categorySlug);

  const specs: Spec[] = [];
  if (product.wood) specs.push({ label: t("woodType"), value: product.wood });
  if (product.dimensions) specs.push({ label: t("specs.dimensions"), value: t("specs.dimensionsValue", { dims: product.dimensions }) });
  specs.push({ label: t("specs.finish"), value: t("specs.finishValue") });
  if (product.weightKg) specs.push({ label: t("specs.weight"), value: t("specs.weightValue", { kg: product.weightKg }) });
  specs.push({ label: t("specs.handcrafted"), value: t("specs.yes") });
  specs.push({ label: t("specs.madeIn"), value: t("specs.egypt") });

  // مقدمة قصيرة (أول جملة) تحت السعر، والوصف الكامل في تاب "الوصف" فقط
  const shortDesc = product.desc.split(/(?<=[.!؟])\s/)[0];

  // منتجات القشرة: لا نقول عنها "خشب طبيعي" بدون توضيح
  const isVeneer = /قشرة|veneer|covered with/i.test(product.wood);
  const highlights = [...(t.raw("highlights") as string[])];
  if (isVeneer) highlights.splice(0, 1, t("veneer.title"), t("veneer.explain"));

  const badge = product.badge ? shop(`badge.${product.badge}` as "badge.best-seller") : null;

  const base = siteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.desc,
    image: (product.gallery.length ? product.gallery : [product.image]).map((src) => base + src),
    sku: product.sku || product.slug,
    brand: { "@type": "Brand", name: "WOODERN" },
    offers: {
      "@type": "Offer",
      url: base + localePath(locale, `/product/${product.slug}`),
      price: product.price,
      priceCurrency: "EGP",
      availability: `https://schema.org/${product.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <TrackView slug={product.slug} name={product.name} price={product.price} />
      <Announcement />
      <Header categories={categories} />
      <main className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:py-8">
        <Breadcrumb
          label={shop("breadcrumb")}
          items={[
            { label: nav("home"), href: "/" },
            { label: nav("shop"), href: "/shop" },
            ...(category ? [{ label: category.name, href: `/shop?category=${category.slug}` }] : []),
            { label: product.name },
          ]}
        />

        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-5">
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            <ProductGallery slug={product.slug} images={product.gallery.length ? product.gallery : [product.image]} name={product.name} badge={badge} />
          </div>

          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            {badge && (
              <span className="hidden rounded-full bg-amber-200/80 px-3 py-1 text-xs text-wood lg:inline-block">{badge}</span>
            )}
            <h1 className="font-display mt-2 text-4xl font-medium text-forest lg:text-5xl">{product.name}</h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/80">
              {product.rating > 0 && (
                <span className="flex items-center gap-2">
                  <Stars rating={product.rating} />
                  <span>
                    {product.rating.toFixed(1)}
                    {product.reviewCount > 0 && ` (${t("reviews", { count: product.reviewCount })})`}
                  </span>
                </span>
              )}
              {product.sku && (
                <>
                  <span className="hidden h-4 w-px bg-forest/25 sm:block" aria-hidden="true" />
                  <span dir="auto">{t("sku", { sku: product.sku })}</span>
                </>
              )}
            </div>

            <Price price={product.price} oldPrice={product.oldPrice} className="mt-4 text-3xl font-medium text-ink" />
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-ink/85">
              {[
                { Icon: Truck, k: "shipping" },
                { Icon: Banknote, k: "cod" },
                { Icon: RefreshCw, k: "returns" },
              ].map(({ Icon, k }) => (
                <li key={k} className="flex items-center gap-1.5">
                  <Icon size={16} className="shrink-0 text-forest" aria-hidden="true" />
                  {t(`perks.${k}` as "perks.cod")}
                </li>
              ))}
            </ul>
            <hr className="my-5 hidden border-forest/15 lg:block" />

            <p className="mt-3 max-w-xl leading-relaxed text-ink/85 lg:mt-0">{shortDesc}</p>
            {product.wood && (
              <p className="mt-3 text-sm text-ink">
                <span className="font-medium">{t("woodType")}:</span> {product.wood}
              </p>
            )}

            {/* الموبايل: شريط المميزات */}
            <ul className="mt-5 grid grid-cols-2 gap-4 rounded-xl bg-sand/60 p-4 sm:grid-cols-4 lg:hidden">
              {[
                { Icon: Leaf, k: "wood" },
                { Icon: ShieldCheck, k: "quality" },
                { Icon: Package, k: "handcrafted" },
                { Icon: Gift, k: "gifting" },
              ].map(({ Icon, k }) => (
                <li key={k} className="flex items-center gap-2.5 text-xs leading-snug">
                  <Icon size={26} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                  <span>
                    {t(`features.${isVeneer && k === "wood" ? "veneer" : k}.title` as "features.wood.title")}
                    <br />
                    {t(`features.${isVeneer && k === "wood" ? "veneer" : k}.text` as "features.wood.text")}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 lg:mt-2">
              <ProductPurchase
                slug={product.slug}
                stock={product.stock}
                price={product.price}
                oldPrice={product.oldPrice}
              />
            </div>

            {/* الخدمات: الكمبيوتر */}
            <ul className="mt-6 hidden grid-cols-3 gap-4 text-xs leading-snug lg:grid">
              {[
                { Icon: Truck, k: "shipping" },
                { Icon: Package, k: "returns" },
                { Icon: ShieldCheck, k: "payment" },
              ].map(({ Icon, k }) => (
                <li key={k} className="flex items-center gap-2.5">
                  <Icon size={26} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                  <span>
                    <span className="block font-medium text-ink">{t(`services.${k}.title` as "services.shipping.title")}</span>
                    <span className="text-ink/70">{t(`services.${k}.text` as "services.shipping.text")}</span>
                  </span>
                </li>
              ))}
            </ul>
            {/* الخدمات: الموبايل */}
            <ul className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-sand/60 p-4 text-[11px] leading-snug sm:text-xs lg:hidden">
              <li className="flex items-center gap-2">
                <Truck size={24} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                <span>
                  {feat("delivery.title")}
                  <br />
                  {feat("delivery.text")}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Package size={24} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                <span>
                  {t("services.returnsMobile.title")}
                  <br />
                  {t("services.returnsMobile.text")}
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Headset size={24} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                <span>
                  {feat("support.title")}
                  <br />
                  {feat("support.text")}
                </span>
              </li>
            </ul>
          </div>

          <div className="min-w-0 self-start lg:col-start-1 lg:row-start-2">
            <ProductTabs
            description={product.desc}
            highlights={highlights}
            specs={specs}
            care={t.raw("care") as string[]}
            shipping={t.raw("shippingInfo") as string[]}
          />
          </div>
        </div>

        <div className="mt-10">
          <RelatedProducts products={related} />
        </div>
      </main>
      <Footer />
      <div className="h-20 md:hidden" aria-hidden="true" />
    </>
  );
}
