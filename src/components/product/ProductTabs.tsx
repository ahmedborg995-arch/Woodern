"use client";

import { useId, useState } from "react";
import { CircleCheck, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

export interface Spec {
  label: string;
  value: string;
}

const TABS = ["description", "specifications", "care", "shipping"] as const;
type Tab = (typeof TABS)[number];

export default function ProductTabs({
  intro,
  description,
  highlights,
  specs,
  care,
  shipping,
}: {
  intro: string;
  description: string;
  highlights: string[];
  specs: Spec[];
  care: string[];
  shipping: string[];
}) {
  const t = useTranslations("Product");
  const id = useId();
  const [tab, setTab] = useState<Tab>("description");
  const [expanded, setExpanded] = useState(false);

  const specTable = (
    <dl className="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 text-sm">
      {specs.map((s) => (
        <div key={s.label} className="contents">
          <dt className="text-ink/80">{s.label}</dt>
          <dd className="text-ink">{s.value}</dd>
        </div>
      ))}
    </dl>
  );

  const bullets = (items: string[]) => (
    <ul className="space-y-2 text-sm text-ink/85">
      {items.map((i) => (
        <li key={i} className="flex gap-3">
          <CircleCheck size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-forest" aria-hidden="true" />
          {i}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="rounded-xl border border-forest/10 bg-sand/40">
      <div role="tablist" aria-label={t("tabs.label")} className="flex flex-wrap gap-x-5 border-b border-forest/10 px-4">
        {TABS.map((k) => (
          <button
            key={k}
            id={`${id}-tab-${k}`}
            role="tab"
            type="button"
            aria-selected={tab === k}
            aria-controls={`${id}-panel-${k}`}
            onClick={() => setTab(k)}
            className={`-mb-px border-b-2 py-2.5 text-sm transition-colors ${
              tab === k ? "border-forest font-medium text-forest" : "border-transparent text-ink/80 hover:text-forest"
            }`}
          >
            {t(`tabs.${k}`)}
          </button>
        ))}
      </div>

      <div className="p-4">
        <div id={`${id}-panel-description`} role="tabpanel" aria-labelledby={`${id}-tab-description`} hidden={tab !== "description"}>
          <div>
            <div>
              <div className={`space-y-3 text-sm leading-relaxed text-ink/85 ${expanded ? "" : "max-lg:line-clamp-4"}`}>
                <p>{intro}</p>
                <p>{description}</p>
              </div>
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                className="mt-3 flex items-center gap-2 text-sm text-forest lg:hidden"
              >
                {expanded ? t("readLess") : t("readMore")}
                <ChevronDown size={16} className={expanded ? "rotate-180" : ""} aria-hidden="true" />
              </button>
              <div className="mt-4 hidden lg:block">{bullets(highlights)}</div>
            </div>
          </div>
        </div>

        <div id={`${id}-panel-specifications`} role="tabpanel" aria-labelledby={`${id}-tab-specifications`} hidden={tab !== "specifications"}>
          <div className="max-w-md">{specTable}</div>
        </div>
        <div id={`${id}-panel-care`} role="tabpanel" aria-labelledby={`${id}-tab-care`} hidden={tab !== "care"}>
          {bullets(care)}
        </div>
        <div id={`${id}-panel-shipping`} role="tabpanel" aria-labelledby={`${id}-tab-shipping`} hidden={tab !== "shipping"}>
          {bullets(shipping)}
        </div>
      </div>
    </div>
  );
}
