import { ArrowRight, Leaf } from "lucide-react";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { Link } from "@/i18n/navigation";
import { getCategories, type Locale } from "@/lib/data";

export const revalidate = 60;

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, categories] = await Promise.all([getTranslations("Blog"), getCategories(locale as Locale)]);

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:py-16">
        <div className="relative overflow-hidden rounded-3xl bg-sand px-6 py-16 text-center sm:py-24">
          <span className="absolute -start-16 -top-16 size-56 rounded-full bg-forest/10" aria-hidden="true" />
          <span className="absolute -bottom-20 -end-12 size-64 rounded-full bg-wood/10" aria-hidden="true" />
          <div className="relative">
            <span className="mx-auto grid size-20 animate-bounce place-items-center rounded-full bg-cream text-forest shadow-md [animation-duration:2.5s]">
              <Leaf size={36} strokeWidth={1.3} aria-hidden="true" />
            </span>
            <h1 className="font-display mt-8 text-5xl font-medium text-forest sm:text-6xl">{t("soon")}</h1>
            <p className="mx-auto mt-4 max-w-md leading-relaxed text-ink/80">{t("text")}</p>
            <Link href="/shop" className="mt-8 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-cream transition-colors hover:bg-forest-deep">
              {t("cta")}
              <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
