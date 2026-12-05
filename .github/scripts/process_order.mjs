import fs from 'node:fs';
import crypto from 'node:crypto';

const customer = (process.env.ORDER_CUSTOMER || 'Walk-in Customer').trim();
const rawList = (process.env.ORDER_ITEMS || '').trim();

if (!rawList) {
  console.log('No ORDER_ITEMS provided; exiting.');
  process.exit(0);
}

const ordersPath = 'data/orders.json';
const invPath = 'data/inventory.json';
const ordersDb = JSON.parse(fs.readFileSync(ordersPath, 'utf8'));
const invDb = JSON.parse(fs.readFileSync(invPath, 'utf8'));

const hash = crypto.createHash('sha256').update(`${customer}::${rawList}`).digest('hex').slice(0, 16);

async function sendTelegram(message) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) {
    console.log('[Telegram Dry-Run] Secrets not set.');
    return false;
  }
  const res = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text: message })
  });
  const body = await res.text();
  console.log(`Telegram API status ${res.status}: ${body}`);
  return res.ok;
}

async function sendWhatsApp(message) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const to = process.env.WHATSAPP_TO_NUMBER;
  if (!token || !phoneId || !to) {
    console.log('[WhatsApp Dry-Run] Secrets not set.');
    return false;
  }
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
      text: { body: message }
    })
  });
  const body = await res.text();
  console.log(`WhatsApp API status ${res.status}: ${body}`);
  return res.ok;
}

async function notify(message) {
  const sentTg = await sendTelegram(message);
  const sentWa = await sendWhatsApp(message);
  if (!sentTg && !sentWa) {
    console.log('[Notification Dry-Run] Message:\n' + message);
  }
}

if (ordersDb.lastHashes.includes(hash)) {
  console.log(`Duplicate order blocked for ${customer} (hash=${hash}).`);
  await notify(`Rengas Supermarket: Duplicate order from ${customer} was blocked automatically.`);
  process.exit(0);
}

const parsedItems = rawList
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean)
  .map((line) => {
    const [name, qty] = line.split('-').map((s) => s.trim());
    return { name: name || line, qty: qty || '1 unit' };
  });

const orderId = 'RS-' + Math.floor(1000 + Math.random() * 9000);
const orderRecord = {
  id: orderId,
  customer,
  items: parsedItems,
  status: 'Packing',
  createdAt: new Date().toISOString()
};

ordersDb.orders.unshift(orderRecord);
ordersDb.lastHashes.unshift(hash);
ordersDb.lastHashes = ordersDb.lastHashes.slice(0, 50);

// Decrement matching inventory & check thresholds
const newAlerts = [];
for (const ordered of parsedItems) {
  const match = invDb.items.find((i) =>
    ordered.name.toLowerCase().includes(i.name.split('(')[0].trim().toLowerCase())
  );
  if (match) {
    match.stock = Math.max(0, match.stock - 1);
    if (match.stock <= match.threshold && !invDb.alertedSkus.includes(match.sku)) {
      invDb.alertedSkus.push(match.sku);
      newAlerts.push(`${match.name}: ${match.stock} left (threshold ${match.threshold})`);
    }
  }
}

fs.writeFileSync(ordersPath, JSON.stringify(ordersDb, null, 2) + '\n');
fs.writeFileSync(invPath, JSON.stringify(invDb, null, 2) + '\n');

const summaryMsg = [
  `Vanakkam ${customer.split('(')[0].trim()}!`,
  `Order #${orderId} (${parsedItems.length} items) received at Rengas Supermarket, D.B. Road.`,
  newAlerts.length ? `\n[Internal Low-Stock Alert]\n- ${newAlerts.join('\n- ')}` : ''
].join('\n');

await notify(summaryMsg);
console.log(`Processed order ${orderId} with ${parsedItems.length} items.`);
