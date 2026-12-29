import { Leaf, Phone, Truck } from "lucide-react";
import { useTranslations } from "next-intl";
import { site } from "@/lib/site";

export default function Announcement() {
  const t = useTranslations("Announcement");
  return (
    <div className="bg-forest-deep text-cream">
      <div className="mx-auto grid max-w-7xl grid-cols-3 items-center gap-3 px-4 py-2.5 text-[11px] leading-tight sm:px-6 md:text-sm">
        <p className="flex items-center gap-2 justify-self-start">
          <Truck size={20} strokeWidth={1.4} className="hidden shrink-0 sm:block" aria-hidden="true" />
          {t("shipping")}
        </p>
        <p className="flex items-center justify-center gap-2 text-center">
          <Leaf size={20} strokeWidth={1.4} className="hidden shrink-0 sm:block" aria-hidden="true" />
          {t("tagline")}
        </p>
        <a href={site.phoneHref} className="flex items-center gap-2 justify-self-end text-end hover:underline">
          <Phone size={20} strokeWidth={1.4} className="hidden shrink-0 sm:block" aria-hidden="true" />
          <span>
            {t("track")}
            <span className="block md:inline md:ms-2" dir="ltr">
              {site.phone}
            </span>
          </span>
        </a>
      </div>
    </div>
  );
}
