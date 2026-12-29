import { NextResponse } from "next/server";
import { clientIp, hashPassword, tooMany, withSession } from "@/lib/customer-auth";
import { getDb } from "@/lib/db";

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (tooMany(`register:${clientIp(req)}`, 10)) return fail("locked", 429);

  const body = await req.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");
  if (name.length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200) {
    return fail("validation");
  }

  try {
    const customer = await getDb().customer.create({
      data: { name, email, passwordHash: await hashPassword(password) },
    });
    return withSession(NextResponse.json({ ok: true }), customer.id);
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return fail("exists", 409);
    console.error(e);
    return fail("server", 500);
  }
}
