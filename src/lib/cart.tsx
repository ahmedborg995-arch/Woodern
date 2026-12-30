"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { coupons } from "./site";
import { track } from "./analytics";

export interface CartLine {
  slug: string;
  wood: string;
  qty: number;
}

const STORAGE_KEY = "woodern-cart";
const COUPON_KEY = "woodern-coupon";
const MAX_QTY = 99;

export interface Coupon {
  code: string;
  percent: number;
}

export type CartResult = { ok: true } | { ok: false; reason: "stock" | "error" };

interface CartContextValue {
  coupon: Coupon | null;
  applyCoupon: (code: string) => boolean; // true لو الكود صحيح
  removeCoupon: () => void;
  lines: CartLine[];
  ready: boolean; // false قبل قراءة السلة من المتصفح
  count: number; // عدد البنود (مش مجموع القطع)
  add: (slug: string, wood: string, qty?: number) => Promise<CartResult>;
  ensure: (slug: string, wood: string, qty: number) => Promise<CartResult>;
  setQty: (slug: string, wood: string, qty: number) => Promise<CartResult>;
  remove: (slug: string, wood: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const same = (l: CartLine, slug: string, wood: string) => l.slug === slug && l.wood === wood;
const clamp = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(n)));

function parse(raw: string | null): CartLine[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((l) => l && typeof l.slug === "string" && typeof l.wood === "string" && Number.isFinite(l.qty))
      .reduce<CartLine[]>((all, l) => {
        // نوع الخشب لم يعد اختيارًا: ندمج السطور القديمة لنفس المنتج
        const found = all.find((x) => x.slug === l.slug);
        if (found) found.qty = clamp(found.qty + l.qty);
        else all.push({ slug: l.slug, wood: "", qty: clamp(l.qty) });
        return all;
      }, []);
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setLines(parse(localStorage.getItem(STORAGE_KEY)));
      const code = localStorage.getItem(COUPON_KEY)?.toUpperCase();
      if (code && coupons[code]) setCoupon({ code, percent: coupons[code] });
    } catch {
      // التخزين غير متاح (وضع خاص مثلًا): تعمل السلة داخل الجلسة فقط
    }
    setReady(true);

    // مزامنة السلة بين التبويبات المفتوحة
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setLines(parse(e.newValue));
      if (e.key === COUPON_KEY) {
        const code = e.newValue?.toUpperCase();
        setCoupon(code && coupons[code] ? { code, percent: coupons[code] } : null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // تجاهل
    }
  }, [lines, ready]);

  const linesRef = useRef<CartLine[]>([]);
  linesRef.current = lines;
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  // كل تعديل في الكمية ينتظر اللي قبله، وأي زيادة لازم السيرفر يوافق عليها الأول
  const change = useCallback((slug: string, wood: string, next: (current: number) => number | null, adding = false) => {
    const run = async (): Promise<CartResult> => {
      const current = linesRef.current.find((l) => same(l, slug, wood))?.qty ?? 0;
      const target = next(current);
      if (target === null) return { ok: true };
      const qty = clamp(target);
      let product: { name: string; price: number } | undefined;
      if (qty > current) {
        try {
          const res = await fetch("/api/cart", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items: [{ slug, qty }] }),
          });
          if (!res.ok) return { ok: false, reason: res.status === 409 ? "stock" : "error" };
          product = (await res.json().catch(() => null))?.items?.[0];
        } catch {
          return { ok: false, reason: "error" };
        }
      }
      const prev = linesRef.current;
      const updated = prev.some((l) => same(l, slug, wood))
        ? prev.map((l) => (same(l, slug, wood) ? { ...l, qty } : l))
        : [...prev, { slug, wood, qty }];
      linesRef.current = updated;
      setLines(updated);
      if (adding && product) {
        const added = qty - current;
        track("addToCart", [{ slug, name: product.name, price: product.price, qty: added }], product.price * added);
      }
      return { ok: true };
    };
    const result = queue.current.then(run);
    queue.current = result;
    return result;
  }, []);

  const add = useCallback((slug: string, wood: string, qty = 1) => change(slug, wood, (c) => c + qty, true), [change]);

  // لزر "إتمام الطلب": يضيف المنتج بدون تكرار الكمية لو كان في السلة
  const ensure = useCallback((slug: string, wood: string, qty: number) => change(slug, wood, (c) => Math.max(c, qty), true), [change]);

  const setQty = useCallback(
    (slug: string, wood: string, qty: number) => change(slug, wood, (c) => (c === 0 ? null : qty)),
    [change],
  );

  const remove = useCallback((slug: string, wood: string) => {
    setLines((prev) => prev.filter((l) => !same(l, slug, wood)));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setCoupon(null);
    try {
      localStorage.removeItem(COUPON_KEY);
    } catch {
      // تجاهل
    }
  }, []);

  const applyCoupon = useCallback((raw: string) => {
    const code = raw.trim().toUpperCase();
    const percent = coupons[code];
    if (!percent) return false;
    setCoupon({ code, percent });
    try {
      localStorage.setItem(COUPON_KEY, code);
    } catch {
      // تجاهل
    }
    return true;
  }, []);

  const removeCoupon = useCallback(() => {
    setCoupon(null);
    try {
      localStorage.removeItem(COUPON_KEY);
    } catch {
      // تجاهل
    }
  }, []);

  const value = useMemo(
    () => ({ lines, ready, count: lines.length, coupon, applyCoupon, removeCoupon, add, ensure, setQty, remove, clear }),
    [lines, ready, coupon, applyCoupon, removeCoupon, add, ensure, setQty, remove, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
