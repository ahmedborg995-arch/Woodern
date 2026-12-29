"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

const KEYS = ["details", "method", "payment", "review"] as const;

export default function Stepper({ step, onGo }: { step: number; onGo: (n: 1 | 2 | 3 | 4) => void }) {
  const t = useTranslations("Checkout");

  return (
    <nav aria-label={t("stepsLabel")}>
      <ol className="flex items-start lg:items-center">
        {KEYS.map((k, i) => {
          const n = (i + 1) as 1 | 2 | 3 | 4;
          const done = n < step;
          const current = n === step;
          return (
            <li key={k} className={`flex items-start lg:items-center ${i < KEYS.length - 1 ? "flex-1" : ""}`}>
              <button
                type="button"
                disabled={!done}
                onClick={() => onGo(n)}
                aria-current={current ? "step" : undefined}
                className="group flex flex-col items-center gap-2 text-center disabled:cursor-default lg:flex-row lg:gap-3 lg:text-start"
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full border text-sm transition-colors ${
                    current
                      ? "border-forest bg-forest text-cream"
                      : done
                        ? "border-forest bg-forest/10 text-forest group-hover:bg-forest/20"
                        : "border-forest/25 bg-cream text-ink/70"
                  }`}
                >
                  {done ? <Check size={16} aria-hidden="true" /> : n}
                </span>
                <span className={`text-xs sm:text-sm ${current ? "font-medium text-ink" : "text-ink/70"}`}>
                  {t(`steps.${k}`)}
                </span>
              </button>
              {i < KEYS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`mx-2 mt-[18px] h-px flex-1 lg:mx-4 lg:mt-0 ${done ? "bg-forest" : "bg-forest/20"}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
