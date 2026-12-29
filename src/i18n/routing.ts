import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "as-needed", // الإنجليزي على "/" والعربي على "/ar"
  localeDetection: false, // أول ما الموقع يفتح يبقى إنجليزي، والعربي لما المستخدم يختاره
});

export type Locale = (typeof routing.locales)[number];
