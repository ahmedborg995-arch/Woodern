import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { getDb } from "@/lib/db";
import { UPLOAD_DIR, UPLOAD_NAME } from "@/lib/product-images";

export const dynamic = "force-dynamic";

// صورة المشاركة 1200×630 من الصورة الحقيقية للمنتج
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const product = await getDb().product.findUnique({ where: { slug }, select: { image: true } });
    if (!product) return new Response("Not found", { status: 404 });

    const name = path.basename(product.image);
    const file =
      product.image.startsWith("/uploads/") && UPLOAD_NAME.test(name)
        ? path.join(UPLOAD_DIR, name)
        : product.image.startsWith("/images/")
          ? path.join(process.cwd(), "public", "images", name)
          : null;
    if (!file) return new Response("Not found", { status: 404 });

    const jpg = await sharp(await readFile(file)).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer();
    return new Response(new Uint8Array(jpg), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
