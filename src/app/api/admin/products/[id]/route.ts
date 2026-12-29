import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { fail, guard, saveProduct } from "@/lib/admin-product-save";
import { getDb } from "@/lib/db";
import { removeUploads } from "@/lib/product-images";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  return (await guard(req)) ?? saveProduct(req, (await params).id);
}

// الطلبات القديمة تحتفظ باسم المنتج وسعره، فالحذف لا يؤثر عليها
export async function DELETE(req: Request, { params }: Ctx) {
  const denied = await guard(req);
  if (denied) return denied;
  try {
    const db = getDb();
    const product = await db.product.findUnique({ where: { id: (await params).id } });
    if (!product) return fail("This product no longer exists.", 404);
    await db.product.delete({ where: { id: product.id } });
    await removeUploads([product.image, ...product.gallery.split(",")]);
    revalidatePath("/", "layout");
    return NextResponse.json({ ok: true });
  } catch {
    return fail("Couldn't delete the product. Try again.", 500);
  }
}
