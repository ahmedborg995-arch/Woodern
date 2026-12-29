import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { getDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ user: null, wishlist: [] });
  const items = await getDb().wishlistItem.findMany({ where: { customerId: customer.id }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ user: { name: customer.name }, wishlist: items.map((i) => i.productSlug) });
}
