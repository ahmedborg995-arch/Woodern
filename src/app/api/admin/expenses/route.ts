import { NextResponse } from "next/server";
import { guard } from "@/lib/admin-product-save";
import { toEnglishDigits } from "@/lib/checkout";
import { getDb } from "@/lib/db";
import { EXPENSE_CATEGORIES } from "@/lib/finance";

export async function POST(req: Request) {
  const denied = await guard(req);
  if (denied) return denied;

  const back = (query: string) =>
    new NextResponse(null, { status: 303, headers: { Location: `/admin/finance?${query}` } });

  const form = await req.formData();
  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const money = (k: string) => Number(toEnglishDigits(text(k, 12)) || 0);
  const id = text("id", 40);

  try {
    const db = getDb();
    if (form.get("action") === "delete") {
      await db.expense.delete({ where: { id } });
      return back("done=deleted");
    }

    const title = text("title", 120);
    const category = text("category", 20);
    const amount = money("amount");
    const paid = form.get("fullyPaid") ? amount : money("paid");
    const date = new Date(`${text("date", 10)}T12:00:00Z`);
    const valid =
      title &&
      category in EXPENSE_CATEGORIES &&
      Number.isInteger(amount) && amount > 0 && amount <= 100_000_000 &&
      Number.isInteger(paid) && paid >= 0 && paid <= amount &&
      !Number.isNaN(date.getTime());
    if (!valid) return back(`error=invalid${id ? `&edit=${encodeURIComponent(id)}` : ""}`);

    const data = { title, category, payee: text("payee", 80), amount, paid, date, note: text("note", 300) };
    if (id) await db.expense.update({ where: { id }, data });
    else await db.expense.create({ data });
    return back("done=saved");
  } catch {
    return back("error=server");
  }
}
