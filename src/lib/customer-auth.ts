// حسابات العملاء: الباسورد مشفر بـ scrypt، والجلسة كوكي موقّعة بـ HMAC (للسيرفر فقط)
import { createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDb } from "./db";

export const CUSTOMER_COOKIE = "woodern_customer";
const TTL = 60 * 60 * 24 * 30; // 30 يوم

function secret() {
  const s = process.env.CUSTOMER_SESSION_SECRET || process.env.ADMIN_SESSION_SECRET || "";
  if (s.length < 32) throw new Error("CUSTOMER_SESSION_SECRET / ADMIN_SESSION_SECRET must be 32+ characters");
  return s;
}

const sign = (data: string) => createHmac("sha256", secret()).update(`customer:${data}`).digest("base64url");

function same(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => scrypt(password, salt, 64, (e, key) => (e ? reject(e) : resolve(key))));
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await derive(password, salt)).toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  return same(await derive(password, salt), Buffer.from(hash, "hex"));
}

export function withSession(res: NextResponse, customerId: string) {
  const payload = `${customerId}.${Math.floor(Date.now() / 1000) + TTL}`;
  res.cookies.set(CUSTOMER_COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TTL,
  });
  return res;
}

export async function getCustomer() {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  const [id, exp, sig] = token.split(".");
  if (!id || !exp || !sig) return null;
  if (!same(Buffer.from(sig), Buffer.from(sign(`${id}.${exp}`)))) return null;
  if (!(Number(exp) * 1000 > Date.now())) return null;
  return getDb().customer.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
}

// تحديد محاولات الدخول (في الذاكرة: لكل نسخة سيرفر)
const attempts = new Map<string, { count: number; reset: number }>();

export function tooMany(key: string, max = 5) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || entry.reset <= now) {
    attempts.set(key, { count: 1, reset: now + 15 * 60 * 1000 });
    return false;
  }
  entry.count += 1;
  return entry.count > max;
}

export function clearAttempts(key: string) {
  attempts.delete(key);
}

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
