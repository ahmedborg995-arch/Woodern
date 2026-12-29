"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function AuthForm() {
  const t = useTranslations("Account");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/account/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))),
      });
      const data = await res.json();
      if (data.ok) return window.location.reload();
      setError(data.error);
    } catch {
      setError("server");
    }
    setBusy(false);
  }

  const input = "mt-1 w-full rounded-md border border-forest/25 bg-cream px-4 py-3 text-base outline-none focus:border-forest";

  return (
    <div className="mx-auto mt-8 max-w-sm">
      <div className="grid grid-cols-2 gap-1 rounded-full bg-sand p-1">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => {
              setMode(m);
              setError("");
            }}
            className={`rounded-full py-2 text-sm ${mode === m ? "bg-forest text-cream" : "text-forest"}`}
          >
            {t(m)}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "register" && (
          <label className="block text-sm">
            {t("name")}
            <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={input} />
          </label>
        )}
        <label className="block text-sm">
          {t("email")}
          <input name="email" type="email" required dir="ltr" autoComplete="email" className={input} />
        </label>
        <label className="block text-sm">
          {t("password")}
          <input
            name="password"
            type="password"
            required
            dir="ltr"
            minLength={mode === "register" ? 8 : undefined}
            maxLength={200}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            className={input}
          />
          {mode === "register" && <span className="mt-1 block text-xs text-ink/60">{t("passwordHint")}</span>}
        </label>

        {error && (
          <p role="alert" className="text-sm text-red-700">
            {t(`errors.${error}` as "errors.server")}
          </p>
        )}

        <button type="submit" disabled={busy} className="w-full rounded-md bg-forest py-3.5 text-sm font-medium text-cream disabled:opacity-60">
          {busy ? t("wait") : t(mode)}
        </button>
      </form>
    </div>
  );
}
