import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { getDb } from "@/lib/db";

// { slugs: [...], on: true } للإضافة، و on: false للحذف
export async function POST(req: Request) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ ok: false }, { status: 401 });

  const body = await req.json().catch(() => null);
  const slugs: string[] = (Array.isArray(body?.slugs) ? body.slugs : [])
    .filter((s: unknown): s is string => typeof s === "string")
    .slice(0, 100);
  const db = getDb();

  if (body?.on === false) {
    await db.wishlistItem.deleteMany({ where: { customerId: customer.id, productSlug: { in: slugs } } });
  } else {
    // نقبل المنتجات الموجودة فعلًا فقط
    const found = await db.product.findMany({ where: { slug: { in: slugs } }, select: { slug: true } });
    for (const { slug } of found) {
      await db.wishlistItem.upsert({
        where: { customerId_productSlug: { customerId: customer.id, productSlug: slug } },
        create: { customerId: customer.id, productSlug: slug },
        update: {},
      });
    }
  }
  return NextResponse.json({ ok: true });
}
