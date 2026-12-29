import { getAdminLang } from "@/lib/admin-lang";
import AdminShell from "@/components/admin/AdminShell";
import ProductForm from "@/components/admin/ProductForm";
import { getPendingOrders } from "@/lib/admin-data";
import { listCategories } from "@/lib/admin-products";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin();
  const { tr } = await getAdminLang();
  const [categories, pending] = await Promise.all([listCategories(), getPendingOrders()]);
  return (
    <AdminShell active="products" pendingOrders={pending}>
      <h1 className="font-display text-4xl font-medium text-forest">{tr("Add product")}</h1>
      <ProductForm categories={categories} />
    </AdminShell>
  );
}
