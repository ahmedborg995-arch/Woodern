import { getDb } from "./db";

export type RangeKey = "7d" | "30d" | "90d";
export const RANGES: Record<RangeKey, { days: number; label: string }> = {
  "7d": { days: 7, label: "7 days" },
  "30d": { days: 30, label: "30 days" },
  "90d": { days: 90, label: "90 days" },
};
export const LOW_STOCK_LIMIT = 10;
const TZ = "Africa/Cairo";

export function parseRange(v?: string | string[]): RangeKey {
  const value = Array.isArray(v) ? v[0] : v;
  return value && value in RANGES ? (value as RangeKey) : "30d";
}

// مفتاح اليوم (YYYY-MM-DD) بتوقيت القاهرة
const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
export function dayKey(d: Date) {
  return fmt.format(d);
}

export function addDays(key: string, n: number) {
  const d = new Date(`${key}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function dayLabel(key: string) {
  return new Date(`${key}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export const egp = (n: number) => `EGP ${Math.round(n).toLocaleString("en-US")}`;

export interface Kpi {
  value: number;
  delta: number | null; // نسبة التغير عن الفترة السابقة، أو null لو لا يوجد أساس للمقارنة
}

export interface DashboardData {
  range: RangeKey;
  periodLabel: string;
  kpis: { orders: Kpi; revenue: Kpi; products: Kpi; customers: Kpi; rating: { value: number; reviews: number } };
  series: { key: string; label: string; revenue: number; orders: number }[];
  topProducts: { slug: string; name: string; image: string | null; sold: number; revenue: number }[];
  recentOrders: { number: string; customer: string; createdAt: Date; total: number; status: string; paymentMethod: string }[];
  lowStock: { slug: string; name: string; image: string | null; stock: number }[];
  pendingOrders: number;
  error: boolean;
}

interface OrderRow {
  number: string;
  status: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: Date;
  total: number;
  paymentMethod: string;
  items?: { productSlug: string; name: string; qty: number; unitPrice: number }[];
}
interface ProductRow {
  slug: string;
  nameEn: string;
  image: string;
  rating: number;
  reviewCount: number;
  stock: number;
  createdAt: Date;
}

const pct = (cur: number, prev: number) => (prev > 0 ? ((cur - prev) / prev) * 100 : null);

export function emptyDashboard(range: RangeKey, now = new Date(), error = false): DashboardData {
  return buildDashboard(range, [], [], [], 0, now, error);
}

export function buildDashboard(
  range: RangeKey,
  orders: OrderRow[],
  recent: OrderRow[],
  products: ProductRow[],
  pendingOrders: number,
  now: Date,
  error = false,
): DashboardData {
  const days = RANGES[range].days;
  const endKey = dayKey(now);
  const startKey = addDays(endKey, -(days - 1));
  const prevStartKey = addDays(startKey, -days);

  // الطلبات الملغاة لا تُحسب في الأرقام
  const live = orders.filter((o) => o.status !== "cancelled");
  const inRange = (o: OrderRow, from: string, to: string) => {
    const k = dayKey(o.createdAt);
    return k >= from && k <= to;
  };
  const cur = live.filter((o) => inRange(o, startKey, endKey));
  const prev = live.filter((o) => inRange(o, prevStartKey, addDays(startKey, -1)));

  const sum = (list: OrderRow[]) => list.reduce((s, o) => s + o.total, 0);
  const customers = (list: OrderRow[]) => new Set(list.map((o) => o.phone || o.email.toLowerCase())).size;

  const series = Array.from({ length: days }, (_, i) => {
    const key = addDays(startKey, i);
    return { key, label: dayLabel(key), revenue: 0, orders: 0 };
  });
  const byKey = new Map(series.map((s) => [s.key, s]));
  for (const o of cur) {
    const s = byKey.get(dayKey(o.createdAt));
    if (s) {
      s.revenue += o.total;
      s.orders += 1;
    }
  }

  const sold = new Map<string, { name: string; sold: number; revenue: number }>();
  for (const o of cur) {
    for (const i of o.items ?? []) {
      const e = sold.get(i.productSlug) ?? { name: i.name, sold: 0, revenue: 0 };
      e.sold += i.qty;
      e.revenue += i.qty * i.unitPrice;
      sold.set(i.productSlug, e);
    }
  }
  const imageOf = new Map(products.map((p) => [p.slug, p.image]));
  const topProducts = [...sold.entries()]
    .map(([slug, e]) => ({ slug, name: e.name, image: imageOf.get(slug) ?? null, sold: e.sold, revenue: e.revenue }))
    .sort((a, b) => b.sold - a.sold || b.revenue - a.revenue)
    .slice(0, 5);

  const totalReviews = products.reduce((s, p) => s + p.reviewCount, 0);
  const rating = totalReviews > 0 ? products.reduce((s, p) => s + p.rating * p.reviewCount, 0) / totalReviews : 0;

  const before = products.filter((p) => dayKey(p.createdAt) < startKey).length;

  return {
    range,
    periodLabel: `${dayLabel(startKey)} – ${dayLabel(endKey)}`,
    kpis: {
      orders: { value: cur.length, delta: pct(cur.length, prev.length) },
      revenue: { value: sum(cur), delta: pct(sum(cur), sum(prev)) },
      products: { value: products.length, delta: pct(products.length, before) },
      customers: { value: customers(cur), delta: pct(customers(cur), customers(prev)) },
      rating: { value: rating, reviews: totalReviews },
    },
    series,
    topProducts,
    recentOrders: recent.map((o) => ({
      number: o.number,
      customer: o.fullName,
      createdAt: o.createdAt,
      total: o.total,
      status: o.status,
      paymentMethod: o.paymentMethod,
    })),
    lowStock: products
      .filter((p) => p.stock <= LOW_STOCK_LIMIT)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 4)
      .map((p) => ({ slug: p.slug, name: p.nameEn, image: p.image, stock: p.stock })),
    pendingOrders,
    error,
  };
}

export async function getDashboardData(range: RangeKey, now = new Date()): Promise<DashboardData> {
  try {
    const db = getDb();
    const days = RANGES[range].days;
    // نجلب الفترة الحالية والسابقة (+ يوم احتياطي للفروق بين التوقيتات)
    const since = new Date(`${addDays(dayKey(now), -(days * 2))}T00:00:00Z`);
    const [orders, recent, pending, products] = await Promise.all([
      db.order.findMany({ where: { createdAt: { gte: since } }, include: { items: true } }) as Promise<OrderRow[]>,
      db.order.findMany({ orderBy: { createdAt: "desc" }, take: 5 }) as Promise<OrderRow[]>,
      db.order.count({ where: { status: { in: ["pending", "processing"] } } }) as Promise<number>,
      db.product.findMany() as Promise<ProductRow[]>,
    ]);
    return buildDashboard(range, orders, recent, products, pending, now);
  } catch {
    return emptyDashboard(range, now, true);
  }
}

export async function getPendingOrders(): Promise<number> {
  try {
    return (await getDb().order.count({ where: { status: { in: ["pending", "processing"] } } })) as number;
  } catch {
    return 0;
  }
}
