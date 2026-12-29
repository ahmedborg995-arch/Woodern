import { LangToggle } from "@/components/admin/AdminLang";
import { getAdminLang } from "@/lib/admin-lang";
import Image from "next/image";
import { redirect } from "next/navigation";
import { adminConfigured } from "@/lib/admin-auth";
import { isAdmin } from "@/lib/admin-session";

const MESSAGES: Record<string, string> = {
  invalid: "Incorrect password. Please try again.",
  locked: "Too many attempts. Please try again in 15 minutes.",
  config: "Admin access isn't configured yet. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET (32+ characters) in your environment.",
};

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await isAdmin()) redirect("/admin");
  const { tr } = await getAdminLang();

  const raw = (await searchParams).error;
  const code = Array.isArray(raw) ? raw[0] : raw;
  const message = !adminConfigured() ? MESSAGES.config : code ? MESSAGES[code] : undefined;

  return (
    <main className="relative grid min-h-screen place-items-center bg-cream px-4">
      <div className="absolute end-4 top-4">
        <LangToggle />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-forest/10 bg-white/60 p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Image src="/images/logo.png" alt="" width={64} height={45} />
          <h1 className="font-display mt-3 text-3xl font-medium tracking-wide text-forest">WOODERN</h1>
          <p className="mt-1 text-sm text-ink/70">{tr("Admin sign in")}</p>
        </div>

        {message && (
          <p role="alert" className="mt-6 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {tr(message)}
          </p>
        )}

        <form method="post" action="/api/admin/login" className="mt-6">
          <label htmlFor="password" className="mb-2 block text-sm text-ink">
            {tr("Password")}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            className="w-full rounded-md border border-forest/25 bg-cream px-4 py-3 text-sm focus:border-forest"
          />
          <button type="submit" className="mt-5 w-full rounded-md bg-forest py-3 text-sm font-medium text-cream transition-colors hover:bg-forest-deep">
            {tr("Sign in")}
          </button>
        </form>
      </div>
    </main>
  );
}
