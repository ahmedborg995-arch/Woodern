import type { Metadata } from "next";
import { Amiri, Cairo, Cormorant_Garamond, Inter } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import Tracking from "@/components/Tracking";
import { siteUrl } from "@/lib/seo";
import MobileTabBar from "@/components/MobileTabBar";
import { AccountProvider } from "@/lib/account";
import { CartProvider } from "@/lib/cart";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cormorant",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });
  return { metadataBase: new URL(siteUrl()), title: t("title"), description: t("description"), icons: { icon: "/logo.png" } };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  // suppressHydrationWarning: إضافات المتصفح (مثل QuillBot) بتضيف خصائص على الصفحة قبل ما React يشتغل
  return (
    <html
      suppressHydrationWarning
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${cormorant.variable} ${inter.variable} ${amiri.variable} ${cairo.variable}`}
    >
      <body suppressHydrationWarning>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <CartProvider>
            <AccountProvider>
              {children}
              <MobileTabBar />
              <Tracking />
            </AccountProvider>
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
