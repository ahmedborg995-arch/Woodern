// بيانات ثابتة للموقع (عدّلها حسب بيانات المتجر الحقيقية)
export const site = {
  phone: "01055741868",
  phoneHref: "tel:+201055741868",
  currency: { en: "EGP", ar: "ج.م" },
};

export const PRICE_MIN = 100;
export const PRICE_MAX = 100000;

// الشحن المجاني للطلبات من هذا المبلغ فما فوق (جنيه)
export const FREE_SHIPPING_MIN = 10000;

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
