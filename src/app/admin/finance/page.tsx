import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { dayKey, getPendingOrders } from "@/lib/admin-data";
import { dateLocale, money } from "@/lib/admin-i18n";
import { getAdminLang } from "@/lib/admin-lang";
import { requireAdmin } from "@/lib/admin-session";
import { EXPENSE_CATEGORIES, getFinance } from "@/lib/finance";

export const dynamic = "force-dynamic";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const card = "rounded-xl border border-forest/10 bg-white/50 p-4 sm:p-6";
const input = "mt-1 w-full rounded-lg border border-forest/25 bg-cream px-3 py-2 text-sm focus:border-forest";

export default async function AdminFinancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { lang, tr } = await getAdminLang();
  const sp = await searchParams;
  const month = /^\d{4}-\d{2}$/.test(one(sp.month)) ? one(sp.month) : "";
  const [d, pending] = await Promise.all([getFinance(month), getPendingOrders()]);
  const editing = d.all.find((e) => e.id === one(sp.edit));
  const egp = (n: number) => money(n, lang);

  const stats = [
    { label: "Sales (delivered orders)", value: egp(d.sales), hint: tr("Orders: {n}", { n: d.salesCount }) },
    { label: "Expenses", value: egp(d.spent), hint: `${tr("Paid")}: ${egp(d.paid)}` },
    { label: "Net profit", value: egp(d.profit), hint: tr("Sales minus expenses"), tone: d.profit < 0 ? "text-red-700" : "text-emerald-700" },
    { label: "I still owe", value: egp(d.owedTotal), hint: tr("All periods"), tone: d.owedTotal > 0 ? "text-orange-800" : "" },
    { label: "Sales not delivered yet", value: egp(d.pendingSales), hint: tr("Not counted in profit") },
  ];

  return (
    <AdminShell active="finance" pendingOrders={pending}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-medium text-forest">{tr("Finance")}</h1>
        <form method="get" className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            {tr("Month")}
            <input key={month} type="month" name="month" defaultValue={month} className={input} />
          </label>
          <button type="submit" className="rounded-lg bg-forest px-4 py-2 text-sm text-cream">{tr("View")}</button>
          {month && <Link href="/admin/finance" className="rounded-lg border border-forest/25 px-4 py-2 text-sm">{tr("All periods")}</Link>}
        </form>
      </div>

      {d.error && <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{tr("Couldn’t load data from the database.")}</p>}
      {one(sp.done) && <p role="status" className="mt-5 rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">{tr(one(sp.done) === "deleted" ? "Expense deleted." : "Expense saved.")}</p>}
      {one(sp.error) && (
        <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {tr(one(sp.error) === "invalid" ? "Check the data. Paid can't be more than the amount." : "Couldn't save the expense. Try again.")}
        </p>
      )}

      <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => (
          <div key={s.label} className="rounded-xl border border-forest/10 bg-white/50 p-4">
            <p className="text-sm text-ink/75">{tr(s.label)}</p>
            <p className={`mt-1 text-2xl font-medium ${s.tone ?? ""}`}>{s.value}</p>
            <p className="mt-1 text-xs text-ink/60">{s.hint}</p>
          </div>
        ))}
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_2.2fr] xl:items-start">
        <div className="space-y-6">
          <section className={card}>
            <h2 className="font-medium">{tr(editing ? "Edit expense" : "Add expense")}</h2>
            <form key={editing?.id ?? one(sp.done)} method="post" action="/api/admin/expenses" className="mt-3 grid grid-cols-2 gap-3 text-sm">
              {editing && <input type="hidden" name="id" value={editing.id} />}
              <label className="col-span-2">
                {tr("What did you pay for?")}
                <input name="title" required maxLength={120} defaultValue={editing?.title} className={input} />
              </label>
              <label>
                {tr("Type")}
                <select name="category" defaultValue={editing?.category ?? "workmanship"} className={input}>
                  {Object.entries(EXPENSE_CATEGORIES).map(([k, v]) => (
                    <option key={k} value={k}>{tr(v)}</option>
                  ))}
                </select>
              </label>
              <label>
                {tr("Paid to")}
                <input name="payee" list="payees" maxLength={80} defaultValue={editing?.payee} className={input} />
                <datalist id="payees">
                  {d.payees.map((p) => <option key={p} value={p} />)}
                </datalist>
              </label>
              <label>
                {tr("Total amount")}
                <input name="amount" type="number" required min={1} step={1} defaultValue={editing?.amount} className={input} />
              </label>
              <label>
                {tr("Paid so far")}
                <input name="paid" type="number" min={0} step={1} defaultValue={editing?.paid ?? 0} className={input} />
              </label>
              <label className="col-span-2 flex items-center gap-2">
                <input type="checkbox" name="fullyPaid" className="size-4 accent-forest" />
                {tr("Paid in full")}
              </label>
              <label className="col-span-2">
                {tr("Date")}
                <input name="date" type="date" required defaultValue={editing ? editing.date.toISOString().slice(0, 10) : dayKey(new Date())} className={input} />
              </label>
              <label className="col-span-2">
                {tr("Notes")}
                <input name="note" maxLength={300} defaultValue={editing?.note} className={input} />
              </label>
              <button type="submit" className="rounded-lg bg-forest py-2.5 text-cream hover:bg-forest-deep">{tr("Save")}</button>
              {editing && <Link href="/admin/finance" className="rounded-lg border border-forest/25 py-2.5 text-center">{tr("Cancel")}</Link>}
            </form>
          </section>

          {d.owed.length > 0 && (
            <section className={card}>
              <h2 className="font-medium">{tr("Who I owe")}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {d.owed.map(([name, value]) => (
                  <li key={name} className="flex justify-between gap-3">
                    <span>{name}</span>
                    <span className="font-medium text-orange-800">{egp(value)}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <section className={card}>
          <h2 className="font-medium">{tr("Expenses")}</h2>
          {d.expenses.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/60">{tr("No expenses yet.")}</p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-forest/10 text-start text-ink/70">
                    {["Date", "Details", "Total", "Paid", "Remaining", "Actions"].map((h) => (
                      <th key={h} scope="col" className="px-2 py-2 text-start font-normal">{tr(h)}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {d.expenses.map((e) => (
                    <tr key={e.id}>
                      <td className="whitespace-nowrap px-2 py-3 text-ink/70">
                        {e.date.toLocaleDateString(dateLocale(lang), { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })}
                      </td>
                      <td className="px-2 py-3">
                        {e.title}
                        <span className="block text-xs text-ink/60">
                          {tr(EXPENSE_CATEGORIES[e.category] ?? e.category)}
                          {e.payee && ` · ${e.payee}`}
                          {e.note && ` · ${e.note}`}
                        </span>
                      </td>
                      <td className="px-2 py-3">{egp(e.amount)}</td>
                      <td className="px-2 py-3">{egp(e.paid)}</td>
                      <td className={`px-2 py-3 ${e.amount > e.paid ? "font-medium text-orange-800" : "text-ink/50"}`}>{egp(e.amount - e.paid)}</td>
                      <td className="px-2 py-3">
                        <div className="flex items-start gap-2">
                          <Link href={`/admin/finance?edit=${e.id}`} aria-label={tr("Edit {n}", { n: e.title })} className="rounded-md border border-forest/25 p-1.5 hover:bg-sand">
                            <Pencil size={15} aria-hidden="true" />
                          </Link>
                          <details>
                            <summary aria-label={tr("Delete {n}", { n: e.title })} className="list-none rounded-md border border-red-200 p-1.5 text-red-700">
                              <Trash2 size={15} aria-hidden="true" />
                            </summary>
                            <form method="post" action="/api/admin/expenses" className="mt-1">
                              <input type="hidden" name="id" value={e.id} />
                              <button type="submit" name="action" value="delete" className="rounded-md bg-red-700 px-3 py-1 text-xs text-white">{tr("Delete")}</button>
                            </form>
                          </details>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
