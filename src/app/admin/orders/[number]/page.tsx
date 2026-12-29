import { dateLocale, money } from "@/lib/admin-i18n";
import { getAdminLang } from "@/lib/admin-lang";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import { PaymentChip, StatusChip } from "@/components/admin/StatusChip";
import { getPendingOrders } from "@/lib/admin-data";
import { ORDER_STATUSES, getOrder } from "@/lib/admin-orders";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

const SHIPPING: Record<string, string> = { standard: "Standard delivery", express: "Express delivery" };
const PAYMENT: Record<string, string> = { cod: "Cash on delivery", card: "Card", valu: "valU" };
const WOOD: Record<string, string> = { walnut: "Walnut", oak: "Oak" };

const MESSAGES: Record<string, { tone: "ok" | "error"; text: string }> = {
  updated: { tone: "ok", text: "Order status updated." },
  stock: { tone: "error", text: "Not enough stock to restore this order. Update the product stock first, then try again." },
  invalid: { tone: "error", text: "That status isn't valid." },
  server: { tone: "error", text: "Something went wrong while updating the order. Please try again." },
};

const card = "rounded-xl border border-forest/10 bg-white/50 p-5 sm:p-6";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireAdmin();
  const { lang, tr } = await getAdminLang();
  const { number } = await params;
  if (!/^WD-\d{6}$/.test(number)) notFound();
  const found = await getOrder(number);
  if (!found) notFound();
  const { order: o, images } = found;

  const sp = await searchParams;
  const egp = (n: number) => money(n, lang);
  const flash = sp.updated ? MESSAGES.updated : MESSAGES[one(sp.error)];
  const pending = await getPendingOrders();

  const when = o.createdAt.toLocaleString(dateLocale(lang), {
    month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo",
  });
  const waPhone = /^01\d{9}$/.test(o.phone) ? `2${o.phone}` : null; // واتساب برقم دولي (مصر +20)
  const itemsCount = o.items.reduce((s, i) => s + i.qty, 0);

  return (
    <AdminShell active="orders" pendingOrders={pending}>
      <Link href="/admin/orders" className="inline-flex items-center gap-2 text-sm text-ink/75 hover:text-forest">
        <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
        {tr("Orders")}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-medium text-forest">{tr("Order #{n}", { n: o.number })}</h1>
        <StatusChip status={o.status} />
      </div>
      <p className="mt-1 text-sm text-ink/70">{tr("Placed on {when}", { when })} · {tr("Items: {n}", { n: itemsCount })}</p>

      {flash && (
        <p
          role={flash.tone === "error" ? "alert" : "status"}
          className={`mt-5 rounded-md border px-4 py-3 text-sm ${
            flash.tone === "error" ? "border-red-300 bg-red-50 text-red-800" : "border-emerald-300 bg-emerald-50 text-emerald-900"
          }`}
        >
          {tr(flash.text)}
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
        <div className="space-y-6">
          <section aria-labelledby="items-title" className={card}>
            <h2 id="items-title" className="text-base font-medium text-ink">{tr("Items")}</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b border-forest/10 text-start text-ink/70">
                    <th scope="col" className="pb-3 font-normal">{tr("Product")}</th>
                    <th scope="col" className="pb-3 text-end font-normal">{tr("Price")}</th>
                    <th scope="col" className="pb-3 text-end font-normal">{tr("Qty")}</th>
                    <th scope="col" className="pb-3 text-end font-normal">{tr("Total")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-forest/10">
                  {o.items.map((i) => (
                    <tr key={i.id}>
                      <td className="py-3.5">
                        <span className="flex items-center gap-3">
                          <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-sand">
                            {images[i.productSlug] && <Image src={images[i.productSlug]} alt="" fill sizes="56px" className="object-cover" />}
                          </span>
                          <span>
                            <span className="block text-ink">{i.name}</span>
                            {i.wood && <span className="text-xs text-ink/65">{tr("Wood: {n}", { n: WOOD[i.wood] ?? i.wood })}</span>}
                          </span>
                        </span>
                      </td>
                      <td className="py-3.5 text-end">{egp(i.unitPrice)}</td>
                      <td className="py-3.5 text-end">{i.qty}</td>
                      <td className="py-3.5 text-end">{egp(i.unitPrice * i.qty)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <dl className="ms-auto mt-5 max-w-xs space-y-2 border-t border-forest/10 pt-4 text-sm">
              <div className="flex justify-between"><dt>{tr("Subtotal")}</dt><dd>{egp(o.subtotal)}</dd></div>
              {o.discount > 0 && (
                <div className="flex justify-between text-forest">
                  <dt>{tr("Discount")}{o.couponCode ? ` (${o.couponCode})` : ""}</dt>
                  <dd>-{egp(o.discount)}</dd>
                </div>
              )}
              <div className="flex justify-between"><dt>{tr("Shipping")}</dt><dd>{o.shipping === 0 ? tr("Included") : egp(o.shipping)}</dd></div>
              <div className="flex justify-between border-t border-forest/10 pt-3 text-base font-semibold text-forest">
                <dt>{tr("Total")}</dt><dd>{egp(o.total)}</dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="space-y-6">
          <section aria-labelledby="status-title" className={card}>
            <h2 id="status-title" className="text-base font-medium text-ink">{tr("Order status")}</h2>
            <form method="post" action={`/api/admin/orders/${o.number}/status`} className="mt-4 flex gap-2">
              <label htmlFor="status" className="sr-only">{tr("Status")}</label>
              <select
                id="status"
                name="status"
                defaultValue={o.status}
                className="min-w-0 flex-1 rounded-lg border border-forest/25 bg-cream px-3 py-2.5 text-sm focus:border-forest"
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>{tr(s)}</option>
                ))}
              </select>
              <button type="submit" className="rounded-lg bg-forest px-5 text-sm font-medium text-cream hover:bg-forest-deep">
                {tr("Update")}
              </button>
            </form>
            <p className="mt-3 text-xs leading-relaxed text-ink/65">
              {tr("Cancelling an order returns its items to stock. Reopening a cancelled order reserves them again.")}
            </p>
          </section>

          <section aria-labelledby="customer-title" className={card}>
            <h2 id="customer-title" className="text-base font-medium text-ink">{tr("Customer")}</h2>
            <p className="mt-3 text-sm font-medium">{o.fullName}</p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {o.email && (
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-forest" aria-hidden="true" />
                <a href={`mailto:${o.email}`} className="break-all hover:underline">{o.email}</a>
              </li>
              )}
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-forest" aria-hidden="true" />
                <a href={`tel:${o.phone}`} dir="ltr" className="hover:underline">{o.phone}</a>
              </li>
            </ul>
            {waPhone && (
              <a
                href={`https://wa.me/${waPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-lg border border-forest/25 px-4 py-2 text-sm hover:bg-sand"
              >
                <MessageCircle size={16} className="text-forest" aria-hidden="true" />
                {tr("Message on WhatsApp")}
              </a>
            )}
          </section>

          <section aria-labelledby="ship-title" className={card}>
            <h2 id="ship-title" className="text-base font-medium text-ink">{tr("Shipping")}</h2>
            <p className="mt-3 flex gap-2.5 text-sm leading-relaxed">
              <MapPin size={16} className="mt-1 shrink-0 text-forest" aria-hidden="true" />
              <span>
                {o.address}
                <br />
                {o.city}, {o.governorate}
              </span>
            </p>
            <p className="mt-3 text-sm text-ink/75">{tr(SHIPPING[o.shippingMethod] ?? o.shippingMethod)}</p>
          </section>

          <section aria-labelledby="pay-title" className={card}>
            <h2 id="pay-title" className="text-base font-medium text-ink">{tr("Payment")}</h2>
            <p className="mt-3 flex items-center gap-2 text-sm">
              <PaymentChip method={o.paymentMethod} />
              {tr(PAYMENT[o.paymentMethod] ?? o.paymentMethod)}
            </p>
            {o.paymentMethod === "cod" && o.status !== "delivered" && o.status !== "cancelled" && (
              <p className="mt-3 text-sm text-ink/75">{tr("Collect on delivery:")} <strong className="text-ink">{egp(o.total)}</strong></p>
            )}
          </section>
        </div>
      </div>
    </AdminShell>
  );
}
