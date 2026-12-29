import { NextResponse } from "next/server";
import { changeOrderStatus, isOrderStatus } from "@/lib/admin-orders";
import { isAdmin } from "@/lib/admin-session";

const redirect = (req: Request, path: string) => NextResponse.redirect(new URL(path, req.url), 303);

export async function POST(req: Request, { params }: { params: Promise<{ number: string }> }) {
  if (!(await isAdmin())) return redirect(req, "/admin/login");

  // حماية إضافية من الطلبات القادمة من مواقع أخرى
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return new NextResponse("Forbidden", { status: 403 });

  const { number } = await params;
  const base = `/admin/orders/${encodeURIComponent(number)}`;
  const form = await req.formData().catch(() => null);
  const status = String(form?.get("status") ?? "");

  if (!/^WD-\d{6}$/.test(number) || !isOrderStatus(status)) return redirect(req, `${base}?error=invalid`);

  const result = await changeOrderStatus(number, status);
  if (result.ok) return redirect(req, `${base}?updated=1`);
  if (result.error === "not_found") return redirect(req, "/admin/orders");
  return redirect(req, `${base}?error=${result.error}`);
}
