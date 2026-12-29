import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, verifySession } from "./admin-auth";

// يُستدعى في كل صفحة أدمن (حماية إضافية فوق الـ middleware)
export async function requireAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!(await verifySession(token))) redirect("/admin/login");
}

export async function isAdmin() {
  return verifySession((await cookies()).get(ADMIN_COOKIE)?.value);
}
