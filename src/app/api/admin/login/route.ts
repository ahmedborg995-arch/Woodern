import { NextResponse } from "next/server";
import { ADMIN_COOKIE, SESSION_TTL, adminConfigured, checkPassword, createSession } from "@/lib/admin-auth";

// تحديد بسيط لمحاولات الدخول (في الذاكرة: يعمل لكل نسخة سيرفر)
const attempts = new Map<string, { count: number; reset: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function back(req: Request, error: string) {
  return NextResponse.redirect(new URL(`/admin/login?error=${error}`, req.url), 303);
}

export async function POST(req: Request) {
  if (!adminConfigured()) return back(req, "config");

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const entry = attempts.get(ip);
  if (entry && entry.reset > now && entry.count >= MAX_ATTEMPTS) return back(req, "locked");

  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") ?? "");

  if (!(await checkPassword(password))) {
    const fresh = entry && entry.reset > now ? entry : { count: 0, reset: now + WINDOW_MS };
    fresh.count += 1;
    attempts.set(ip, fresh);
    return back(req, "invalid");
  }

  attempts.delete(ip);
  const res = NextResponse.redirect(new URL("/admin", req.url), 303);
  res.cookies.set(ADMIN_COOKIE, await createSession(), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL,
  });
  return res;
}
