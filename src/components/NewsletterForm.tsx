"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

type Status = "idle" | "loading" | "success" | "invalid" | "error";

export default function NewsletterForm() {
  const t = useTranslations("Footer");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus(res.status === 400 ? "invalid" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  const message =
    status === "success" ? t("subscribed") : status === "invalid" ? t("invalidEmail") : status === "error" ? t("error") : "";

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="flex overflow-hidden rounded-md bg-cream">
        <label htmlFor="newsletter-email" className="sr-only">
          {t("emailPlaceholder")}
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t("emailPlaceholder")}
          autoComplete="email"
          className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-ink placeholder:text-ink/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          aria-label={t("subscribe")}
          className="grid w-11 place-items-center border-s border-forest/20 text-forest transition-colors hover:bg-sand disabled:opacity-50"
        >
          <ArrowRight size={18} className="rtl:rotate-180" />
        </button>
      </div>
      <p role="status" className={`mt-2 min-h-5 text-xs ${status === "success" ? "text-cream" : "text-amber-200"}`}>
        {message}
      </p>
    </form>
  );
}
