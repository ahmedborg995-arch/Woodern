import type { Metadata } from "next";

// رابط الموقع: SITE_URL (الدومين الأساسي)، وإلا دومين Railway
export function siteUrl() {
  const railway = process.env.RAILWAY_PUBLIC_DOMAIN;
  const url = process.env.SITE_URL || (railway ? `https://${railway}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}

export const localePath = (locale: string, path: string) =>
  locale === "ar" ? `/ar${path === "/" ? "" : path}` : path;

// canonical و hreflang و og لصفحة واحدة
export function pageMeta({
  locale,
  path,
  title,
  description,
  image = "/images/og.jpg",
}: {
  locale: string;
  path: string;
  title: string;
  description: string;
  image?: string;
}): Metadata {
  const base = siteUrl();
  const url = base + localePath(locale, path);
  const images = [{ url: base + image, width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { en: base + path, ar: base + localePath("ar", path), "x-default": base + path },
    },
    openGraph: { type: "website", siteName: "WOODERN", locale: locale === "ar" ? "ar_EG" : "en_US", url, title, description, images },
    twitter: { card: "summary_large_image", title, description, images: [base + image] },
  };
}
