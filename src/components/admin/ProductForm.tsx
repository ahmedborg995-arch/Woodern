"use client";

import { useAdminLang } from "@/components/admin/AdminLang";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { AdminCategory, AdminProduct } from "@/lib/admin-products";

const input = "mt-1 w-full rounded-lg border border-forest/25 bg-cream px-3 py-2.5 text-sm focus:border-forest";
const card = "rounded-xl border border-forest/10 bg-white/50 p-4 sm:p-6";

export default function ProductForm({ categories, product }: { categories: AdminCategory[]; product?: AdminProduct }) {
  const { lang, tr } = useAdminLang();
  const router = useRouter();
  const [kept, setKept] = useState<string[]>(product ? (product.gallery ? product.gallery.split(",").filter(Boolean) : [product.image]) : []);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach(URL.revokeObjectURL);
  }, [files]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    kept.forEach((u) => data.append("keep", u));
    files.forEach((f) => data.append("images", f));
    setBusy(true);
    setError("");
    try {
      const res = await fetch(product ? `/api/admin/products/${product.id}` : "/api/admin/products", { method: "POST", body: data });
      const body = await res.json();
      if (!body.ok) {
        setError(body.error);
        setBusy(false);
        return;
      }
      router.push("/admin/products?saved=1");
      router.refresh();
    } catch {
      setError("Couldn't save the product. Check your connection and try again.");
      setBusy(false);
    }
  }

  const field = (name: string, label: string, value: string | number | null | undefined, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm">
      {label}
      <input name={name} defaultValue={value ?? ""} className={input} {...props} />
    </label>
  );

  const thumb = (src: string, main: boolean, onRemove: () => void, onMain?: () => void) => (
    <li key={src} className="relative w-28">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-28 rounded-lg border border-forest/15 object-cover" />
      <button type="button" aria-label={tr("Remove image")} onClick={onRemove} className="absolute end-1 top-1 grid size-6 place-items-center rounded-full bg-ink/70 text-white">
        <X size={14} />
      </button>
      {main ? (
        <span className="mt-1 block text-center text-xs text-forest">{tr("Main image")}</span>
      ) : onMain ? (
        <button type="button" onClick={onMain} className="mt-1 block w-full text-xs text-wood underline">
          {tr("Make main")}
        </button>
      ) : null}
    </li>
  );

  return (
    <form onSubmit={submit} className="mt-6 grid max-w-5xl gap-5 lg:grid-cols-3">
      {product && <input type="hidden" name="originalStock" value={product.stock} />}
      <div className="space-y-5 lg:col-span-2">
        <div className={`${card} grid gap-4 sm:grid-cols-2`}>
          {field("nameEn", tr("Name (English)"), product?.nameEn, { required: true, maxLength: 120 })}
          {field("nameAr", tr("Name (Arabic)"), product?.nameAr, { required: true, maxLength: 120, dir: "rtl" })}
          <label className="block text-sm sm:col-span-2">
            {tr("Description (English)")}
            <textarea name="descEn" rows={4} maxLength={2000} defaultValue={product?.descEn} className={input} />
          </label>
          <label className="block text-sm sm:col-span-2">
            {tr("Description (Arabic)")}
            <textarea name="descAr" rows={4} maxLength={2000} dir="rtl" defaultValue={product?.descAr} className={input} />
          </label>
        </div>

        <div className={card}>
          <label className="block text-sm">
            {tr("Images (up to 6, JPG, PNG or WebP, 4 MB each)")}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              className={input}
              onChange={(e) => {
                const picked = Array.from(e.target.files ?? []);
                setFiles((f) => [...f, ...picked].slice(0, Math.max(0, 6 - kept.length)));
                e.target.value = "";
              }}
            />
          </label>
          <ul className="mt-4 flex flex-wrap gap-3">
            {kept.map((u, i) =>
              thumb(u, i === 0, () => setKept((k) => k.filter((x) => x !== u)), () => setKept((k) => [u, ...k.filter((x) => x !== u)])),
            )}
            {previews.map((u, i) => thumb(u, kept.length === 0 && i === 0, () => setFiles((f) => f.filter((_, j) => j !== i))))}
          </ul>
        </div>
      </div>

      <div className="space-y-5">
        <div className={`${card} space-y-4`}>
          {field("price", tr("Price (EGP)"), product?.price, { required: true, type: "number", min: 1, step: 1 })}
          {field("oldPrice", tr("Crossed-out price (optional)"), product?.oldPrice, { type: "number", min: 1, step: 1 })}
          {field("stock", tr("Stock"), product?.stock ?? 0, { required: true, type: "number", min: 0, step: 1 })}
          <label className="block text-sm">
            {tr("Category")}
            <select name="categoryId" required defaultValue={product?.categoryId ?? ""} className={input}>
              <option value="" disabled>{tr("Choose a category")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{lang === "ar" ? c.nameAr : c.nameEn}</option>
              ))}
            </select>
          </label>
          {field("wood", tr("Wood type (English)"), product?.wood, { maxLength: 40 })}
          {field("woodAr", tr("Wood type (Arabic)"), product?.woodAr, { maxLength: 40, dir: "rtl" })}
          {field("rating", tr("Rating (0 to 5)"), product?.rating || "", { type: "number", min: 0, max: 5, step: 0.1 })}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="featured" defaultChecked={product?.featured} className="size-4 accent-forest" />
            {tr("Show on homepage")}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="bestSeller" defaultChecked={product?.badge === "best-seller"} className="size-4 accent-forest" />
            {tr("Best seller badge")}
          </label>
        </div>
        <div className={`${card} space-y-4`}>
          {field("sku", tr("SKU"), product?.sku, { maxLength: 40 })}
          {field("dimensions", tr("Dimensions (cm)"), product?.dimensions, { placeholder: "28 × 16 × 13", maxLength: 60 })}
          {field("weightKg", tr("Weight (kg)"), product?.weightKg, { type: "number", min: 0.01, step: 0.01 })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 lg:col-span-3">
        <button type="submit" disabled={busy} className="rounded-lg bg-forest px-6 py-2.5 text-sm font-medium text-cream hover:bg-forest-deep disabled:opacity-60">
          {tr(busy ? "Saving…" : "Save product")}
        </button>
        <Link href="/admin/products" className="rounded-lg border border-forest/25 px-5 py-2.5 text-sm hover:bg-sand">{tr("Cancel")}</Link>
        {error && <p role="alert" className="text-sm text-red-700">{tr(error)}</p>}
      </div>
    </form>
  );
}
