import { dateLocale, money } from "@/lib/admin-i18n";
import { getAdminLang } from "@/lib/admin-lang";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUp, Banknote, Package, ShoppingBag, Star, Users } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import SalesChart from "@/components/admin/SalesChart";
import { PaymentChip, StatusChip } from "@/components/admin/StatusChip";
import { LOW_STOCK_LIMIT, RANGES, getDashboardData, parseRange, type Kpi } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

function Delta({ value, labels }: { value: number | null; labels: [string, string] }) {
  if (value === null) return <span className="text-ink/50">—</span>;
  const up = value >= 0;
  const Icon = up ? ArrowUp : ArrowDown;
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${up ? "text-emerald-700" : "text-red-700"}`}>
      <Icon size={14} aria-hidden="true" />
      {Math.abs(value).toFixed(1)}%
      <span className="sr-only">{up ? labels[0] : labels[1]}</span>
    </span>
  );
}

function KpiCard({
  label,
  value,
  Icon,
  kpi,
  footer,
  tone,
  labels = ["", ""],
}: {
  label: string;
  value: string;
  Icon: typeof Package;
  kpi?: Kpi;
  footer: string;
  tone: string;
  labels?: [string, string];
}) {
  return (
    <div className="rounded-xl border border-forest/10 bg-white/50 p-5">
      <div className="flex items-center gap-4">
        <span className={`grid size-14 shrink-0 place-items-center rounded-full ${tone}`}>
          <Icon size={26} strokeWidth={1.4} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm text-ink/80">{label}</p>
          <p className="mt-1 text-2xl font-medium text-ink">{value}</p>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-ink/70">
        {kpi && <Delta value={kpi.delta} labels={labels} />}
        {footer}
      </p>
    </div>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

const card = "rounded-xl border border-forest/10 bg-white/50 p-5 sm:p-6";

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { lang, tr } = await getAdminLang();
  const range = parseRange((await searchParams).range);
  const d = await getDashboardData(range);
  const vs = tr("vs previous {n} days", { n: RANGES[range].days });
  const day = (key: string) => new Date(`${key}T00:00:00Z`).toLocaleDateString(dateLocale(lang), { month: "short", day: "numeric", timeZone: "UTC" });
  const egp = (n: number) => money(n, lang);

  return (
    <AdminShell active="dashboard" pendingOrders={d.pendingOrders}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-medium text-forest">{tr("Dashboard")}</h1>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink/70 sm:block">{day(d.series[0].key)} – {day(d.series[d.series.length - 1].key)}</span>
          <div role="group" aria-label={tr("Date range")} className="inline-flex overflow-hidden rounded-lg border border-forest/20 bg-cream text-sm">
            {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((k) => (
              <Link
                key={k}
                href={k === "30d" ? "/admin" : `/admin?range=${k}`}
                aria-current={k === range ? "true" : undefined}
                className={`px-4 py-2 transition-colors ${k === range ? "bg-forest text-cream" : "text-ink hover:bg-sand"}`}
              >
                {tr(RANGES[k].label)}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {d.error && (
        <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {tr("Couldn’t load data from the database.")}
        </p>
      )}

      <section aria-label={tr("Key numbers")} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <KpiCard labels={[tr("increase"), tr("decrease")]} label={tr("Total orders")} value={d.kpis.orders.value.toLocaleString("en-US")} Icon={ShoppingBag} kpi={d.kpis.orders} footer={vs} tone="bg-sand text-forest" />
        <KpiCard labels={[tr("increase"), tr("decrease")]} label={tr("Total revenue")} value={egp(d.kpis.revenue.value)} Icon={Banknote} kpi={d.kpis.revenue} footer={vs} tone="bg-amber-100 text-wood" />
        <KpiCard labels={[tr("increase"), tr("decrease")]} label={tr("Total products")} value={d.kpis.products.value.toLocaleString("en-US")} Icon={Package} kpi={d.kpis.products} footer={tr("vs before this period")} tone="bg-emerald-50 text-forest" />
        <KpiCard labels={[tr("increase"), tr("decrease")]} label={tr("Customers")} value={d.kpis.customers.value.toLocaleString("en-US")} Icon={Users} kpi={d.kpis.customers} footer={vs} tone="bg-orange-100 text-wood" />
        <KpiCard
          label={tr("Avg. rating")}
          value={d.kpis.rating.reviews ? `${d.kpis.rating.value.toFixed(1)} / 5` : "—"}
          Icon={Star}
          footer={tr("from {n} reviews", { n: d.kpis.rating.reviews })}
          tone="bg-sand text-forest"
        />
      </section>
      <p className="mt-2 text-xs text-ink/60">{tr("Cancelled orders are not counted.")}</p>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section aria-labelledby="sales-title" className={card}>
          <h2 id="sales-title" className="text-base font-medium text-ink">
            {tr("Sales overview")}
          </h2>
          <div className="mt-2">
            <SalesChart data={d.series.map((s) => ({ ...s, label: day(s.key) }))} />
          </div>
        </section>

        <section aria-labelledby="top-title" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="top-title" className="text-base font-medium text-ink">
              {tr("Top selling products")}
            </h2>
            <Link href="/admin/products" className="text-sm text-ink/80 hover:text-forest">
              {tr("View all")}
            </Link>
          </div>
          {d.topProducts.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/60">{tr("No sales in this period.")}</p>
          ) : (
            <ol className="mt-4 space-y-3">
              {d.topProducts.map((p, i) => (
                <li key={p.slug} className="flex items-center gap-3">
                  <span className="w-5 text-sm text-ink/70">{i + 1}</span>
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate text-ink">{p.name}</span>
                    <span className="text-xs text-ink/65">{tr("{n} sold", { n: p.sold })}</span>
                  </span>
                  <span className="shrink-0 text-sm text-ink">{egp(p.revenue)}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section aria-labelledby="orders-title" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="orders-title" className="text-base font-medium text-ink">
              {tr("Recent orders")}
            </h2>
            <Link href="/admin/orders" className="text-sm text-ink/80 hover:text-forest">
              {tr("View all")}
            </Link>
          </div>
          {d.recentOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/60">{tr("No orders yet.")}</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="border-b border-forest/10 text-start text-ink/70">
                    <th scope="col" className="pb-3 font-normal">{tr("Order ID")}</th>
                    <th scope="col" className="pb-3 font-normal">{tr("Customer")}</th>
                    <th scope="col" className="pb-3 font-normal">{tr("Date")}</th>
                    <th scope="col" className="pb-3 font-normal">{tr("Total")}</th>
                    <th scope="col" className="pb-3 font-normal">{tr("Status")}</th>
                    <th scope="col" className="pb-3 font-normal">{tr("Payment")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {d.recentOrders.map((o) => (
                    <tr key={o.number}>
                      <td className="py-3.5 text-ink">#{o.number}</td>
                      <td className="py-3.5">
                        <span className="flex items-center gap-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sand text-xs font-medium text-forest" aria-hidden="true">
                            {initials(o.customer)}
                          </span>
                          {o.customer}
                        </span>
                      </td>
                      <td className="py-3.5 text-ink/80">
                        {o.createdAt.toLocaleDateString(dateLocale(lang), { month: "short", day: "numeric", year: "numeric", timeZone: "Africa/Cairo" })}
                      </td>
                      <td className="py-3.5">{egp(o.total)}</td>
                      <td className="py-3.5">
                        <StatusChip status={o.status} />
                      </td>
                      <td className="py-3.5">
                        <PaymentChip method={o.paymentMethod} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section aria-labelledby="stock-title" className={card}>
          <div className="flex items-center justify-between">
            <h2 id="stock-title" className="text-base font-medium text-ink">
              {tr("Low stock products")}
            </h2>
            <Link href="/admin/products" className="text-sm text-ink/80 hover:text-forest">
              {tr("View all")}
            </Link>
          </div>
          {d.lowStock.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink/60">{tr("All products are well stocked.")}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {d.lowStock.map((p) => (
                <li key={p.slug} className="flex items-center gap-3">
                  <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-sand">
                    {p.image && <Image src={p.image} alt="" fill sizes="48px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate text-ink">{p.name}</span>
                    <span className="text-xs text-ink/65">{tr("Stock: {n} left", { n: p.stock })}</span>
                    <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-forest/10" role="presentation">
                      <span
                        className={`block h-full rounded-full ${p.stock <= 5 ? "bg-red-600" : "bg-amber-500"}`}
                        style={{ width: `${Math.max(6, Math.min(100, (p.stock / LOW_STOCK_LIMIT) * 60))}%` }}
                      />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
