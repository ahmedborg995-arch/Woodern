import { dayKey } from "./admin-data";
import { getDb } from "./db";

export const EXPENSE_CATEGORIES: Record<string, string> = {
  workmanship: "Workmanship",
  materials: "Materials",
  packaging: "Packaging",
  ads: "Advertising",
  shipping: "Shipping",
  hosting: "Server & domain",
  other: "Other",
};

export interface Expense {
  id: string;
  title: string;
  category: string;
  payee: string;
  amount: number;
  paid: number;
  date: Date;
  note: string;
}

const sum = <T>(list: T[], f: (x: T) => number) => list.reduce((s, x) => s + f(x), 0);

// month بصيغة 2026-12، أو فارغ لكل الفترات
export async function getFinance(month: string) {
  try {
    const db = getDb();
    const [allExpenses, orders] = await Promise.all([
      db.expense.findMany({ orderBy: [{ date: "desc" }, { createdAt: "desc" }] }) as Promise<Expense[]>,
      db.order.findMany({ where: { status: { not: "cancelled" } } }) as Promise<{ status: string; total: number; createdAt: Date }[]>,
    ]);
    const expenses = allExpenses.filter((e) => !month || e.date.toISOString().startsWith(month));
    const inMonth = orders.filter((o) => !month || dayKey(o.createdAt).startsWith(month));
    const delivered = inMonth.filter((o) => o.status === "delivered");

    // المديونية تُحسب من كل الفترات، حتى لا يختفي دين قديم مع فلتر الشهر
    const owed = new Map<string, number>();
    for (const e of allExpenses) {
      const rest = e.amount - e.paid;
      if (rest > 0) owed.set(e.payee || e.title, (owed.get(e.payee || e.title) ?? 0) + rest);
    }

    const sales = sum(delivered, (o) => o.total);
    const spent = sum(expenses, (e) => e.amount);
    const paid = sum(expenses, (e) => e.paid);
    return {
      expenses,
      sales,
      salesCount: delivered.length,
      pendingSales: sum(inMonth, (o) => o.total) - sales,
      spent,
      paid,
      profit: sales - spent,
      owed: [...owed.entries()].sort((a, b) => b[1] - a[1]),
      owedTotal: sum([...owed.values()], (v) => v),
      payees: [...new Set(allExpenses.map((e) => e.payee).filter(Boolean))],
      all: allExpenses,
      error: false,
    };
  } catch {
    return { expenses: [] as Expense[], sales: 0, salesCount: 0, pendingSales: 0, spent: 0, paid: 0, profit: 0, owed: [] as [string, number][], owedTotal: 0, payees: [] as string[], all: [] as Expense[], error: true };
  }
}
