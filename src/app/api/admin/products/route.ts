import { guard, saveProduct } from "@/lib/admin-product-save";

export async function POST(req: Request) {
  return (await guard(req)) ?? saveProduct(req);
}
