import type { Metadata } from "next";
import { ChevronDown, MessageCircle, Phone } from "lucide-react";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { getCategories, type Locale } from "@/lib/data";
import { pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

// صفحات المعلومات: النصوص كلها في messages/ar.json و en.json تحت "Pages"
const PAGES = ["about", "contact", "returns", "shipping", "faqs", "privacy", "terms"] as const;
type PageKey = (typeof PAGES)[number];
interface Section {
  title: string;
  text: string;
}

export const dynamicParams = false;
export const revalidate = 60;
export const generateStaticParams = () => PAGES.map((page) => ({ page }));

type Params = Promise<{ locale: string; page: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, page } = await params;
  if (!PAGES.includes(page as PageKey)) return {};
  const t = await getTranslations({ locale, namespace: "Pages" });
  return pageMeta({ locale, path: `/${page}`, title: t(`${page as PageKey}.title`), description: t(`${page as PageKey}.intro`) });
}

export default async function InfoPage({ params }: { params: Params }) {
  const { locale, page } = await params;
  if (!PAGES.includes(page as PageKey)) notFound();
  const key = page as PageKey;
  setRequestLocale(locale);

  const [t, categories] = await Promise.all([getTranslations("Pages"), getCategories(locale as Locale)]);
  const sections = t.raw(`${key}.sections`) as Section[];
  const card = "rounded-xl border border-forest/10 bg-sand/40 p-5 sm:p-6";

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
        <h1 className="font-display text-center text-4xl font-medium text-forest">{t(`${key}.title`)}</h1>
        <p className="mx-auto mt-3 max-w-xl text-center leading-relaxed text-ink/80">{t(`${key}.intro`)}</p>

        {key === "contact" && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={`https://wa.me/2${site.phone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-md bg-forest px-6 py-3 text-sm font-medium text-cream hover:bg-forest-deep"
            >
              <MessageCircle size={18} aria-hidden="true" />
              {t("whatsapp")}
            </a>
            <a href={site.phoneHref} className="flex items-center gap-2 rounded-md border border-forest px-6 py-3 text-sm font-medium text-forest hover:bg-sand">
              <Phone size={18} aria-hidden="true" />
              <span dir="ltr">{site.phone}</span>
            </a>
          </div>
        )}

        {key === "contact" && (site.email || site.address.ar) && (
          <address className="mt-5 space-y-1 text-center text-sm not-italic text-ink/85">
            {site.email && (
              <p>
                <a href={`mailto:${site.email}`} dir="ltr" className="text-forest underline underline-offset-2">
                  {site.email}
                </a>
              </p>
            )}
            {site.address.ar && <p>{site.address[locale === "ar" ? "ar" : "en"]}</p>}
          </address>
        )}

        <div className="mt-8 space-y-4">
          {sections.map((s) =>
            key === "faqs" ? (
              <details key={s.title} className={`group ${card}`}>
                <summary className="flex list-none items-center justify-between gap-4 font-medium text-forest">
                  {s.title}
                  <ChevronDown size={18} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 leading-relaxed text-ink/85">{s.text}</p>
              </details>
            ) : (
              <section key={s.title} className={card}>
                <h2 className="font-medium text-forest">{s.title}</h2>
                <p className="mt-2 leading-relaxed text-ink/85">{s.text}</p>
              </section>
            ),
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
