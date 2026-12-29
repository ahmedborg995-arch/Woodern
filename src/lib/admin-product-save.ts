import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { toEnglishDigits } from "./checkout";
import { getDb } from "./db";
import { isAdmin } from "./admin-session";
import { MAX_IMAGE_BYTES, removeUploads, saveImage } from "./product-images";

const MAX_IMAGES = 6;

export const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function guard(req: Request) {
  if (!(await isAdmin())) return fail("Your session has ended. Log in again.", 401);
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return fail("Forbidden", 403);
  return null;
}

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

// بدون id = إضافة منتج جديد، ومع id = تعديل
export async function saveProduct(req: Request, id?: string) {
  const form = await req.formData().catch(() => null);
  if (!form) return fail("Couldn't read the form. The images may be too large.");

  const text = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const number = (k: string) => {
    const v = toEnglishDigits(text(k, 20));
    return v === "" ? NaN : Number(v);
  };

  const nameEn = text("nameEn", 120);
  const nameAr = text("nameAr", 120);
  const price = number("price");
  const stock = number("stock");
  const weight = text("weightKg", 20) ? number("weightKg") : null;
  const categoryId = text("categoryId", 40);
  const wood = text("wood", 40);
  const woodAr = text("woodAr", 40);
  const oldPrice = text("oldPrice", 20) ? number("oldPrice") : null;
  const rating = text("rating", 10) ? number("rating") : 0;

  if (!nameEn || !nameAr) return fail("Enter the product name in English and Arabic.");
  if (!Number.isInteger(price) || price < 1 || price > 1_000_000) return fail("Price must be a whole number above 0.");
  if (!Number.isInteger(stock) || stock < 0 || stock > 100_000) return fail("Stock must be a whole number, 0 or more.");
  if (weight !== null && !(weight > 0 && weight <= 1000)) return fail("Weight must be a number above 0.");
  if (oldPrice !== null && !(Number.isInteger(oldPrice) && oldPrice > price && oldPrice <= 1_000_000))
    return fail("The crossed-out price must be a whole number higher than the price.");
  if (!(rating >= 0 && rating <= 5)) return fail("Rating must be between 0 and 5.");

  try {
    const db = getDb();
    if (!(await db.category.findUnique({ where: { id: categoryId } }))) return fail("Choose a category.");
    const current = id ? await db.product.findUnique({ where: { id } }) : null;
    if (id && !current) return fail("This product no longer exists.", 404);

    const oldImages: string[] = current ? (current.gallery ? current.gallery.split(",").filter(Boolean) : [current.image]) : [];
    // نقبل فقط الصور الموجودة أصلًا في المنتج
    const kept = form.getAll("keep").map(String).filter((u) => oldImages.includes(u));
    const files = form.getAll("images").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (kept.length + files.length === 0) return fail("Add at least one image.");
    if (kept.length + files.length > MAX_IMAGES) return fail(`A product can have up to ${MAX_IMAGES} images.`);
    if (files.some((f) => f.size > MAX_IMAGE_BYTES)) return fail("Each image must be 4 MB or smaller.");

    const added: string[] = [];
    try {
      for (const f of files) {
        const url = await saveImage(f);
        if (!url) {
          await removeUploads(added);
          return fail("Images must be JPG, PNG or WebP.");
        }
        added.push(url);
      }
      const gallery = [...kept, ...added];
      const data = {
        nameEn,
        nameAr,
        descEn: text("descEn", 2000),
        descAr: text("descAr", 2000),
        price,
        categoryId,
        wood,
        woodAr,
        oldPrice,
        rating: Math.round(rating * 10) / 10,
        badge: form.get("bestSeller") ? "best-seller" : null,
        featured: !!form.get("featured"),
        sku: text("sku", 40),
        dimensions: text("dimensions", 60),
        weightKg: weight,
        image: gallery[0],
        gallery: gallery.join(","),
      };

      if (current) {
        // لو المخزون اتغير (طلب جديد مثلًا) أثناء التعديل لا نكتب فوقه
        const originalStock = number("originalStock");
        const stockData = stock === originalStock ? {} : { stock };
        const res = await db.product.updateMany({
          where: { id: current.id, ...(stock === originalStock ? {} : { stock: originalStock }) },
          data: { ...data, ...stockData },
        });
        if (res.count === 0) {
          await removeUploads(added);
          return fail("Stock changed while you were editing. Reload the page and try again.", 409);
        }
        await removeUploads(oldImages.filter((u) => !gallery.includes(u)));
      } else {
        const base = slugify(nameEn);
        let slug = base;
        for (let n = 2; await db.product.findUnique({ where: { slug } }); n++) slug = `${base}-${n}`;
        await db.product.create({ data: { ...data, slug, stock } });
      }
    } catch (e) {
      await removeUploads(added);
      throw e;
    }

    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Couldn't save the product. Try again.", 500);
  }
}
