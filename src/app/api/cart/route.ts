import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

// يتأكد إن الكميات المطلوبة في السلة لا تتعدى المخزون الحالي في قاعدة البيانات
export async function POST(req: Request) {
  let body: { items?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0 || items.length > 100) {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }

  // نجمع السطور المكررة لنفس المنتج قبل المقارنة
  const wanted = new Map<string, number>();
  for (const i of items) {
    const slug = typeof i?.slug === "string" ? i.slug : "";
    const qty = Number(i?.qty);
    if (!slug || !Number.isInteger(qty) || qty < 1 || qty > 99) {
      return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
    }
    wanted.set(slug, (wanted.get(slug) ?? 0) + qty);
  }

  try {
    const rows = await getDb().product.findMany({
      where: { slug: { in: [...wanted.keys()] } },
      select: { slug: true, stock: true, price: true, nameEn: true },
    });
    const stock = new Map(rows.map((r) => [r.slug, Math.max(0, r.stock)]));
    const over = [...wanted]
      .filter(([slug, qty]) => qty > (stock.get(slug) ?? 0))
      .map(([slug]) => ({ slug, stock: stock.get(slug) ?? 0 }));
    if (over.length) return NextResponse.json({ ok: false, error: "stock", items: over }, { status: 409 });
    return NextResponse.json({ ok: true, items: rows.map((r) => ({ slug: r.slug, name: r.nameEn, price: r.price })) });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
