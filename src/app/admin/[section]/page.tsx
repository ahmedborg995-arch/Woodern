import { getAdminLang } from "@/lib/admin-lang";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import { NAV } from "@/components/admin/nav";
import { getPendingOrders } from "@/lib/admin-data";
import { requireAdmin } from "@/lib/admin-session";

export const dynamic = "force-dynamic";

export default async function AdminSectionPage({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { tr } = await getAdminLang();
  const { section } = await params;
  const item = NAV.find((n) => n.key === section && n.key !== "dashboard");
  if (!item) notFound();

  return (
    <AdminShell active={item.key} pendingOrders={await getPendingOrders()}>
      <h1 className="font-display text-4xl font-medium text-forest">{tr(item.label)}</h1>
      <div className="mt-6 rounded-xl border border-forest/10 bg-white/50 px-6 py-16 text-center">
        <item.Icon size={40} strokeWidth={1.2} className="mx-auto text-forest" aria-hidden="true" />
        <p className="mt-4 text-ink/75">{tr("This section is coming soon.")}</p>
      </div>
    </AdminShell>
  );
}
