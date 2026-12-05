import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const ordersPath = path.join(rootDir, 'data', 'orders.json');
const invPath = path.join(rootDir, 'data', 'inventory.json');
const publicHtmlPath = path.join(__dirname, 'public', 'index.html');

// Load .env if present (never committed)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
}

const PORT = Number(process.env.PORT || 3000);
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const FOUNDER_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}
function writeJson(p, data) {
  fs.writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

const sseClients = new Set();
function broadcastState() {
  const payload = JSON.stringify({
    orders: readJson(ordersPath).orders,
    inventory: readJson(invPath).items,
    botConfigured: Boolean(BOT_TOKEN)
  });
  for (const res of sseClients) {
    res.write(`data: ${payload}\n\n`);
  }
}

async function tgCall(method, body) {
  if (!BOT_TOKEN) {
    console.log(`[TG Dry-Run] ${method}:`, JSON.stringify(body));
    return null;
  }
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return res.json();
}

function parseOrderLines(text) {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line, idx) => {
      const [name, qty] = line.split('-').map((s) => s.trim());
      return { idx, name: name || line, qty: qty || '1 unit', status: 'In Stock' };
    });
}

async function askGeminiAgent(customerName, text, inventoryItems) {
  if (!GEMINI_API_KEY) return null;
  const invSummary = inventoryItems.map((i) => `${i.name}: ${i.stock} in stock`).join('; ');
  const prompt = [
    `You are the friendly customer assistant for Rengas Supermarket (A. Rangaswamy Chettiar Sons & Co., 108 D.B. Road, R.S. Puram, Coimbatore, serving since 1937, phone +91 94869 92566).`,
    `Live inventory snapshot: ${invSummary}.`,
    `Customer "${customerName}" sent: """${text}"""`,
    `Decide if this is an "order" (they want to buy/order grocery items), a "question" (asking about stock, delivery, store info, prices), or "greeting" (hi/hello/thanks).`,
    `Respond ONLY with valid JSON matching:`,
    `{"intent":"order"|"question"|"greeting","items":[{"name":"string","qty":"string"}],"reply":"short warm reply (under 45 words)"}`
  ].join('\n');

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-goog-api-key': GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (err) {
    console.error('Gemini error:', err.message);
    return null;
  }
}

async function handleIncomingMessage(chatId, customerName, text) {
  const ordersDb = readJson(ordersPath);
  const invDb = readJson(invPath);

  const ai = await askGeminiAgent(customerName, text, invDb.items);
  if (ai && ai.intent !== 'order') {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: ai.reply || `Vanakkam ${customerName}! Send your grocery list anytime and we'll pack it right away.`
    });
    return { intent: ai.intent };
  }

  const hash = crypto.createHash('sha256').update(`${chatId}::${text}`).digest('hex').slice(0, 16);
  if (ordersDb.lastHashes.includes(hash)) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: `⚠️ Duplicate order blocked: we already received this exact list and it is in our packing queue.`
    });
    return { duplicate: true };
  }

  const items =
    ai?.items?.length
      ? ai.items.map((it, idx) => ({
          idx,
          name: it.name || 'Item',
          qty: it.qty || '1 unit',
          status: 'In Stock'
        }))
      : parseOrderLines(text);

  const order = {
    id: 'RS-' + Math.floor(1000 + Math.random() * 9000),
    chatId: String(chatId),
    customer: customerName,
    items,
    status: 'Packing',
    createdAt: new Date().toISOString()
  };

  ordersDb.orders.unshift(order);
  ordersDb.lastHashes.unshift(hash);
  ordersDb.lastHashes = ordersDb.lastHashes.slice(0, 50);

  const lowAlerts = [];
  for (const ordered of items) {
    const match = invDb.items.find((i) =>
      ordered.name.toLowerCase().includes(i.name.split('(')[0].trim().toLowerCase())
    );
    if (match) {
      match.stock = Math.max(0, match.stock - 1);
      if (match.stock <= match.threshold && !invDb.alertedSkus.includes(match.sku)) {
        invDb.alertedSkus.push(match.sku);
        lowAlerts.push(`${match.name}: ${match.stock} left (min ${match.threshold})`);
      }
    }
  }

  writeJson(ordersPath, ordersDb);
  writeJson(invPath, invDb);
  broadcastState();

  const confirmText = ai?.reply
    ? `✅ Order #${order.id} (${items.length} items) logged!\n${ai.reply}`
    : `✅ Vanakkam ${customerName}!\nOrder #${order.id} (${items.length} items) received at Rengas Supermarket, D.B. Road.\nPacking has started.`;

  await tgCall('sendMessage', { chat_id: chatId, text: confirmText });

  if (lowAlerts.length && FOUNDER_CHAT_ID) {
    await tgCall('sendMessage', {
      chat_id: FOUNDER_CHAT_ID,
      text: `🔔 Low-Stock Reorder Alert:\n• ${lowAlerts.join('\n• ')}`
    });
  }

  return { duplicate: false, order };
}

async function handleCallbackQuery(cq) {
  const data = cq.data || '';
  const [action, orderId, itemIdxStr] = data.split(':');
  const itemIdx = Number(itemIdxStr);
  const ordersDb = readJson(ordersPath);
  const order = ordersDb.orders.find((o) => o.id === orderId);
  if (order && order.items[itemIdx]) {
    order.items[itemIdx].status = action === 'sub_yes' ? 'Sub Approved' : 'Removed';
    writeJson(ordersPath, ordersDb);
    broadcastState();
    await tgCall('answerCallbackQuery', {
      callback_query_id: cq.id,
      text: action === 'sub_yes' ? 'Substitute approved!' : 'Item removed.'
    });
    await tgCall('sendMessage', {
      chat_id: cq.message.chat.id,
      text:
        action === 'sub_yes'
          ? `👍 Got it! We will pack the Rengas Premium alternative for "${order.items[itemIdx].name}" in #${order.id}.`
          : `👌 Removed "${order.items[itemIdx].name}" from #${order.id}.`
    });
  }
}

// Telegram Long-Polling Loop
let lastUpdateId = 0;
async function pollTelegram() {
  if (!BOT_TOKEN) return;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=20`
    );
    const json = await res.json();
    if (json.ok && Array.isArray(json.result)) {
      for (const upd of json.result) {
        lastUpdateId = upd.update_id;
        if (upd.callback_query) {
          await handleCallbackQuery(upd.callback_query);
        } else if (upd.message && upd.message.text) {
          const msg = upd.message;
          const text = msg.text.trim();
          if (text === '/start') {
            await tgCall('sendMessage', {
              chat_id: msg.chat.id,
              text: `Vanakkam! Send your grocery list (one item per line, e.g.\nPonni Raw Rice - 10 kg\nToor Dal - 2 kg\n) to place a live order at Rengas Supermarket.`
            });
          } else {
            const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || 'Customer';
            await handleIncomingMessage(msg.chat.id, name, text);
          }
        }
      }
    }
  } catch (err) {
    console.error('Telegram poll error:', err.message);
    await new Promise((r) => setTimeout(r, 3000));
  }
  setImmediate(pollTelegram);
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => resolve(raw ? JSON.parse(raw) : {}));
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    fs.createReadStream(publicHtmlPath).pipe(res);
    return;
  }

  if (req.method === 'GET' && url.pathname === '/events') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive'
    });
    sseClients.add(res);
    broadcastState();
    req.on('close', () => sseClients.delete(res));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/substitute') {
    const { orderId, itemIdx } = await readBody(req);
    const ordersDb = readJson(ordersPath);
    const order = ordersDb.orders.find((o) => o.id === orderId);
    if (!order || !order.items[itemIdx]) {
      res.writeHead(404).end('Not found');
      return;
    }
    order.items[itemIdx].status = 'Awaiting Customer';
    writeJson(ordersPath, ordersDb);
    broadcastState();
    await tgCall('sendMessage', {
      chat_id: order.chatId,
      text: `⚠️ Stock Update for #${order.id}: "${order.items[itemIdx].name}" is low on shelf. Can we send our Rengas Premium alternative?`,
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✅ Yes, Send Substitute', callback_data: `sub_yes:${order.id}:${itemIdx}` },
            { text: '❌ No, Remove Item', callback_data: `sub_no:${order.id}:${itemIdx}` }
          ]
        ]
      }
    });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/dispatch') {
    const { orderId } = await readBody(req);
    const ordersDb = readJson(ordersPath);
    const order = ordersDb.orders.find((o) => o.id === orderId);
    if (!order) {
      res.writeHead(404).end('Not found');
      return;
    }
    order.status = 'Out for Delivery';
    writeJson(ordersPath, ordersDb);
    broadcastState();
    await tgCall('sendMessage', {
      chat_id: order.chatId,
      text: `🚚 Order #${order.id} is packed & verified! Out for delivery from Rengas Supermarket, D.B. Road. ETA: 35 mins.`
    });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/snapshot') {
    const ordersDb = readJson(ordersPath);
    const invDb = readJson(invPath);
    const lowStock = invDb.items.filter((i) => i.stock <= i.threshold);
    const target = FOUNDER_CHAT_ID || ordersDb.orders[0]?.chatId;
    const report = [
      `📊 Rengas Supermarket — Founder Snapshot`,
      `• Total Live Orders Logged: ${ordersDb.orders.length}`,
      `• Low-Stock SKUs (${lowStock.length}):`,
      lowStock.length
        ? lowStock.map((i) => `  - ${i.name}: ${i.stock} left (min ${i.threshold})`).join('\n')
        : '  - All staples healthy'
    ].join('\n');
    if (target) await tgCall('sendMessage', { chat_id: target, text: report });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true, report }));
    return;
  }

  res.writeHead(404).end('Not found');
});

server.listen(PORT, () => {
  console.log(`Rengas Real-Time Server running at http://localhost:${PORT}`);
  console.log(`Telegram Bot: ${BOT_TOKEN ? 'LIVE polling active' : 'Dry-run (set TELEGRAM_BOT_TOKEN in realtime-server/.env)'}`);
  if (BOT_TOKEN) pollTelegram();
});
