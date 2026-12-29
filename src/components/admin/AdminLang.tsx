"use client";

import { createContext, useContext } from "react";
import { translator, type AdminLang } from "@/lib/admin-i18n";

const Ctx = createContext<AdminLang>("ar");

export function AdminLangProvider({ lang, children }: { lang: AdminLang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useAdminLang() {
  const lang = useContext(Ctx);
  return { lang, tr: translator(lang) };
}

export function LangToggle() {
  const { lang } = useAdminLang();
  return (
    <button
      type="button"
      onClick={() => {
        document.cookie = `admin_lang=${lang === "ar" ? "en" : "ar"}; path=/; max-age=31536000; samesite=lax`;
        window.location.reload();
      }}
      className="rounded-lg border border-forest/25 px-3 py-1.5 text-sm text-forest hover:bg-sand"
    >
      {lang === "ar" ? "English" : "العربية"}
    </button>
  );
}
