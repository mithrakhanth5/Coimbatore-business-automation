import fs from 'node:fs';

const ordersDb = JSON.parse(fs.readFileSync('data/orders.json', 'utf8'));
const invDb = JSON.parse(fs.readFileSync('data/inventory.json', 'utf8'));

const lowStock = invDb.items.filter((i) => i.stock <= i.threshold);
const today = new Date().toISOString().slice(0, 10);
const todaysOrders = ordersDb.orders.filter((o) => (o.createdAt || '').startsWith(today));

const report = [
  `Rengas Supermarket — 9 PM Founder Snapshot (${today})`,
  `• WhatsApp Auto-Orders Today: ${todaysOrders.length} (Total logged: ${ordersDb.orders.length})`,
  `• Low-Stock SKUs (${lowStock.length}):`,
  lowStock.length
    ? lowStock.map((i) => `  - ${i.name}: ${i.stock} left (min ${i.threshold})`).join('\n')
    : '  - All tracked staples above threshold'
].join('\n');

console.log(report);

const tgToken = process.env.TELEGRAM_BOT_TOKEN;
const tgChatId = process.env.TELEGRAM_CHAT_ID;

if (tgToken && tgChatId) {
  const res = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: tgChatId, text: report })
  });
  console.log(`Telegram API status ${res.status}: ${await res.text()}`);
} else {
  console.log('[Telegram Dry-Run] Secrets not set.');
}

const token = process.env.WHATSAPP_TOKEN;
const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
const to = process.env.WHATSAPP_TO_NUMBER;

if (token && phoneId && to) {
  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      to,
      type: 'text',
      text: { body: report }
    })
  });
  console.log(`WhatsApp API status ${res.status}: ${await res.text()}`);
} else {
  console.log('[WhatsApp Dry-Run] Secrets not set.');
}
