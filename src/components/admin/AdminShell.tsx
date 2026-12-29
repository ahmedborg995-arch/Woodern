"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, LogOut, Menu, X } from "lucide-react";
import { NAV } from "./nav";
import { LangToggle, useAdminLang } from "./AdminLang";

export default function AdminShell({
  active,
  pendingOrders,
  children,
}: {
  active: string;
  pendingOrders: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { tr } = useAdminLang();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const logout = (
    <form action="/api/admin/logout" method="post">
      <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-4 py-1.5 text-sm text-cream/90 hover:bg-white/10">
        <LogOut size={20} strokeWidth={1.5} aria-hidden="true" />
        {tr("Logout")}
      </button>
    </form>
  );

  return (
    <div className="min-h-screen bg-cream">
      {open && <button type="button" aria-label={tr("Close menu")} className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}

      <aside
        className={`fixed inset-y-0 start-0 z-40 flex w-56 flex-col bg-forest-deep text-cream transition-transform lg:!translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <Image src="/images/logo.png" alt="" width={44} height={31} className="brightness-0 invert" />
            <span className="leading-none">
              <span className="font-display block text-2xl tracking-wide">WOODERN</span>
              <span className="mt-0.5 block text-[8px] tracking-[0.25em] text-cream/70">WOOD · DESIGN · LIVING</span>
            </span>
          </Link>
          <button type="button" aria-label={tr("Close menu")} className="grid size-8 place-items-center rounded-full hover:bg-white/10 lg:hidden" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        <nav aria-label={tr("Admin")} className="min-h-0 flex-1 overflow-y-auto px-3 [scrollbar-width:none]">
          <ul className="space-y-0.5">
            {NAV.map(({ key, href, label, Icon }) => (
              <li key={key}>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  aria-current={active === key ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                    active === key ? "bg-white/12 text-white" : "text-cream/85 hover:bg-white/8"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.5} aria-hidden="true" />
                  <span className="flex-1">{tr(label)}</span>
                  {key === "orders" && pendingOrders > 0 && (
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-xs">{pendingOrders}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-white/15 px-3 py-2">
          <div className="flex items-center gap-3 px-3 py-1">
            <span className="grid size-8 place-items-center rounded-full bg-sand text-sm font-medium text-forest">A</span>
            <span className="text-sm leading-tight">
              {tr("Admin")}
              <span className="block text-xs text-cream/70">{tr("Super Admin")}</span>
            </span>
          </div>
          {logout}
        </div>
      </aside>

      <div className="lg:ps-56">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-forest/10 bg-cream/95 px-4 backdrop-blur sm:px-8">
          <button type="button" aria-label={tr("Open menu")} aria-expanded={open} className="grid size-10 place-items-center rounded-lg text-forest hover:bg-sand lg:hidden" onClick={() => setOpen(true)}>
            <Menu size={24} />
          </button>
          <div className="ms-auto flex items-center gap-3">
            <LangToggle />
            <Link
              href="/admin/orders"
              aria-label={tr("Orders")}
              className="relative grid size-10 place-items-center rounded-full text-forest hover:bg-sand"
            >
              <Bell size={22} strokeWidth={1.5} />
              {pendingOrders > 0 && <span className="absolute end-2 top-2 size-2.5 rounded-full bg-forest ring-2 ring-cream" />}
            </Link>
            <span className="hidden items-center gap-2 text-sm sm:flex">
              <span className="grid size-9 place-items-center rounded-full bg-forest text-sm font-medium text-cream">A</span>
              {tr("Admin")}
            </span>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
