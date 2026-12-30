import { getDb } from "./db";
import { categories as seedCategories } from "./catalog";
import { PRICE_MAX, PRICE_MIN } from "./site";

export type Locale = "en" | "ar";
export type SortKey = "featured" | "price-asc" | "price-desc" | "rating";
export type ViewMode = "grid" | "list";

export interface CategoryView {
  slug: string;
  name: string;
  image: string;
}

export interface ProductView {
  slug: string;
  name: string;
  desc: string;
  image: string;
  price: number;
  rating: number;
  reviewCount: number;
  featured: boolean;
  wood: string;
  oldPrice: number | null;
  badge: string | null;
  categorySlug: string;
  sku: string;
  gallery: string[];
  dimensions: string;
  weightKg: number | null;
  stock: number;
  searchText: string; // الاسم والوصف باللغتين (للبحث)
}

// توحيد الحروف العربية حتى يجد "مرايه" كلمة "مرآة" بدون تشكيل أو همزات
export function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();
}

export function matchesSearch(p: ProductView, q: string) {
  return normalizeSearch(q)
    .split(/\s+/)
    .every((word) => p.searchText.includes(word));
}

export async function getCategories(locale: Locale): Promise<CategoryView[]> {
  try {
    const rows = await getDb().category.findMany({ orderBy: { order: "asc" } });
    if (rows.length > 0) {
      return rows.map((c) => ({
        slug: c.slug,
        name: locale === "ar" ? c.nameAr : c.nameEn,
        image: c.image,
      }));
    }
  } catch {
    // قاعدة البيانات غير جاهزة: نستخدم البيانات الافتراضية
  }
  return seedCategories
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((c) => ({
      slug: c.slug,
      name: locale === "ar" ? c.nameAr : c.nameEn,
      image: c.image,
    }));
}

export async function getAllProducts(locale: Locale): Promise<ProductView[]> {
  try {
    const rows = await getDb().product.findMany({ include: { category: true } });
    return rows.map((p) => ({
      slug: p.slug,
      name: locale === "ar" ? p.nameAr : p.nameEn,
      desc: locale === "ar" ? p.descAr : p.descEn,
      image: p.image,
      price: p.price,
      rating: p.rating,
      reviewCount: p.reviewCount,
      featured: p.featured,
      wood: locale === "ar" ? p.woodAr || p.wood : p.wood,
      oldPrice: p.oldPrice,
      badge: p.badge,
      categorySlug: p.category.slug,
      sku: p.sku,
      gallery: p.gallery ? p.gallery.split(",").filter(Boolean) : [p.image],
      dimensions: p.dimensions,
      weightKg: p.weightKg,
      stock: Math.max(0, p.stock),
      searchText: normalizeSearch(
        [p.nameEn, p.nameAr, p.descEn, p.descAr, p.sku, p.wood, p.woodAr, p.category.nameEn, p.category.nameAr].join(" "),
      ),
    }));
  } catch {
    // قاعدة البيانات غير جاهزة: لا نعرض أي منتجات
    return [];
  }
}

export async function getProduct(locale: Locale, slug: string): Promise<ProductView | null> {
  const all = await getAllProducts(locale);
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getRelatedProducts(locale: Locale, product: ProductView, count = 4): Promise<ProductView[]> {
  const others = (await getAllProducts(locale)).filter((p) => p.slug !== product.slug);
  // منتجات نفس القسم أولًا ثم الأعلى تقييمًا
  others.sort(
    (a, b) =>
      Number(b.categorySlug === product.categorySlug) - Number(a.categorySlug === product.categorySlug) ||
      b.rating - a.rating,
  );
  return others.slice(0, count);
}

export async function getFeaturedProducts(locale: Locale): Promise<ProductView[]> {
  const all = await getAllProducts(locale);
  return all
    .filter((p) => p.featured)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 4);
}

// ---------- صفحة المتجر ----------

export interface ShopQuery {
  q: string;
  categories: string[];
  woods: string[];
  min: number;
  max: number;
  sort: SortKey;
  view: ViewMode;
  limit: number;
}

export const PAGE_SIZE = 12;

const SORTS: SortKey[] = ["featured", "price-asc", "price-desc", "rating"];

type RawParams = Record<string, string | string[] | undefined>;

function first(v: string | string[] | undefined) {
  return Array.isArray(v) ? v[0] : v;
}

function list(v: string | string[] | undefined) {
  return (first(v) ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

function num(v: string | string[] | undefined, fallback: number) {
  const n = Number(first(v));
  return Number.isFinite(n) && first(v) !== undefined && first(v) !== "" ? n : fallback;
}

export function parseShopQuery(params: RawParams): ShopQuery {
  const sort = first(params.sort) as SortKey;
  let min = Math.max(PRICE_MIN, Math.min(PRICE_MAX, num(params.min, PRICE_MIN)));
  let max = Math.max(PRICE_MIN, Math.min(PRICE_MAX, num(params.max, PRICE_MAX)));
  if (min > max) [min, max] = [max, min];
  return {
    q: (first(params.q) ?? "").trim().slice(0, 80),
    categories: list(params.category),
    woods: list(params.wood),
    min,
    max,
    sort: SORTS.includes(sort) ? sort : "featured",
    view: first(params.view) === "list" ? "list" : "grid",
    limit: Math.min(240, Math.max(PAGE_SIZE, Math.round(num(params.limit, PAGE_SIZE)))),
  };
}

export interface ShopResult {
  products: ProductView[];
  total: number;
  categoryCounts: Record<string, number>;
  woodCounts: Record<string, number>;
}

function inPrice(p: ProductView, q: ShopQuery) {
  // طرفا السلايدر يعنيان "بدون حد"، حتى لا تختفي منتجات أرخص أو أغلى من مداه
  return (q.min <= PRICE_MIN || p.price >= q.min) && (q.max >= PRICE_MAX || p.price <= q.max);
}

export async function getShopProducts(locale: Locale, q: ShopQuery): Promise<ShopResult> {
  const every = await getAllProducts(locale);
  const all = q.q ? every.filter((p) => matchesSearch(p, q.q)) : every;

  // كل فلتر يُحسب عدّاده مع تطبيق باقي الفلاتر عليه
  const byCategory = (p: ProductView) => q.categories.length === 0 || q.categories.includes(p.categorySlug);
  const byWood = (p: ProductView) => q.woods.length === 0 || q.woods.includes(p.wood);

  const categoryCounts: Record<string, number> = {};
  all.filter((p) => byWood(p) && inPrice(p, q)).forEach((p) => {
    categoryCounts[p.categorySlug] = (categoryCounts[p.categorySlug] ?? 0) + 1;
  });
  const woodCounts: Record<string, number> = {};
  all.filter((p) => byCategory(p) && inPrice(p, q)).forEach((p) => {
    woodCounts[p.wood] = (woodCounts[p.wood] ?? 0) + 1;
  });

  const filtered = all.filter((p) => byCategory(p) && byWood(p) && inPrice(p, q));

  const sorted = filtered.slice().sort((a, b) => {
    switch (q.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating || b.reviewCount - a.reviewCount;
      default:
        // المميّز: المنتجات ذات الشارة أولًا ثم الأكثر تقييمًا
        return (
          Number(!!b.badge) - Number(!!a.badge) ||
          Number(b.featured) - Number(a.featured) ||
          b.rating - a.rating
        );
    }
  });

  return {
    products: sorted.slice(0, q.limit),
    total: sorted.length,
    categoryCounts,
    woodCounts,
  };
}
