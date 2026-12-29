import { Headset, Leaf, ShieldCheck, Truck } from "lucide-react";
import { useTranslations } from "next-intl";

const items = [
  { key: "wood", Icon: Leaf },
  { key: "quality", Icon: ShieldCheck },
  { key: "delivery", Icon: Truck },
  { key: "support", Icon: Headset },
] as const;

export default function FeatureBar() {
  const t = useTranslations("Features");
  return (
    <section className="bg-sand">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-y-6 px-4 py-6 sm:px-6 lg:grid-cols-4 lg:divide-x lg:divide-forest/15 rtl:lg:divide-x-reverse">
        {items.map(({ key, Icon }) => (
          <li key={key} className="flex items-center justify-center gap-3">
            <Icon size={32} strokeWidth={1.4} className="shrink-0 text-forest" aria-hidden="true" />
            <div className="text-sm leading-snug">
              <p className="font-medium text-ink">{t(`${key}.title`)}</p>
              <p className="text-ink/70">{t(`${key}.text`)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
