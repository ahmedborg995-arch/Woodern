// إشعار تليجرام بالطلبات الجديدة. يحتاج TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID في .env
export interface NewOrderNotice {
  number: string;
  fullName: string;
  phone: string;
  governorate: string;
  city: string;
  address: string;
  total: number;
  items: { name: string; qty: number; unitPrice: number }[];
}

export function orderMessage(o: NewOrderNotice, siteUrl = "") {
  const egp = (n: number) => `${n.toLocaleString("en-US")} ج.م`;
  const lines = [
    `🛒 طلب جديد ${o.number}`,
    "",
    ...o.items.map((i) => `• ${i.name} × ${i.qty} = ${egp(i.unitPrice * i.qty)}`),
    "",
    `الإجمالي: ${egp(o.total)} (الدفع عند الاستلام)`,
    "",
    `الاسم: ${o.fullName}`,
    `الموبايل: ${o.phone}`,
    `العنوان: ${o.address} - ${o.city} - ${o.governorate}`,
  ];
  if (siteUrl) lines.push("", `${siteUrl.replace(/\/+$/, "")}/admin/orders/${o.number}`);
  return lines.join("\n").slice(0, 4000);
}

// فشل الإشعار لا يؤثر على الطلب، فقط يُسجل في الـ log
export async function notifyNewOrder(order: NewOrderNotice) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.warn("Telegram notification skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set.");
    return;
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: orderMessage(order, process.env.SITE_URL) }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error(`Telegram notification failed for ${order.number}: HTTP ${res.status}`);
  } catch (e) {
    console.error(`Telegram notification failed for ${order.number}: ${(e as Error).name}`);
  }
}
