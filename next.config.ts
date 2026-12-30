import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // صفحات ISR (كل 60 ثانية): أقصى مدة يقدّم فيها الكاش نسخة قديمة 5 دقايق بدل سنة
  expireTime: 300,
};

export default withNextIntl(nextConfig);
