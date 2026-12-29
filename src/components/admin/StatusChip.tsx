"use client";

import { useAdminLang } from "@/components/admin/AdminLang";

const STATUS: Record<string, string> = {
  pending: "bg-orange-100 text-orange-800",
  processing: "bg-amber-100 text-amber-800",
  shipped: "bg-emerald-100 text-emerald-800",
  delivered: "bg-green-200 text-green-900",
  cancelled: "bg-red-100 text-red-700",
};

export function StatusChip({ status }: { status: string }) {
  const { tr } = useAdminLang();
  return (
    <span className={`inline-block rounded-md px-3 py-1 text-xs font-medium capitalize ${STATUS[status] ?? "bg-sand text-ink"}`}>
      {tr(status)}
    </span>
  );
}

const PAYMENT: Record<string, string> = { cod: "COD", card: "Card", valu: "valU" };

export function PaymentChip({ method }: { method: string }) {
  const { tr } = useAdminLang();
  return <span className="inline-block rounded-md bg-sand px-3 py-1 text-xs font-medium text-ink">{tr(PAYMENT[method] ?? method)}</span>;
}
