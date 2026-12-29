import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Hero() {
  const t = useTranslations("Hero");
  return (
    <section className="relative isolate overflow-hidden bg-bark">
      <div className="absolute inset-y-0 end-0 -z-20 w-full lg:w-[68%]">
        <Image
          src="/images/hero.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 68vw, 100vw"
          className="object-cover object-center rtl:-scale-x-100"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-bark from-30% via-bark/75 to-bark/10 rtl:bg-linear-to-l" />

      <div className="mx-auto flex min-h-[440px] max-w-7xl flex-col justify-center px-4 py-16 sm:px-6 md:min-h-[500px]">
        <p className="text-xs tracking-[0.25em] text-cream/80 uppercase rtl:tracking-normal rtl:normal-case sm:text-sm">
          {t("eyebrow")}
        </p>
        <h1 className="font-display mt-4 text-6xl leading-none font-medium tracking-wide text-cream rtl:tracking-normal sm:text-7xl md:text-8xl">
          {t("title")}
        </h1>
        <p className="font-display mt-3 text-3xl text-cream md:text-4xl">{t("subtitle")}</p>
        <p className="mt-5 max-w-sm leading-relaxed text-cream/90">{t("body")}</p>
        <Link
          href="/shop"
          className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-cream transition-colors hover:bg-forest-deep"
        >
          {t("cta")}
          <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
