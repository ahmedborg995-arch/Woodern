import { randomInt } from "node:crypto";
import { after, NextResponse } from "next/server";
import { validateContact, normalizePhone, toEnglishDigits, type ContactForm } from "@/lib/checkout";
import { getCustomer } from "@/lib/customer-auth";
import { getAllProducts } from "@/lib/data";
import { getDb } from "@/lib/db";
import { governorates } from "@/lib/egypt";
import { notifyNewOrder } from "@/lib/notify";
import { calcTotals } from "@/lib/pricing";
import { coupons, shippingMethods, type ShippingMethod } from "@/lib/site";

class OutOfStockError extends Error {}

const PAYMENT_METHODS = ["cod"] as const; // الدفع عند الاستلام فقط حاليًا

interface Body {
  items?: { slug?: unknown; wood?: unknown; qty?: unknown }[];
  contact?: Partial<ContactForm>;
  shippingMethod?: unknown;
  paymentMethod?: unknown;
  coupon?: unknown;
}

const bad = (error: string, extra: object = {}) => NextResponse.json({ ok: false, error, ...extra }, { status: 400 });

export async function POST(req: Request) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return bad("invalid");
  }

  const contact: ContactForm = {
    email: String(body.contact?.email ?? ""),
    phone: toEnglishDigits(String(body.contact?.phone ?? "")),
    fullName: String(body.contact?.fullName ?? ""),
    governorate: String(body.contact?.governorate ?? ""),
    city: String(body.contact?.city ?? ""),
    address: String(body.contact?.address ?? ""),
  };
  const errors = validateContact(contact);
  if (Object.keys(errors).length) return bad("validation", { fields: errors });

  const shippingMethod = String(body.shippingMethod) as ShippingMethod;
  if (!(shippingMethod in shippingMethods) || !shippingMethods[shippingMethod].enabled) return bad("shipping");
  const paymentMethod = String(body.paymentMethod);
  if (!(PAYMENT_METHODS as readonly string[]).includes(paymentMethod)) return bad("payment");

  // الأسعار تُحسب من الكتالوج في السيرفر، ولا نثق في أي سعر قادم من المتصفح
  const catalog = new Map((await getAllProducts("en")).map((p) => [p.slug, p]));
  const merged = new Map<string, { slug: string; wood: string; qty: number; name: string; unitPrice: number }>();
  for (const raw of Array.isArray(body.items) ? body.items : []) {
    const slug = String(raw.slug ?? "");
    const product = catalog.get(slug);
    const qty = Math.round(Number(raw.qty));
    if (!product || !Number.isFinite(qty) || qty < 1 || qty > 99) return bad("items");
    const wood = product.wood; // معلومة من المنتج وليست اختيارًا
    const key = `${slug}:${wood}`;
    const prev = merged.get(key);
    merged.set(key, { slug, wood, qty: (prev?.qty ?? 0) + qty, name: product.name, unitPrice: product.price });
  }
  const items = [...merged.values()];
  if (items.length === 0 || items.some((i) => i.qty > 99)) return bad("items");

  const couponCode = typeof body.coupon === "string" ? body.coupon.trim().toUpperCase() : "";
  const percent = couponCode ? coupons[couponCode] : 0;
  if (couponCode && !percent) return bad("coupon");

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const totals = calcTotals(subtotal, percent ?? 0, shippingMethod);
  const gov = governorates.find((g) => g.value === contact.governorate)!;

  // لو العميل مسجل دخوله نربط الطلب بحسابه
  const customer = await getCustomer().catch(() => null);

  try {
    const db = getDb();
    for (let attempt = 0; attempt < 5; attempt++) {
      const number = `WD-${randomInt(100000, 1000000)}`;
      try {
        // حجز المخزون وإنشاء الطلب في معاملة واحدة: لو فشل أي جزء يرجع كل شيء كما كان
        await db.$transaction(async (tx: any) => {
          for (const i of items) {
            const res = await tx.product.updateMany({
              where: { slug: i.slug, stock: { gte: i.qty } },
              data: { stock: { decrement: i.qty } },
            });
            // لو المنتج موجود في قاعدة البيانات ولا يكفي مخزونه نرفض الطلب
            if (res.count === 0 && (await tx.product.count({ where: { slug: i.slug } })) > 0) {
              throw new OutOfStockError(i.slug);
            }
          }
          await tx.order.create({
            data: {
              number,
              customerId: customer?.id ?? null,
              email: contact.email.trim().toLowerCase(),
              phone: normalizePhone(contact.phone),
              fullName: contact.fullName.trim(),
              governorate: gov.en,
              city: contact.city.trim(),
              address: contact.address.trim(),
              shippingMethod,
              paymentMethod,
              couponCode: percent ? couponCode : null,
              stockReserved: true,
              subtotal: totals.subtotal,
              discount: totals.discount,
              shipping: totals.shipping,
              total: totals.total,
              items: {
                create: items.map((i) => ({
                  productSlug: i.slug,
                  name: i.name,
                  wood: i.wood,
                  qty: i.qty,
                  unitPrice: i.unitPrice,
                })),
              },
            },
          });
        });
        // يُرسل بعد الرد حتى لا ينتظر العميل
        after(() =>
          notifyNewOrder({
            number,
            fullName: contact.fullName.trim(),
            phone: normalizePhone(contact.phone),
            governorate: gov.ar,
            city: contact.city.trim(),
            address: contact.address.trim(),
            total: totals.total,
            items,
          }),
        );
        return NextResponse.json({ ok: true, number, total: totals.total });
      } catch (e) {
        if (e instanceof OutOfStockError) {
          return NextResponse.json({ ok: false, error: "stock", slug: e.message }, { status: 409 });
        }
        // رقم الطلب مكرر (P2002): نجرب رقمًا آخر
        if ((e as { code?: string }).code !== "P2002") throw e;
      }
    }
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
