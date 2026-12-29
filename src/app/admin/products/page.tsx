import { money } from "@/lib/admin-i18n";
import { getAdminLang } from "@/lib/admin-lang";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search } from "lucide-react";
import AdminShell from "@/components/admin/AdminShell";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import { LOW_STOCK_LIMIT, getPendingOrders } from "@/lib/admin-data";
import { PRODUCTS_PAGE_SIZE, STOCK_FILTERS, listCategories, listProducts } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin();
  const { lang, tr } = await getAdminLang();
  const sp = await searchParams;
  const q = one(sp.q).slice(0, 100);
  const category = one(sp.category);
  const stock = STOCK_FILTERS.some((f) => f.key === one(sp.stock)) ? one(sp.stock) : "";
  const [data, categories, pending] = await Promise.all([
    listProducts({ q, category, stock, page: Number(one(sp.page)) || 1 }),
    listCategories(),
    getPendingOrders(),
  ]);

  const href = (over: { stock?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (category) p.set("category", category);
    const s = over.stock ?? stock;
    if (s) p.set("stock", s);
    if (over.page && over.page > 1) p.set("page", String(over.page));
    const qs = p.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  const from = data.total === 0 ? 0 : (data.page - 1) * PRODUCTS_PAGE_SIZE + 1;
  const to = Math.min(data.total, data.page * PRODUCTS_PAGE_SIZE);
  const control = "rounded-lg border border-forest/25 bg-cream py-2.5 text-sm focus:border-forest";

  return (
    <AdminShell active="products" pendingOrders={pending}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-medium text-forest">{tr("Products")}</h1>
          <p className="mt-1 text-sm text-ink/70">{tr("{n} products in total", { n: data.all })}</p>
        </div>
        <Link href="/admin/products/new" className="flex items-center gap-2 rounded-lg bg-forest px-5 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep">
          <Plus size={18} aria-hidden="true" /> {tr("Add product")}
        </Link>
      </div>

      {one(sp.saved) && <p role="status" className="mt-5 rounded-md border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">{tr("Product saved.")}</p>}
      {data.error && <p role="alert" className="mt-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">{tr("Couldn’t load products from the database.")}</p>}

      <form method="get" action="/admin/products" role="search" className="mt-6 flex flex-wrap gap-2">
        {stock && <input type="hidden" name="stock" value={stock} />}
        <div className="relative min-w-56 flex-1">
          <Search size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-ink/50" aria-hidden="true" />
          <input name="q" aria-label={tr("Search products")} defaultValue={q} placeholder={tr("Name or SKU")} className={`${control} w-full ps-10 pe-3`} />
        </div>
        <select key={category} name="category" aria-label={tr("Category")} defaultValue={category} className={`${control} px-3`}>
          <option value="">{tr("All categories")}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{lang === "ar" ? c.nameAr : c.nameEn}</option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-forest px-5 text-sm font-medium text-cream hover:bg-forest-deep">{tr("Search")}</button>
      </form>

      <nav aria-label={tr("Filter by stock")} className="mt-4 flex gap-2 overflow-x-auto pb-1">
        {STOCK_FILTERS.map((f) => (
          <Link
            key={f.key || "all"}
            href={href({ stock: f.key })}
            aria-current={f.key === stock ? "true" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm ${f.key === stock ? "border-forest bg-forest text-cream" : "border-forest/20 bg-cream hover:bg-sand"}`}
          >
            {tr(f.label)}
            <span className={`rounded-full px-2 text-xs ${f.key === stock ? "bg-white/20" : "bg-sand"}`}>{data.counts[f.key] ?? 0}</span>
          </Link>
        ))}
      </nav>

      <section aria-label={tr("Products")} className="mt-5 rounded-xl border border-forest/10 bg-white/50 p-2 sm:p-4">
        {data.products.length === 0 ? (
          <div className="px-4 py-16 text-center text-sm text-ink/65">
            {q || category || stock ? (
              <>
                {tr("No products match your filters.")} <Link href="/admin/products" className="text-wood underline underline-offset-2">{tr("Clear filters")}</Link>
              </>
            ) : (
              tr("No products yet. Use Add product to create the first one.")
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-forest/10 text-start text-ink/70">
                  {["Product", "Category", "Price", "Stock", "Homepage"].map((h) => (
                    <th key={h} scope="col" className="px-3 py-3 font-normal">{tr(h)}</th>
                  ))}
                  <th scope="col" className="px-3 py-3"><span className="sr-only">{tr("Actions")}</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-forest/10">
                {data.products.map((p) => (
                  <tr key={p.id} className="hover:bg-sand/40">
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <Image src={p.image} alt="" width={48} height={48} className="size-12 rounded-lg object-cover" />
                        <div>
                          <Link href={`/admin/products/${p.id}`} className="font-medium text-forest hover:underline">{lang === "ar" ? p.nameAr : p.nameEn}</Link>
                          <span className="block text-xs text-ink/60">{p.sku || tr("No SKU")}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">{lang === "ar" ? p.category.nameAr : p.category.nameEn}</td>
                    <td className="px-3 py-3">{money(p.price, lang)}</td>
                    <td className="px-3 py-3">
                      <span className={`inline-block rounded-md px-3 py-1 text-xs font-medium ${p.stock <= 0 ? "bg-red-100 text-red-700" : p.stock <= LOW_STOCK_LIMIT ? "bg-orange-100 text-orange-800" : "bg-emerald-100 text-emerald-800"}`}>
                        {p.stock <= 0 ? tr("Out of stock") : tr("{n} in stock", { n: p.stock })}
                      </span>
                    </td>
                    <td className="px-3 py-3">{tr(p.featured ? "Yes" : "No")}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link href={`/admin/products/${p.id}`} aria-label={tr("Edit {n}", { n: p.nameEn })} className="rounded-md border border-forest/25 p-1.5 hover:bg-sand">
                          <Pencil size={16} aria-hidden="true" />
                        </Link>
                        <DeleteProductButton id={p.id} name={p.nameEn} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data.total > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-forest/10 px-3 pt-4 text-sm text-ink/75">
            <p>{tr("Showing {from}–{to} of {total}", { from, to, total: data.total })}</p>
            <div className="flex items-center gap-2">
              {data.page > 1 && (
                <Link href={href({ page: data.page - 1 })} className="flex items-center gap-1 rounded-md border border-forest/25 px-3 py-1.5 hover:bg-sand">
                  <ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" /> {tr("Previous")}
                </Link>
              )}
              <span>{tr("Page {page} of {pages}", { page: data.page, pages: data.pages })}</span>
              {data.page < data.pages && (
                <Link href={href({ page: data.page + 1 })} className="flex items-center gap-1 rounded-md border border-forest/25 px-3 py-1.5 hover:bg-sand">
                  {tr("Next")} <ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </AdminShell>
  );
}
