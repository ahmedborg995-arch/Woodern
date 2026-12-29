"use client";

import { useTranslations } from "next-intl";

export default function LogoutButton() {
  const t = useTranslations("Account");
  return (
    <button
      type="button"
      onClick={async () => {
        await fetch("/api/account/logout", { method: "POST" });
        window.location.reload();
      }}
      className="rounded-full border border-forest px-5 py-2 text-sm text-forest"
    >
      {t("logout")}
    </button>
  );
}
