import { getDb } from "./db";

export const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const isOrderStatus = (v: unknown): v is OrderStatus => ORDER_STATUSES.includes(v as OrderStatus);
export const PAGE_SIZE = 20;

export interface AdminOrderItem {
  id: string;
  productSlug: string;
  name: string;
  wood: string;
  qty: number;
  unitPrice: number;
}

export interface AdminOrder {
  id: string;
  number: string;
  status: string;
  email: string;
  phone: string;
  fullName: string;
  governorate: string;
  city: string;
  address: string;
  shippingMethod: string;
  paymentMethod: string;
  couponCode: string | null;
  stockReserved: boolean;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  createdAt: Date;
  items: AdminOrderItem[];
}

export interface OrdersList {
  orders: AdminOrder[];
  total: number;
  page: number;
  pages: number;
  counts: Record<"all" | OrderStatus, number>;
  error: boolean;
}

const emptyCounts = () => ({ all: 0, pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 });

const digits = (s: string) => s.replace(/\D/g, "");

export function filterOrders(all: AdminOrder[], status: string, q: string) {
  let list = isOrderStatus(status) ? all.filter((o) => o.status === status) : all;
  const needle = q.trim().toLowerCase();
  if (needle) {
    const needleDigits = digits(needle);
    list = list.filter(
      (o) =>
        o.number.toLowerCase().includes(needle) ||
        o.fullName.toLowerCase().includes(needle) ||
        o.email.toLowerCase().includes(needle) ||
        (needleDigits.length >= 3 && (digits(o.phone).includes(needleDigits) || digits(o.number).includes(needleDigits))),
    );
  }
  return list;
}

// الفلترة في الكود (مناسبة لمتجر صغير/متوسط)؛ لو زادت الطلبات جدًا ننقلها لاستعلام قاعدة البيانات
export async function listOrders(params: { status?: string; q?: string; page?: number }): Promise<OrdersList> {
  try {
    const all = (await getDb().order.findMany({ orderBy: { createdAt: "desc" }, include: { items: true } })) as AdminOrder[];
    const counts = emptyCounts();
    counts.all = all.length;
    for (const o of all) if (isOrderStatus(o.status)) counts[o.status] += 1;

    const filtered = filterOrders(all, params.status ?? "", params.q ?? "");
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    const page = Math.min(pages, Math.max(1, Math.floor(params.page ?? 1) || 1));
    return { orders: filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: filtered.length, page, pages, counts, error: false };
  } catch {
    return { orders: [], total: 0, page: 1, pages: 1, counts: emptyCounts(), error: true };
  }
}

export async function getOrder(number: string): Promise<{ order: AdminOrder; images: Record<string, string> } | null> {
  try {
    const db = getDb();
    const order = (await db.order.findUnique({ where: { number }, include: { items: true } })) as AdminOrder | null;
    if (!order) return null;
    const products = (await db.product.findMany()) as { slug: string; image: string }[];
    return { order, images: Object.fromEntries(products.map((p) => [p.slug, p.image])) };
  } catch {
    return null;
  }
}

class StockError extends Error {}

export type ChangeResult = { ok: true } | { ok: false; error: "not_found" | "stock" | "server" };

// تغيير حالة الطلب مع ضبط المخزون:
// - الإلغاء يرجّع الكمية للمخزون (لو الطلب كان حاجزها)
// - فك الإلغاء يحجز الكمية من جديد، ويفشل لو المخزون لا يكفي
export async function changeOrderStatus(number: string, next: OrderStatus): Promise<ChangeResult> {
  try {
    const result = await getDb().$transaction(async (tx: any) => {
      const order = (await tx.order.findUnique({ where: { number }, include: { items: true } })) as AdminOrder | null;
      if (!order) return "not_found" as const;
      if (order.status === next) return "ok" as const;

      let stockReserved = order.stockReserved;
      const wasCancelled = order.status === "cancelled";

      if (next === "cancelled" && !wasCancelled && order.stockReserved) {
        for (const i of order.items) {
          await tx.product.updateMany({ where: { slug: i.productSlug }, data: { stock: { increment: i.qty } } });
        }
        stockReserved = false;
      }

      if (wasCancelled && next !== "cancelled") {
        for (const i of order.items) {
          const res = await tx.product.updateMany({
            where: { slug: i.productSlug, stock: { gte: i.qty } },
            data: { stock: { decrement: i.qty } },
          });
          if (res.count === 0 && (await tx.product.count({ where: { slug: i.productSlug } })) > 0) throw new StockError(i.productSlug);
        }
        stockReserved = true;
      }

      await tx.order.update({ where: { number }, data: { status: next, stockReserved } });
      return "ok" as const;
    });
    return result === "ok" ? { ok: true } : { ok: false, error: "not_found" };
  } catch (e) {
    return { ok: false, error: e instanceof StockError ? "stock" : "server" };
  }
}
