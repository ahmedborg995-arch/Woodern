import type { Metadata } from "next";
import { Amiri, Cairo, Cormorant_Garamond, Inter } from "next/font/google";
import { AdminLangProvider } from "@/components/admin/AdminLang";
import { getAdminLang } from "@/lib/admin-lang";
import "../globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cormorant", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  title: "WOODERN Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { lang } = await getAdminLang();
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} className={`${cormorant.variable} ${inter.variable} ${amiri.variable} ${cairo.variable}`}>
      <body>
        <AdminLangProvider lang={lang}>{children}</AdminLangProvider>
      </body>
    </html>
  );
}
