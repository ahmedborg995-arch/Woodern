"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCart } from "@/lib/cart";

export default function AddToCartButton({
  slug,
  wood,
  label,
  className,
  showAddedText = false,
  children,
}: {
  slug: string;
  wood: string;
  label?: string;
  className?: string;
  showAddedText?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("Products");
  const { add } = useCart();
  const [state, setState] = useState<"idle" | "added" | "stock" | "error">("idle");
  const added = state === "added";
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function onClick() {
    const res = await add(slug, wood, 1);
    setState(res.ok ? "added" : res.reason);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }

  const failed = state === "stock" ? t("maxReached") : state === "error" ? t("cartError") : "";

  return (
    <button type="button" aria-label={label} title={failed || undefined} onClick={onClick} className={className}>
      {added ? (
        <>
          <Check size={showAddedText ? 14 : 18} aria-hidden="true" />
          {showAddedText && t("added")}
        </>
      ) : failed ? (
        <>
          <Ban size={showAddedText ? 14 : 18} aria-hidden="true" />
          {showAddedText && failed}
        </>
      ) : (
        children
      )}
      <span role="status" className="sr-only">
        {added ? t("added") : failed}
      </span>
    </button>
  );
}
