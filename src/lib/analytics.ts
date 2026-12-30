// GA4 و Meta Pixel: لا يعمل أي منهما إلا لو الـ ID متضاف في متغيرات البيئة
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const UTM_KEY = "woodern-utm";
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign"] as const;
const UTM_DAYS = 30;

type Fn = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Fn;
    fbq?: any;
    _fbq?: any;
  }
}

export interface TrackItem {
  slug: string;
  name: string;
  price: number;
  qty: number;
}

function loadScript(src: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
}

let started = false;
export function initTracking() {
  if (started || typeof window === "undefined") return;
  started = true;
  if (GA_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js ينتظر الكائن arguments نفسه وليس مصفوفة
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }
  if (PIXEL_ID) {
    const fbq: any = (...args: unknown[]) => (fbq.callMethod ? fbq.callMethod(...args) : fbq.queue.push(args));
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = window._fbq = fbq;
    loadScript("https://connect.facebook.net/en_US/fbevents.js");
    fbq("init", PIXEL_ID);
    fbq("track", "PageView");
  }
}

// آخر إعلان دخل منه الزائر، محفوظ 30 يوم
export function captureUtm() {
  try {
    const query = new URLSearchParams(window.location.search);
    if (!query.get("utm_source")) return;
    const utm = Object.fromEntries(UTM_FIELDS.map((k) => [k, (query.get(k) ?? "").slice(0, 100)]));
    localStorage.setItem(UTM_KEY, JSON.stringify({ ...utm, at: Date.now() }));
  } catch {
    // التخزين غير متاح
  }
}

function readUtm(): Record<string, string> {
  try {
    const data = JSON.parse(localStorage.getItem(UTM_KEY) ?? "null");
    if (!data || Date.now() - data.at > UTM_DAYS * 864e5) return {};
    return Object.fromEntries(UTM_FIELDS.filter((k) => data[k]).map((k) => [k, data[k]]));
  } catch {
    return {};
  }
}

const EVENTS = {
  view: ["view_item", "ViewContent"],
  addToCart: ["add_to_cart", "AddToCart"],
  checkout: ["begin_checkout", "InitiateCheckout"],
  purchase: ["purchase", "Purchase"],
} as const;

export function track(event: keyof typeof EVENTS, items: TrackItem[], value: number, orderNumber?: string) {
  initTracking();
  const [ga, meta] = EVENTS[event];
  const utm = event === "purchase" ? readUtm() : {};
  window.gtag?.("event", ga, {
    currency: "EGP",
    value,
    ...(orderNumber ? { transaction_id: orderNumber } : {}),
    items: items.map((i) => ({ item_id: i.slug, item_name: i.name, price: i.price, quantity: i.qty })),
    ...utm,
  });
  window.fbq?.(
    "track",
    meta,
    {
      currency: "EGP",
      value,
      content_type: "product",
      content_ids: items.map((i) => i.slug),
      contents: items.map((i) => ({ id: i.slug, quantity: i.qty })),
      ...utm,
    },
    orderNumber ? { eventID: orderNumber } : undefined,
  );
}
