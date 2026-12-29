import { getAdminLang } from "@/lib/admin-lang";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { PaymentChip, StatusChip } from "@/components/admin/StatusChip";
import { dateLocale, money } from "@/lib/admin-i18n";
import { ORDER_STATUSES, PAGE_SIZE, isOrderStatus, listOrders } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { lang, tr } = await getAdminLang();
  const sp = await searchParams;
  const status = isOrderStatus(one(sp.status)) ? one(sp.status) : "";
  const q = one(sp.q).slice(0, 100);
  const data = await listOrders({ status, q, page: Number(one(sp.page)) || 1 });

  const href = (over: { status?: string; page?: number }) => {
    const p = new URLSearchParams();
    const s = over.status ?? status;
    if (s) p.set("status", s);
    if (q) p.set("q", q);
    if (over.page && over.page > 1) p.set("page", String(over.page));
    const qs = p.toString();
    return qs ? `/admin/orders?${qs}` : "/admin/orders";
  };

  const tabs = [{ key: "", label: tr("All"), count: data.counts.all }, ...ORDER_STATUSES.map((s) => ({ key: s, label: tr(s), count: data.counts[s] }))];
  const from = data.total === 0 ? 0 : (data.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(data.total, data.page * PAGE_SIZE);
  const fmt = (d: Date) => d.toLocaleDateString(dateLocale(lang), { month: "short", day: "numeric", year: "numeric", timeZone: "Africa/Cairo" });
  const time = (d: Date) => d.toLocaleTimeString(dateLocale(lang), { hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" });

  return (
    <AdminShell active="orders" pendingOrders={data.counts.pending + data.counts.processing}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest">{tr("Orders")}</h1>
          <p className="mt-1 text-sm text-ink/70">{tr("{n} orders in total", { n: data.counts.all })}</p>
        </div>
        <form method="get" action="/admin/orders" role="search" className="flex w-full max-w-md gap-2">
          {status && <input type="hidden" name="status" value={status} />}
          <label htmlFor="q" className="sr-only">
            {tr("Search orders")}
          </label>
          <div className="relative flex-1">
            <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink/50" aria-hidden="true" />
            <input
              id="q"
              name="q"
              defaultValue={q}
              placeholder={tr("Order number, name, email or phone")}
              className="w-full rounded-lg border border-forest/25 bg-cream py-2.5 ps-10 pe-3 text-sm focus:border-forest"
            />
          </div>
          <button type="submit" className="rounded-lg bg-forest px-5 text-sm font-medium text-cream hover:bg-forest-deep">
            {tr("Search")}
          </button>
        </form>
      </div>

      {data.error && (
        <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {tr("Couldn’t load orders from the database.")}
        </p>
      )}

      <nav aria-label={tr("Filter by status")} className="mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const active = t.key === status;
          return (
            <Link
              key={t.key || "all"}
              href={href({ status: t.key })}
              aria-current={active ? "true" : undefined}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition-colors ${
                active ? "border-forest bg-forest text-cream" : "border-forest/20 bg-cream text-ink hover:bg-sand"
              }`}
            >
              {t.label}
              <span className={`rounded-full px-2 text-xs ${active ? "bg-white/20" : "bg-sand"}`}>{t.count}</span>
            </Link>
          );
        })}
      </nav>

      <section aria-label={tr("Orders")} className="mt-5 rounded-xl border border-forest/10 bg-white/50 p-2 sm:p-4">
        {data.orders.length === 0 ? (
          <div className="px-4 py-16 text-center text-sm text-ink/65">
            {q || status ? (
              <>
                {tr("No orders match your filters.")}{" "}
                <Link href="/admin/orders" className="text-wood underline underline-offset-2">
                  {tr("Clear filters")}
                </Link>
              </>
            ) : (
              tr("No orders yet.")
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-forest/10 text-start text-ink/70">
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Order")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Customer")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Date")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Items")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Total")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Status")}</th>
                  <th scope="col" className="px-3 py-3 font-normal">{tr("Payment")}</th>
                  <th scope="col" className="px-3 py-3 font-normal"><span className="sr-only">{tr("Actions")}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {data.orders.map((o) => (
                  <tr key={o.number} className="hover:bg-sand/40">
                    <td className="px-3 py-3.5 font-medium">
                      <Link href={`/admin/orders/${o.number}`} className="text-forest hover:underline">
                        #{o.number}
                      </Link>
                    </td>
                    <td className="px-3 py-3.5">
                      {o.fullName}
                      <span className="block text-xs text-ink/60" dir="ltr">
                        {o.phone}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-ink/80">
                      {fmt(o.createdAt)}
                      <span className="block text-xs text-ink/60">{time(o.createdAt)}</span>
                    </td>
                    <td className="px-3 py-3.5">{o.items.reduce((s, i) => s + i.qty, 0)}</td>
                    <td className="px-3 py-3.5">{money(o.total, lang)}</td>
                    <td className="px-3 py-3.5">
                      <StatusChip status={o.status} />
                    </td>
                    <td className="px-3 py-3.5">
                      <PaymentChip method={o.paymentMethod} />
                    </td>
                    <td className="px-3 py-3.5 text-end">
                      <Link href={`/admin/orders/${o.number}`} className="rounded-md border border-forest/25 px-3 py-1.5 text-xs hover:bg-sand">
                        {tr("View")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.total > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 px-3 pt-4 text-sm text-ink/75">
            <p aria-live="polite">
              {tr("Showing {from}–{to} of {total}", { from, to, total: data.total })}
            </p>
            <div className="flex items-center gap-2">
              {data.page > 1 ? (
                <Link href={href({ page: data.page - 1 })} className="flex items-center gap-1 rounded-md border border-forest/25 px-3 py-1.5 hover:bg-sand">
                  <ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {tr("Previous")}
                </Link>
              ) : null}
              <span>
                {tr("Page {page} of {pages}", { page: data.page, pages: data.pages })}
              </span>
              {data.page < data.pages ? (
                <Link href={href({ page: data.page + 1 })} className="flex items-center gap-1 rounded-md border border-forest/25 px-3 py-1.5 hover:bg-sand">
                  {tr("Next")} <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />
                </Link>
              ) : null}
            </div>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
