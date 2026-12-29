import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { ADMIN_COOKIE, verifySession } from "./lib/admin-auth";
import { routing } from "./i18n/routing";

const intl = createMiddleware(routing);

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (pathname === "/admin/login") return NextResponse.next();
    if (!(await verifySession(req.cookies.get(ADMIN_COOKIE)?.value))) {
      return NextResponse.redirect(new URL("/admin/login", req.url));
    }
    return NextResponse.next();
  }

  return intl(req);
}

export const config = {
  matcher: ["/admin/:path*", "/((?!api|admin|_next|_vercel|.*\\..*).*)"],
};
