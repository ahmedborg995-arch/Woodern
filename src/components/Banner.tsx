import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Banner() {
  const t = useTranslations("Banner");
  return (
    <section className="mx-auto max-w-7xl px-4 pb-14 sm:px-6">
      <div className="relative isolate overflow-hidden rounded-2xl bg-forest-deep">
        <div className="absolute inset-y-0 end-0 -z-20 w-full md:w-3/4">
          <Image
            src="/images/banner.jpg"
            alt=""
            fill
            sizes="(min-width: 768px) 60vw, 100vw"
            className="object-cover rtl:-scale-x-100"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-forest-deep from-30% via-forest-deep/70 to-transparent rtl:bg-linear-to-l" />
        <div className="px-6 py-12 sm:px-12 md:py-14">
          <h2 className="font-display text-4xl font-medium text-cream">{t("title")}</h2>
          <p className="mt-2 max-w-xs text-cream/90">{t("text")}</p>
          <Link
            href="/shop?category=home-decor"
            className="mt-6 inline-flex rounded-full bg-cream px-6 py-2.5 text-sm font-medium text-forest transition-colors hover:bg-white"
          >
            {t("cta")}
          </Link>
        </div>
      </div>
    </section>
  );
}
