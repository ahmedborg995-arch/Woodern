"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { useAccount } from "@/lib/account";

export default function WishlistButton({ slug, className = "" }: { slug: string; className?: string }) {
  const t = useTranslations("Products");
  const { wishlist, toggleWish } = useAccount();
  const on = wishlist.includes(slug);
  return (
    <button
      type="button"
      aria-label={t("addToWishlist")}
      aria-pressed={on}
      onClick={() => toggleWish(slug)}
      className={`grid size-9 place-items-center rounded-full bg-cream/85 text-forest transition-colors hover:bg-cream ${className}`}
    >
      <Heart size={18} className={on ? "fill-forest" : ""} />
    </button>
  );
}
