"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Lock, MapPin, Package, Phone, ShieldCheck, ShoppingBag, Truck, User, Award } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Breadcrumb from "@/components/Breadcrumb";
import { Link, useRouter } from "@/i18n/navigation";
import { useCart } from "@/lib/cart";
import { track } from "@/lib/analytics";
import { validateContact, type ContactForm, type FormErrors } from "@/lib/checkout";
import type { ProductView } from "@/lib/data";
import { citySuggestions, governorates } from "@/lib/egypt";
import { formatPrice } from "@/lib/format";
import { calcTotals } from "@/lib/pricing";
import { shippingMethods, type ShippingMethod } from "@/lib/site";
import OrderSummary from "./OrderSummary";
import Stepper from "./Stepper";

type Step = 1 | 2 | 3 | 4;

const ADDRESS_KEY = "woodern-address";
const EMPTY: ContactForm = { email: "", phone: "", fullName: "", governorate: "", city: "", address: "" };
const inputCls =
  "w-full rounded-md border bg-cream px-4 py-3 text-sm text-ink placeholder:text-ink/45 focus:border-forest";

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-ink">
        {label} <span className="text-red-700" aria-hidden="true">*</span>
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink/65">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default function CheckoutView({ products }: { products: ProductView[] }) {
  const t = useTranslations("Checkout");
  const nav = useTranslations("Nav");
  const shop = useTranslations("Shop");
  const cartT = useTranslations("Cart");
  const prod = useTranslations("Product");
  const currency = useTranslations("Products")("currency");
  const locale = useLocale();
  const router = useRouter();
  const { lines, ready, coupon } = useCart();

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<ContactForm>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saveAddress, setSaveAddress] = useState(false);
  const [method, setMethod] = useState<ShippingMethod>("standard");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // العنوان المحفوظ على هذا الجهاز
  useEffect(() => {
    try {
      const raw = localStorage.getItem(ADDRESS_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        setForm({ ...EMPTY, ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(saved?.[k] ?? "")])) });
        setSaveAddress(true);
      }
    } catch {
      // تجاهل
    }
  }, []);

  // نقل التركيز لعنوان الخطوة الجديدة
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView?.({ block: "start", behavior: "smooth" });
  }, [step]);

  const money = (n: number) => formatPrice(n, locale, currency);
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const items = lines.flatMap((l) => {
    const product = bySlug.get(l.slug);
    return product ? [{ ...l, product }] : [];
  });
  const subtotal = items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const totals = calcTotals(subtotal, coupon?.percent ?? 0, method);
  const trackItems = items.map((i) => ({ slug: i.slug, name: i.product.name, price: i.product.price, qty: i.qty }));

  // InitiateCheckout مرة واحدة لما صفحة الدفع تفتح وفيها منتجات
  const tracked = useRef(false);
  useEffect(() => {
    if (!ready || tracked.current || items.length === 0) return;
    tracked.current = true;
    track("checkout", trackItems, totals.total);
  });

  const woodLabel = (w: string) => (w === "walnut" || w === "oak" ? shop(`woods.${w}`) : w);
  const govLabel = (v: string) => {
    const g = governorates.find((x) => x.value === v);
    return g ? (locale === "ar" ? g.ar : g.en) : v;
  };

  const set = (k: keyof ContactForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value, ...(k === "governorate" ? { city: "" } : {}) }));
    if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
  };
  const err = (k: keyof ContactForm) => (errors[k] ? t(`errors.${errors[k]}` as "errors.required") : undefined);
  const a11y = (k: keyof ContactForm) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `co-${k}-error` : undefined,
  });
  const border = (k: keyof ContactForm) => (errors[k] ? "border-red-600" : "border-forest/25");

  function submitDetails(e: React.FormEvent) {
    e.preventDefault();
    const found = validateContact(form);
    setErrors(found);
    const first = (Object.keys(EMPTY) as (keyof ContactForm)[]).find((k) => found[k]);
    if (first) {
      document.getElementById(`co-${first}`)?.focus();
      return;
    }
    try {
      if (saveAddress) localStorage.setItem(ADDRESS_KEY, JSON.stringify(form));
      else localStorage.removeItem(ADDRESS_KEY);
    } catch {
      // تجاهل
    }
    setStep(2);
  }

  async function placeOrder() {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ slug, wood, qty }) => ({ slug, wood, qty })),
          contact: form,
          shippingMethod: method,
          paymentMethod: "cod",
          coupon: coupon?.code ?? null,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.number) {
        track("purchase", trackItems, data.total ?? totals.total, data.number);
        router.push(`/checkout/success?order=${data.number}`);
        return;
      }
      if (res.status === 409) {
        setSubmitError(t("orderErrorStock"));
      } else if (data?.fields) {
        setErrors(data.fields);
        setStep(1);
        setSubmitError(t("errors.fix"));
      } else {
        setSubmitError(res.status >= 500 ? t("orderErrorServer") : t("orderError"));
      }
    } catch {
      setSubmitError(t("orderErrorServer"));
    }
    setSubmitting(false);
  }

  const header = (
    <>
      <h1 className="font-display text-4xl font-medium text-forest sm:text-5xl">{t("title")}</h1>
      <div className="mt-4">
        <Breadcrumb
          label={shop("breadcrumb")}
          items={[{ label: nav("home"), href: "/" }, { label: cartT("title"), href: "/cart" }, { label: t("title") }]}
        />
      </div>
    </>
  );

  if (!ready) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {header}
        <p role="status" className="mt-10 text-ink/70">
          {t("loading")}
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {header}
        <div className="mt-8 rounded-xl border border-forest/10 bg-sand/50 px-6 py-16 text-center">
          <ShoppingBag size={44} strokeWidth={1.2} className="mx-auto text-forest" aria-hidden="true" />
          <h2 className="font-display mt-4 text-3xl text-forest">{t("empty.title")}</h2>
          <p className="mt-2 text-ink/75">{t("empty.text")}</p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-forest px-7 py-3 text-sm font-medium text-cream hover:bg-forest-deep"
          >
            {t("empty.cta")}
            <ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const primaryBtn =
    "flex w-full items-center justify-between gap-3 rounded-md bg-forest px-6 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-forest-deep disabled:opacity-60";
  const backBtn =
    "inline-flex items-center gap-2 rounded-md border border-forest/25 px-4 py-3 text-sm text-ink hover:bg-sand";
  const stepTitle = (text: string) => (
    <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-medium text-forest focus:outline-none">
      {text}
    </h2>
  );

  const radioCard = (opts: {
    name: string;
    value: string;
    checked: boolean;
    disabled?: boolean;
    onChange?: () => void;
    title: string;
    desc: string;
    right?: React.ReactNode;
  }) => (
    <label
      key={opts.value}
      className={`flex items-center gap-4 rounded-lg border p-4 transition-colors ${
        opts.disabled
          ? "cursor-not-allowed border-forest/15 bg-sand/40 opacity-70"
          : opts.checked
            ? "cursor-pointer border-forest bg-forest/5"
            : "cursor-pointer border-forest/25 hover:border-forest"
      }`}
    >
      <input
        type="radio"
        name={opts.name}
        value={opts.value}
        checked={opts.checked}
        disabled={opts.disabled}
        onChange={opts.onChange}
        readOnly={!opts.onChange}
        className="size-5 shrink-0 accent-forest"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-ink">{opts.title}</span>
        <span className="mt-0.5 block text-xs text-ink/70">{opts.desc}</span>
      </span>
      {opts.right}
    </label>
  );

  const reviewRow = (label: string, value: React.ReactNode, editStep: Step) => (
    <div className="flex items-start justify-between gap-4 border-b border-forest/10 py-4 last:border-b-0">
      <div className="min-w-0 text-sm">
        <p className="text-xs text-ink/65">{label}</p>
        <div className="mt-1 text-ink">{value}</div>
      </div>
      <button type="button" onClick={() => setStep(editStep)} className="shrink-0 text-sm text-wood hover:underline">
        {t("edit")}
      </button>
    </div>
  );
  const cities = citySuggestions[form.governorate] ?? [];

  const trust = [
    { Icon: Truck, title: prod("services.shipping.title"), text: prod("services.shipping.text") },
    { Icon: Package, title: prod("services.returns.title"), text: prod("services.returns.text") },
    { Icon: ShieldCheck, title: prod("services.payment.title"), text: prod("services.payment.text") },
    { Icon: Award, title: t("trust.quality.title"), text: t("trust.quality.text") },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      {header}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="space-y-6">
          <div className="rounded-xl border border-forest/10 bg-cream p-5 sm:p-8">
            <Stepper step={step} onGo={setStep} />

            <div className="mt-8 border-t border-forest/10 pt-8">
              {submitError && (
                <p role="alert" className="mb-5 rounded-md border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {submitError}
                </p>
              )}

              {step === 1 && (
                <form onSubmit={submitDetails} noValidate>
                  {stepTitle(t("addressTitle"))}
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <Field id="co-fullName" label={t("fields.fullName")} error={err("fullName")}>
                      <div className="relative">
                        <User size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink/60 lg:hidden" aria-hidden="true" />
                        <input
                          id="co-fullName"
                          autoComplete="name"
                          value={form.fullName}
                          onChange={set("fullName")}
                          placeholder={t("fields.fullNamePlaceholder")}
                          className={`${inputCls} ${border("fullName")} max-lg:ps-12`}
                          {...a11y("fullName")}
                        />
                      </div>
                    </Field>
                    <Field id="co-phone" label={t("fields.phone")} error={err("phone")}>
                      <div className="relative">
                        <Phone size={18} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-ink/60 lg:hidden" aria-hidden="true" />
                        <input
                          id="co-phone"
                          type="tel"
                          inputMode="tel"
                          dir="ltr"
                          autoComplete="tel"
                          value={form.phone}
                          onChange={set("phone")}
                          placeholder={t("fields.phonePlaceholder")}
                          className={`${inputCls} ${border("phone")} max-lg:ps-12 rtl:text-right`}
                          {...a11y("phone")}
                        />
                      </div>
                    </Field>
                    <Field id="co-governorate" label={t("fields.governorate")} error={err("governorate")}>
                      <div className="relative">
                        <select
                          id="co-governorate"
                          autoComplete="address-level1"
                          value={form.governorate}
                          onChange={set("governorate")}
                          className={`${inputCls} ${border("governorate")} appearance-none pe-10 ${form.governorate ? "" : "text-ink/45"}`}
                          {...a11y("governorate")}
                        >
                          <option value="">{t("fields.governoratePlaceholder")}</option>
                          {governorates.map((g) => (
                            <option key={g.value} value={g.value}>
                              {locale === "ar" ? g.ar : g.en}
                            </option>
                          ))}
                        </select>
                        <ChevronDown size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-forest" aria-hidden="true" />
                      </div>
                    </Field>
                    <Field id="co-city" label={t("fields.city")} error={err("city")}>
                      <div className="relative">
                        <input
                          id="co-city"
                          list="co-city-list"
                          autoComplete="address-level2"
                          value={form.city}
                          onChange={set("city")}
                          placeholder={t("fields.cityPlaceholder")}
                          className={`${inputCls} ${border("city")} pe-10`}
                          {...a11y("city")}
                        />
                        <datalist id="co-city-list">
                          {cities.map((c) => (
                            <option key={c.en} value={locale === "ar" ? c.ar : c.en} />
                          ))}
                        </datalist>
                        <ChevronDown size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-forest" aria-hidden="true" />
                      </div>
                    </Field>
                    <div className="sm:col-span-2">
                      <Field id="co-address" label={t("fields.address")} error={err("address")}>
                        <div className="relative">
                          <MapPin size={18} className="pointer-events-none absolute start-4 top-4 text-ink/60 lg:hidden" aria-hidden="true" />
                          <textarea
                            id="co-address"
                            rows={2}
                            autoComplete="street-address"
                            value={form.address}
                            onChange={set("address")}
                            placeholder={t("fields.addressPlaceholder")}
                            className={`${inputCls} ${border("address")} resize-none max-lg:ps-12`}
                            {...a11y("address")}
                          />
                        </div>
                      </Field>
                    </div>
                  </div>

                  <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm text-ink/85">
                    <input
                      type="checkbox"
                      checked={saveAddress}
                      onChange={(e) => setSaveAddress(e.target.checked)}
                      className="size-5 accent-forest"
                    />
                    {t("saveAddress")}
                  </label>

                  <button type="submit" className={`${primaryBtn} mt-6`}>
                    {t("toMethod")}
                    <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                  </button>
                </form>
              )}

              {step === 2 && (
                <div>
                  {stepTitle(t("methodTitle"))}
                  <div role="radiogroup" aria-label={t("methodTitle")} className="mt-5 space-y-3">
                    {(Object.keys(shippingMethods) as ShippingMethod[]).map((m) =>
                      radioCard({
                        name: "shipping",
                        value: m,
                        checked: method === m,
                        disabled: !shippingMethods[m].enabled,
                        onChange: () => setMethod(m),
                        title: t(`methods.${m}.name`),
                        desc: t(`methods.${m}.desc`, { days: shippingMethods[m].days }),
                      }),
                    )}
                  </div>
                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <button type="button" onClick={() => setStep(1)} className={backBtn}>
                      <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
                      {t("back")}
                    </button>
                    <button type="button" onClick={() => setStep(3)} className={`${primaryBtn} sm:w-auto sm:min-w-64`}>
                      {t("toPayment")}
                      <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  {stepTitle(t("paymentTitle"))}
                  <div role="radiogroup" aria-label={t("paymentTitle")} className="mt-5 space-y-3">
                    {radioCard({ name: "payment", value: "cod", checked: true, title: t("payments.cod.name"), desc: t("payments.cod.desc") })}
                    {(["card", "valu"] as const).map((m) =>
                      radioCard({
                        name: "payment",
                        value: m,
                        checked: false,
                        disabled: true,
                        title: t(`payments.${m}.name`),
                        desc: t(`payments.${m}.desc`),
                        right: <span className="shrink-0 rounded-full bg-sand px-3 py-1 text-xs text-ink/70">{t("soon")}</span>,
                      }),
                    )}
                  </div>
                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <button type="button" onClick={() => setStep(2)} className={backBtn}>
                      <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
                      {t("back")}
                    </button>
                    <button type="button" onClick={() => setStep(4)} className={`${primaryBtn} sm:w-auto sm:min-w-64`}>
                      {t("toReview")}
                      <ArrowRight size={18} className="rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  {stepTitle(t("reviewTitle"))}
                  <p className="mt-1 text-sm text-ink/70">{t("reviewHint")}</p>
                  <div className="mt-4">
                    {reviewRow(
                      t("contactLabel"),
                      <>
                        <p>{form.fullName}</p>
                        <p dir="ltr" className="rtl:text-right">{form.phone}</p>
                      </>,
                      1,
                    )}
                    {reviewRow(
                      t("shipToLabel"),
                      <>
                        <p>{form.address}</p>
                        <p>
                          {form.city}, {govLabel(form.governorate)}
                        </p>
                      </>,
                      1,
                    )}
                    {reviewRow(
                      t("methodLabel"),
                      <p>
                        {t(`methods.${method}.name`)} · {t("shippingIncluded")}
                      </p>,
                      2,
                    )}
                    {reviewRow(t("paymentLabel"), <p>{t("payments.cod.name")}</p>, 3)}
                  </div>
                  <ul className="mt-2 space-y-1 text-sm text-ink/80 lg:hidden">
                    {items.map((i) => (
                      <li key={`${i.slug}:${i.wood}`}>
                        {i.product.name} × {i.qty}
                        {i.wood ? ` (${woodLabel(i.wood)})` : ""}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                    <button type="button" onClick={() => setStep(3)} className={backBtn} disabled={submitting}>
                      <ArrowLeft size={16} className="rtl:rotate-180" aria-hidden="true" />
                      {t("back")}
                    </button>
                    <button type="button" onClick={placeOrder} disabled={submitting} className={`${primaryBtn} sm:w-auto sm:min-w-64`}>
                      <span className="flex items-center gap-2">
                        <Lock size={16} aria-hidden="true" />
                        {submitting ? t("placing") : t("placeOrder")}
                      </span>
                      <span>{money(totals.total)}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-4 rounded-xl border border-forest/10 bg-sand/50 p-5 lg:grid-cols-4 lg:divide-x lg:divide-forest/15 rtl:lg:divide-x-reverse">
            {trust.map(({ Icon, title, text }) => (
              <li key={title} className="flex items-center gap-3 lg:justify-center lg:px-2">
                <Icon size={26} strokeWidth={1.3} className="shrink-0 text-forest" aria-hidden="true" />
                <span className="text-xs leading-snug">
                  <span className="block font-medium text-ink">{title}</span>
                  <span className="text-ink/70">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <OrderSummary items={items} totals={totals} step={step} />
      </div>
    </div>
  );
}
