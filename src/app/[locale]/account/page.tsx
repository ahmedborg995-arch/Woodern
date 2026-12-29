import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Announcement from "@/components/Announcement";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import AuthForm from "@/components/account/AuthForm";
import LogoutButton from "@/components/account/LogoutButton";
import { Link } from "@/i18n/navigation";
import { getCustomer } from "@/lib/customer-auth";
import { getCategories, type Locale } from "@/lib/data";
import { getDb } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Account" });
  return { title: `${t("title")} | WOODERN` };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const [t, products, categories, customer] = await Promise.all([
    getTranslations("Account"),
    getTranslations("Products"),
    getCategories(locale as Locale),
    getCustomer(),
  ]);
  const orders = customer
    ? await getDb().order.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" }, include: { items: true } })
    : [];

  return (
    <>
      <Announcement />
      <Header categories={categories} />
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-center text-4xl font-medium text-forest">{t("title")}</h1>
        {!customer ? (
          <AuthForm />
        ) : (
          <>
            <div className="mt-8 rounded-xl bg-sand/60 p-5">
              <p className="text-lg text-ink">{t("welcome", { name: customer.name })}</p>
              <p className="mt-1 text-sm text-ink/70" dir="ltr">
                {customer.email}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link href="/wishlist" className="rounded-full bg-forest px-5 py-2 text-sm text-cream">
                  {t("wishlist")}
                </Link>
                <LogoutButton />
              </div>
            </div>

            <h2 className="mt-8 font-medium text-forest">{t("orders")}</h2>
            {orders.length === 0 ? (
              <p className="mt-3 text-sm text-ink/70">{t("noOrders")}</p>
            ) : (
              <ul className="mt-3 space-y-3">
                {orders.map((o) => (
                  <li key={o.id} className="rounded-xl border border-forest/10 p-4 text-sm">
                    <div className="flex justify-between gap-3 font-medium">
                      <span dir="ltr">{o.number}</span>
                      <span className="text-forest">{t(`status.${o.status}` as "status.pending")}</span>
                    </div>
                    <p className="mt-2 text-ink/70">{o.items.map((i) => `${i.name} × ${i.qty}`).join(" · ")}</p>
                    <div className="mt-2 flex justify-between gap-3">
                      <span className="text-ink/70">{o.createdAt.toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB")}</span>
                      <span className="font-medium">{formatPrice(o.total, locale, products("currency"))}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
