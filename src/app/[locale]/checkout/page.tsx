import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import CheckoutView from "@/components/checkout/CheckoutView";
import { getAllProducts, getCategories, type Locale } from "@/lib/data";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Checkout" });
  return { title: t("metaTitle"), robots: { index: false } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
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
        <CheckoutView products={products} />
      </main>
      <Footer />
    </>
  );
}
