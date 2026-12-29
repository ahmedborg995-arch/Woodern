"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// المفضلة: للزائر تتحفظ في المتصفح، ولو مسجل دخول تتحفظ في حسابه
const KEY = "woodern-wishlist";

interface AccountValue {
  ready: boolean;
  user: { name: string } | null;
  wishlist: string[];
  toggleWish: (slug: string) => void;
}

const AccountContext = createContext<AccountValue | null>(null);

function readLocal(): string[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data) ? data.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
}

function writeLocal(list: string[]) {
  try {
    if (list.length) localStorage.setItem(KEY, JSON.stringify(list));
    else localStorage.removeItem(KEY);
  } catch {
    // التخزين غير متاح: تعمل المفضلة داخل الجلسة فقط
  }
}

const send = (slugs: string[], on: boolean) =>
  fetch("/api/wishlist", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slugs, on }),
  });

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AccountValue["user"]>(null);
  const [wishlist, setWishlist] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      const local = readLocal();
      try {
        const res = await fetch("/api/account/me", { cache: "no-store" });
        if (!res.ok) throw new Error("me");
        const data = await res.json();
        if (data.user) {
          // ندمج ما اختاره قبل تسجيل الدخول مع حسابه
          if (local.length && (await send(local, true)).ok) writeLocal([]);
          setUser(data.user);
          setWishlist([...new Set<string>([...local, ...data.wishlist])]);
        } else {
          setWishlist(local);
        }
      } catch {
        setWishlist(local);
      }
      setReady(true);
    })();
  }, []);

  const toggleWish = useCallback(
    (slug: string) => {
      if (!ready) return;
      const on = !wishlist.includes(slug);
      const next = on ? [slug, ...wishlist] : wishlist.filter((s) => s !== slug);
      setWishlist(next);
      if (!user) return writeLocal(next);
      // لو فشل الحفظ نرجّع القلب كما كان
      const undo = () =>
        setWishlist((list) => (on ? list.filter((s) => s !== slug) : [slug, ...list]));
      send([slug], on).then((r) => !r.ok && undo(), undo);
    },
    [ready, user, wishlist],
  );

  const value = useMemo(() => ({ ready, user, wishlist, toggleWish }), [ready, user, wishlist, toggleWish]);
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountProvider>");
  return ctx;
}
