// بيانات ثابتة للموقع (عدّلها حسب بيانات المتجر الحقيقية)
export const site = {
  phone: "01055741868",
  phoneHref: "tel:+201055741868",
  currency: { en: "EGP", ar: "ج.م" },
  // اكتب البيانات الحقيقية هنا، وأي خانة فاضية لا تظهر في الموقع
  email: "",
  address: { ar: "", en: "" },
  social: { facebook: "", instagram: "", youtube: "", pinterest: "" },
};

export const PRICE_MIN = 100;
export const PRICE_MAX = 100000;

// أكواد الخصم: الكود → نسبة الخصم %  (مثال للتجربة، عدّلها أو احذفها)
export const coupons: Record<string, number> = {
  WOODERN10: 10,
};

// طرق الشحن (مصاريف الشحن مشمولة في سعر المنتج)
export const shippingMethods = {
  standard: { days: "4–6", enabled: true },
  express: { days: "1–2", enabled: false },
} as const;
export type ShippingMethod = keyof typeof shippingMethods;
