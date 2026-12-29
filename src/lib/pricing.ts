import type { ShippingMethod } from "./site";

// سعر المنتج شامل مصاريف الشحن، فلا يُضاف أي مبلغ للشحن
export function calcShipping(_method: ShippingMethod, _subtotal: number) {
  return 0;
}

// يُستخدم في المتصفح (للعرض) وفي السيرفر (للحساب الفعلي)
export function calcTotals(subtotal: number, couponPercent: number, method: ShippingMethod) {
  const discount = Math.round((subtotal * couponPercent) / 100);
  const shipping = calcShipping(method, subtotal);
  return { subtotal, discount, shipping, total: subtotal - discount + shipping };
}
