import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import SuccessView from "@/components/checkout/SuccessView";
import { getCategories, type Locale } from "@/lib/data";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Checkout" });
  return { title: t("success.metaTitle"), robots: { index: false } };
}

export default async function CheckoutSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const raw = (await searchParams).order;
  const value = Array.isArray(raw) ? raw[0] : raw;
  // لا نعرض أي بيانات شخصية هنا؛ فقط رقم الطلب بصيغته الصحيحة
  const order = value && /^WD-\d{6}$/.test(value) ? value : null;
  const categories = await getCategories(locale as Locale);

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main>
        <SuccessView order={order} />
      </main>
      <Footer />
    </>
  );
}
