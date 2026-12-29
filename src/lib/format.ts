import type { Locale } from "./data";

// الإنجليزي: "EGP 620" — العربي: "620 ج.م"
export function formatPrice(price: number, locale: Locale | string, currency: string) {
  const n = price.toLocaleString("en-US");
  return locale === "ar" ? `${n} ${currency}` : `${currency} ${n}`;
}
