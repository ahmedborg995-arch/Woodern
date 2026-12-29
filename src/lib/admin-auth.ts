// مصادقة الأدمن: كوكي موقّعة بـ HMAC (WebCrypto فقط، فتعمل في الـ middleware وفي السيرفر)

export const ADMIN_COOKIE = "woodern_admin";
export const SESSION_TTL = 60 * 60 * 8; // 8 ساعات

const enc = new TextEncoder();

function secret() {
  return process.env.ADMIN_SESSION_SECRET ?? "";
}

export function adminConfigured() {
  return !!process.env.ADMIN_PASSWORD && secret().length >= 32;
}

function toB64Url(bytes: ArrayBuffer) {
  let bin = "";
  new Uint8Array(bytes).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sign(data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return toB64Url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function checkPassword(input: string) {
  if (!adminConfigured()) return false;
  // نقارن بصمتين متساويتين الطول بدل النصوص مباشرة
  const [a, b] = await Promise.all([sign(`pw:${input}`), sign(`pw:${process.env.ADMIN_PASSWORD}`)]);
  return safeEqual(a, b);
}

export async function createSession(now = Date.now()) {
  const payload = String(Math.floor(now / 1000) + SESSION_TTL);
  return `${payload}.${await sign(`session:${payload}`)}`;
}

export async function verifySession(token: string | null | undefined, now = Date.now()) {
  if (!token || !adminConfigured()) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !/^\d+$/.test(payload)) return false;
  if (!safeEqual(sig, await sign(`session:${payload}`))) return false;
  return Number(payload) * 1000 > now;
}
