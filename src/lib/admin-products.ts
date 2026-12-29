import { LOW_STOCK_LIMIT } from "./admin-data";
import { getDb } from "./db";

export const PRODUCTS_PAGE_SIZE = 20;
export const STOCK_FILTERS = [
  { key: "", label: "All" },
  { key: "low", label: "Low stock" },
  { key: "out", label: "Out of stock" },
] as const;

export interface AdminProduct {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  price: number;
  image: string;
  featured: boolean;
  wood: string;
  woodAr: string;
  oldPrice: number | null;
  badge: string | null;
  sku: string;
  gallery: string;
  dimensions: string;
  weightKg: number | null;
  stock: number;
  rating: number;
  categoryId: string;
  category: { nameEn: string; nameAr: string };
}

export interface AdminCategory {
  id: string;
  nameEn: string;
  nameAr: string;
}

const matchesStock = (p: AdminProduct, stock: string) =>
  stock === "out" ? p.stock <= 0 : stock === "low" ? p.stock > 0 && p.stock <= LOW_STOCK_LIMIT : true;

export async function listCategories(): Promise<AdminCategory[]> {
  try {
    return (await getDb().category.findMany({ orderBy: { order: "asc" } })) as AdminCategory[];
  } catch {
    return [];
  }
}

export async function listProducts(params: { q: string; category: string; stock: string; page: number }) {
  try {
    const all = (await getDb().product.findMany({ orderBy: { createdAt: "desc" }, include: { category: true } })) as AdminProduct[];
    const needle = params.q.trim().toLowerCase();
    const base = all.filter(
      (p) =>
        (!params.category || p.categoryId === params.category) &&
        (!needle || [p.nameEn, p.nameAr, p.sku].some((v) => v.toLowerCase().includes(needle))),
    );
    const counts: Record<string, number> = {};
    for (const f of STOCK_FILTERS) counts[f.key] = base.filter((p) => matchesStock(p, f.key)).length;
    const filtered = base.filter((p) => matchesStock(p, params.stock));
    const pages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PAGE_SIZE));
    const page = Math.min(pages, Math.max(1, Math.floor(params.page) || 1));
    const products = filtered.slice((page - 1) * PRODUCTS_PAGE_SIZE, page * PRODUCTS_PAGE_SIZE);
    return { products, total: filtered.length, all: all.length, counts, page, pages, error: false };
  } catch {
    return { products: [] as AdminProduct[], total: 0, all: 0, counts: {} as Record<string, number>, page: 1, pages: 1, error: true };
  }
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  return (await getDb().product.findUnique({ where: { id }, include: { category: true } })) as AdminProduct | null;
}
