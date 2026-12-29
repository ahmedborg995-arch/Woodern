import { NextResponse } from "next/server";
import { getAllProducts, matchesSearch } from "@/lib/data";

export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 80);
  if (!q) return NextResponse.json({ results: [] });
  const all = await getAllProducts(sp.get("locale") === "ar" ? "ar" : "en");
  const results = all
    .filter((p) => matchesSearch(p, q))
    .slice(0, 5)
    .map(({ slug, name, image, price }) => ({ slug, name, image, price }));
  return NextResponse.json({ results });
}
