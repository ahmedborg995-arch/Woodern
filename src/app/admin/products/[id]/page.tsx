import { getAdminLang } from "@/lib/admin-lang";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import ProductForm from "@/components/admin/ProductForm";
import { getPendingOrders } from "@/lib/admin-data";
import { getAdminProduct, listCategories } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { tr } = await getAdminLang();
  const product = await getAdminProduct((await params).id);
  if (!product) notFound();
  const [categories, pending] = await Promise.all([listCategories(), getPendingOrders()]);
  return (
    <AdminShell active="products" pendingOrders={pending}>
      <h1 className="font-display text-4xl font-medium text-forest">{tr("Edit product")}</h1>
      <p className="mt-1 text-sm text-ink/70">{product.nameEn}</p>
      <ProductForm categories={categories} product={product} />
    </AdminShell>
  );
}
