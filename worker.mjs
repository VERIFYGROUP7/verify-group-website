// Cloudflare Worker function: validates an enquiry and sends it to the VERIFY GROUP Telegram chat.
const json = (status, body) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" },
});
const clean = (value, max = 1500) => String(value ?? "").trim().slice(0, max);
const escapeHtml = (value) => clean(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const labels = {
  company: "Перевірка компанії",
  person: "Дослідження публічного профілю особи",
  counterparty: "Перевірка контрагента",
  other: "Інше",
};

async function notify(request, env) {
  if (request.method !== "POST") return json(405, { error: "Method not allowed" });
  let data;
  try { data = await request.json(); }
  catch { return json(400, { error: "Некоректні дані форми." }); }

  // Honeypot: silently accept automated spam without forwarding it.
  if (!data || typeof data !== "object" || Array.isArray(data)) return json(400, { error: "Некоректні дані форми." });
  if (clean(data["bot-field"], 200)) return json(200, { ok: true });

  const name = clean(data.name, 100);
  const contact = clean(data.contact, 160);
  const type = clean(data.request_type, 40);
  const details = clean(data.details, 1500);
  if (!name || !contact || !Object.hasOwn(labels, type) || !details || data.consent !== "yes") {
    return json(400, { error: "Перевірте, будь ласка, усі обов’язкові поля та згоду." });
  }

  const token = env.TELEGRAM_BOT_TOKEN;
  const chatId = env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.error("Telegram environment variables are missing.");
    return json(500, { error: "Сервіс тимчасово не налаштований. Спробуйте пізніше." });
  }

  const message = [
    "<b>Нова заявка — VERIFY GROUP</b>", "",
    `<b>Ім’я:</b> ${escapeHtml(name)}`,
    `<b>Контакт:</b> ${escapeHtml(contact)}`,
    `<b>Тип запиту:</b> ${escapeHtml(labels[type])}`, "",
    `<b>Опис:</b>\n${escapeHtml(details)}`,
  ].join("\n");

  try {
    const tg = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: message, parse_mode: "HTML", disable_web_page_preview: true }),
    });
    const result = await tg.json().catch(() => ({}));
    if (!tg.ok || !result.ok) {
      console.error("Telegram sendMessage failed with status", tg.status);
      return json(502, { error: "Не вдалося доставити заявку в Telegram. Спробуйте пізніше." });
    }
    return json(200, { ok: true });
  } catch (error) {
    console.error("Telegram request failed");
    return json(502, { error: "Помилка з’єднання з Telegram. Спробуйте пізніше." });
  }
};

export default { async fetch(request, env) {
  if (new URL(request.url).pathname === "/.netlify/functions/telegram-notify") return notify(request, env);
  return env.ASSETS.fetch(request);
} };
