import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import WishlistView from "@/components/account/WishlistView";
import { getAllProducts, getCategories, type Locale } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Wishlist" });
  return { title: `${t("title")} | WOODERN` };
}

export default async function WishlistPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [categories, products] = await Promise.all([getCategories(locale as Locale), getAllProducts(locale as Locale)]);

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <WishlistView products={products} />
      </main>
      <Footer />
    </>
  );
}
