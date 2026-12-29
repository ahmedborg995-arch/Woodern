"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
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
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onClick() {
    add(slug, wood, 1);
    setAdded(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button type="button" aria-label={label} onClick={onClick} className={className}>
      {added ? (
        <>
          <Check size={showAddedText ? 14 : 18} aria-hidden="true" />
          {showAddedText && t("added")}
        </>
      ) : (
        children
      )}
      <span role="status" className="sr-only">
        {added ? t("added") : ""}
      </span>
    </button>
  );
}
