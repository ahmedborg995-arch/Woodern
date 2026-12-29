import { cookies } from "next/headers";
import { translator, type AdminLang } from "./admin-i18n";

export async function getAdminLang() {
  const lang: AdminLang = (await cookies()).get("admin_lang")?.value === "en" ? "en" : "ar";
  return { lang, tr: translator(lang) };
}
