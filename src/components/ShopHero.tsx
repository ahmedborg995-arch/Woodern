import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function ShopHero() {
  const t = useTranslations("Shop");
  const nav = useTranslations("Nav");
  return (
    <section className="relative isolate overflow-hidden bg-sand">
      <div className="absolute inset-y-0 end-0 -z-20 w-[75%] md:w-[70%]">
        <Image
          src="/images/shop-hero.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 70vw, 75vw"
          className="object-cover object-[70%_center] rtl:-scale-x-100"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-sand from-35% via-sand/80 to-transparent rtl:bg-linear-to-l" />

      <div className="mx-auto flex min-h-[290px] max-w-7xl flex-col justify-center px-4 py-10 sm:px-6 md:min-h-[230px] lg:px-14">
        <h1 className="font-display text-5xl font-medium text-forest md:text-6xl">{t("title")}</h1>
        <p className="mt-4 max-w-[17rem] leading-relaxed text-ink/85 sm:max-w-md">{t("body")}</p>
        <nav aria-label={t("breadcrumb")} className="mt-6">
          <ol className="flex items-center gap-2 text-sm">
            <li>
              <Link href="/" className="text-ink/85 hover:text-forest">
                {nav("home")}
              </Link>
            </li>
            <li aria-hidden="true">
              <ChevronRight size={14} className="text-ink/60 rtl:rotate-180" />
            </li>
            <li aria-current="page" className="text-wood">
              {t("title")}
            </li>
          </ol>
        </nav>
      </div>
    </section>
  );
}
