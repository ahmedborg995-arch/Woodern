import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Banner from "@/components/Banner";
import BestSellers from "@/components/BestSellers";
import CategoryGrid from "@/components/CategoryGrid";
import FeatureBar from "@/components/FeatureBar";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import { pageMeta } from "@/lib/seo";
import { getCategories, getFeaturedProducts, type Locale } from "@/lib/data";

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  return pageMeta({ locale, path: "/", title: t("title"), description: t("description") });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const [categories, products] = await Promise.all([
    getCategories(locale as Locale),
    getFeaturedProducts(locale as Locale),
  ]);

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main>
        <Hero />
        <FeatureBar />
        <CategoryGrid categories={categories} />
        <BestSellers products={products} />
        <Banner />
      </main>
      <Footer />
    </>
  );
}
