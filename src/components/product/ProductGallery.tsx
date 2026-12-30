"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Leaf, Search, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import WishlistButton from "../WishlistButton";
import { imageAlt } from "@/lib/image-alts";

export default function ProductGallery({
  slug,
  images,
  name,
  badge,
}: {
  slug: string;
  images: string[];
  name: string;
  badge?: string | null;
}) {
  const t = useTranslations("Product");
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const altFor = (src: string, i: number) =>
    imageAlt(src, locale, i === 0 ? name : `${name} (${t("image", { n: i + 1, total: images.length })})`);
  const [zoom, setZoom] = useState(false);
  const multiple = images.length > 1;

  useEffect(() => {
    if (!zoom) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setZoom(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [zoom]);

  const thumbs = multiple && (
    <ul
      aria-label={t("gallery")}
      className="grid grid-cols-6 gap-2 lg:flex lg:w-12 lg:shrink-0 lg:flex-col xl:w-14"
    >
      {images.map((src, i) => (
        <li key={src} className="min-w-0">
          <button
            type="button"
            onClick={() => setActive(i)}
            aria-current={i === active}
            className={`relative block aspect-square w-full overflow-hidden rounded-lg border-2 transition-colors ${
              i === active ? "border-forest" : "border-transparent hover:border-forest/40"
            }`}
          >
            <Image src={src} alt={altFor(src, i)} fill sizes="96px" className="object-cover" />
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
      <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-sand lg:order-2 lg:aspect-[7/5]">
        <Image
          key={images[active]}
          src={images[active]}
          alt={altFor(images[active], active)}
          fill
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover"
        />

        {badge && (
          <span className="absolute start-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-forest px-4 py-2 text-xs font-medium tracking-wide text-cream uppercase rtl:tracking-normal lg:hidden">
            <Leaf size={14} aria-hidden="true" />
            {badge}
          </span>
        )}
        <WishlistButton slug={slug} className="absolute end-3 top-3 size-11 lg:hidden" />

        <button
          type="button"
          onClick={() => setZoom(true)}
          aria-label={t("zoom")}
          className="absolute end-4 top-4 hidden size-10 place-items-center rounded-full bg-cream/85 text-forest hover:bg-cream lg:grid"
        >
          <Search size={18} />
        </button>

        {multiple && (
          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2 lg:hidden">
            {images.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={t("image", { n: i + 1, total: images.length })}
                className={`size-2.5 rounded-full ${i === active ? "bg-forest" : "bg-cream/80"}`}
              />
            ))}
          </div>
        )}
      </div>

      {thumbs && <div className="lg:order-1">{thumbs}</div>}

      {zoom && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4" role="dialog" aria-modal="true" aria-label={name}>
          <button type="button" aria-label={t("close")} className="absolute inset-0 cursor-zoom-out" onClick={() => setZoom(false)} />
          <div className="relative aspect-[7/5] w-full max-w-5xl overflow-hidden rounded-xl">
            <Image src={images[active]} alt={altFor(images[active], active)} fill sizes="90vw" className="object-contain" />
          </div>
          <button
            type="button"
            aria-label={t("close")}
            onClick={() => setZoom(false)}
            className="absolute end-4 top-4 grid size-11 place-items-center rounded-full bg-cream text-forest"
          >
            <X size={22} />
          </button>
        </div>
      )}
    </div>
  );
}
