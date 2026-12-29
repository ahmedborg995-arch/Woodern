"use client";

import { useAdminLang } from "@/components/admin/AdminLang";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const { tr } = useAdminLang();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      const body = await res.json();
      if (!body.ok) return setError(body.error);
      setConfirming(false);
      router.refresh();
    } catch {
      setError("Couldn't delete the product. Try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!confirming) {
    return (
      <button type="button" aria-label={tr("Delete {n}", { n: name })} onClick={() => setConfirming(true)} className="rounded-md border border-red-200 p-1.5 text-red-700 hover:bg-red-50">
        <Trash2 size={16} aria-hidden="true" />
      </button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      {error && <span role="alert" className="text-xs text-red-700">{tr(error)}</span>}
      <button type="button" disabled={busy} onClick={remove} className="rounded-md bg-red-700 px-3 py-1.5 text-xs text-white disabled:opacity-60">
        {tr(busy ? "Deleting…" : "Delete")}
      </button>
      <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="rounded-md border border-forest/25 px-3 py-1.5 text-xs">
        {tr("Cancel")}
      </button>
    </span>
  );
}
