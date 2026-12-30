import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CartView from "@/components/cart/CartView";
import { getAllProducts, getCategories, type Locale } from "@/lib/data";

export const dynamic = "force-dynamic"; // المخزون لازم يكون محدّث

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Cart" });
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [categories, products] = await Promise.all([
    getCategories(locale as Locale),
    getAllProducts(locale as Locale),
  ]);

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main>
        <CartView products={products} />
      </main>
      <Footer />
    </>
  );
}
