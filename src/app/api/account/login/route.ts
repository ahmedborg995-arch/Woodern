import { NextResponse } from "next/server";
import { clearAttempts, clientIp, tooMany, verifyPassword, withSession } from "@/lib/customer-auth";
import { getDb } from "@/lib/db";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "").slice(0, 200);

  const key = `login:${clientIp(req)}:${email}`;
  if (tooMany(key)) return fail("locked", 429);

  try {
    const customer = await getDb().customer.findUnique({ where: { email } });
    if (!customer || !(await verifyPassword(password, customer.passwordHash))) return fail("invalid", 401);
    clearAttempts(key);
    return withSession(NextResponse.json({ ok: true }), customer.id);
  } catch (e) {
    console.error(e);
    return fail("server", 500);
  }
}
