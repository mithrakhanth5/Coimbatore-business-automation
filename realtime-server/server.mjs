import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import dns from 'node:dns';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { createIgFounderModule } from './ig_founder.mjs';

// Prevent Node 22 IPv6/happy-eyeballs 300s fetch hangs on cloud hosts (e.g. Render free tier)
dns.setDefaultResultOrder('ipv4first');
if (typeof net.setDefaultAutoSelectFamily === 'function') {
  net.setDefaultAutoSelectFamily(false);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const ordersPath = path.join(rootDir, 'data', 'orders.json');
const invPath = path.join(rootDir, 'data', 'inventory.json');
const restockPath = path.join(rootDir, 'data', 'restock_requests.json');
const pincodesPath = path.join(rootDir, 'data', 'coimbatore_pincodes.json');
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
const BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const FOUNDER_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
let lastPollStatus = 'starting';
let lastPollError = null;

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
    restockRequests: readJson(restockPath).requests,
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

const chatHistories = new Map();
const chatLanguages = new Map();
// chatId -> { customerName, items: [{ sku, name, qty, unitsNeeded }], stage: 'browsing'|'awaiting_other'|'awaiting_address'|'awaiting_confirm', address, pin }
const userSessions = new Map();

function getLang(chatId) {
  return chatLanguages.get(String(chatId)) || 'en';
}

function getSession(chatId, customerName = 'Customer') {
  const key = String(chatId);
  if (!userSessions.has(key)) {
    userSessions.set(key, {
      customerName,
      items: [],
      stage: 'browsing',
      address: null,
      pin: null
    });
  }
  const s = userSessions.get(key);
  if (customerName && customerName !== 'Customer') s.customerName = customerName;
  return s;
}

async function normalizeAddressWithGemini(rawText) {
  if (!GEMINI_API_KEY) return null;
  const prompt = [
    `Normalize this customer delivery address for Coimbatore, Tamil Nadu, India.`,
    `Customer typed: """${rawText}"""`,
    `Tasks:`,
    `1. Fix spelling/abbreviations (e.g. "rs purm" -> "R.S. Puram", "db rd" -> "Diwan Bahadur Road", "gandipuram" -> "Gandhipuram", "cbe" -> "Coimbatore").`,
    `2. Determine if this is plausibly a real Coimbatore address/area/landmark (set isCoimbatore=false if it's another city like Chennai/Mumbai/Bangalore or random gibberish).`,
    `3. If a 6-digit PIN is missing, infer the most accurate Coimbatore PIN code (641xxx) for that area/landmark.`,
    `Respond ONLY with JSON: {"isCoimbatore":true|false,"street":"string","area":"string","pin":"641xxx"}`
  ].join('\n');
  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-goog-api-key': GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

async function validateCoimbatoreAddress(text) {
  const clean = text.trim();
  const explicitPinMatch = clean.match(/\b(\d{6})\b/);
  const norm = await normalizeAddressWithGemini(clean);

  if (norm && norm.isCoimbatore === false) {
    return { valid: false, reason: 'not_coimbatore' };
  }

  const pin = explicitPinMatch ? explicitPinMatch[1] : norm?.pin;
  if (!pin || !/^\d{6}$/.test(pin)) {
    return { valid: false, reason: 'missing_pin' };
  }

  // 1. Live official India Post PIN verification
  let officialOffices = [];
  let blockName = '';
  let isCoimbatore = false;

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await res.json();
    const entry = Array.isArray(data) ? data[0] : null;
    if (entry?.Status === 'Success' && Array.isArray(entry.PostOffice)) {
      const cbeOffices = entry.PostOffice.filter(
        (po) => (po.District || '').toLowerCase() === 'coimbatore'
      );
      if (cbeOffices.length > 0) {
        isCoimbatore = true;
        officialOffices = cbeOffices.map((po) => po.Name);
        blockName = cbeOffices[0].Block || cbeOffices[0].Division || 'Coimbatore';
      }
    }
  } catch (err) {
    const pinMap = readJson(pincodesPath);
    if (pinMap[pin]) {
      isCoimbatore = true;
      officialOffices = pinMap[pin];
      blockName = 'Coimbatore';
    }
  }

  if (!isCoimbatore) {
    return { valid: false, reason: 'invalid_coimbatore_pin', pin };
  }

  // 2. Ensure street/area details exist
  const withoutPin = clean.replace(pin, '').replace(/coimbatore/gi, '').replace(/[^a-zA-Z0-9]/g, '');
  if (withoutPin.length < 5 || !/[a-zA-Z]{3,}/.test(withoutPin)) {
    return { valid: false, reason: 'incomplete_address', pin, primaryArea: officialOffices[0] };
  }

  // 3. Live OpenStreetMap Nominatim street/area check in Coimbatore
  const searchStreet = [norm?.street, norm?.area].filter(Boolean).join(', ') || clean.replace(pin, '').trim();
  let verifiedStreet = '';
  try {
    const q = encodeURIComponent(`${searchStreet}, Coimbatore, Tamil Nadu, India`);
    const osmRes = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${q}&format=json&addressdetails=1&limit=1&countrycodes=in`,
      { headers: { 'User-Agent': 'RengasSupermarketCoimbatore/1.0' } }
    );
    const osmData = await osmRes.json();
    if (Array.isArray(osmData) && osmData[0]) {
      const addr = osmData[0].address || {};
      const county = (addr.county || addr.state_district || addr.city || '').toLowerCase();
      if (county.includes('coimbatore') || (osmData[0].display_name || '').toLowerCase().includes('coimbatore')) {
        verifiedStreet = [addr.road, addr.suburb || addr.neighbourhood || addr.village].filter(Boolean).join(', ');
      }
    }
  } catch (_) {}

  const formattedAddress = [
    norm?.street || clean.replace(pin, '').trim(),
    norm?.area || officialOffices[0],
    `(${officialOffices[0]}, ${blockName})`
  ]
    .filter(Boolean)
    .join(', ');

  return {
    valid: true,
    pin,
    primaryArea: officialOffices[0],
    blockName,
    officialOffices,
    verifiedStreet,
    formattedAddress
  };
}

const SKU_ICONS = {
  'RICE-PONNI-10KG': '🌾',
  'DAL-TOOR-2KG': '🫘',
  'MILK-AAVIN-2L': '🥛',
  'OIL-IDHAYAM-1L': '🛢️',
  'CURRY-LEAVES': '🌿'
};

function formatCatalogText(lang, items) {
  const inStock = items.filter((i) => i.stock > 0);
  const lines = inStock.map((i) => `${SKU_ICONS[i.sku] || '🛒'} *${i.name}* — ₹${i.price} _(${i.stock} left)_`);
  if (lang === 'ta') {
    return `🛒 *உள்ளூர் சூப்பர்மார்க்கெட் — இன்றைய பொருட்கள்*\n\n${lines.join('\n')}\n\nகீழே உள்ள பட்டனை அழுத்தி பொருட்களைத் தேர்ந்தெடுக்கவும்:`;
  }
  return `🛒 *Local Supermarket — Fresh In-Stock Catalog*\n\n${lines.join('\n')}\n\nTap any button below to add smoothly to your cart:`;
}

function buildCatalogKeyboard(lang, items, session) {
  const rows = [];
  const inStock = items.filter((i) => i.stock > 0);
  for (let i = 0; i < inStock.length; i += 2) {
    const pair = inStock.slice(i, i + 2).map((item) => ({
      text: `${SKU_ICONS[item.sku] || '➕'} ${item.name.split('(')[0].trim()} • ₹${item.price}`,
      callback_data: `add_sku:${item.sku}`
    }));
    rows.push(pair);
  }
  rows.push([
    {
      text: lang === 'ta' ? '✏️ Others (வேறு பொருள் / அதிக KG)' : '✏️ Others (Custom Item / Extra KGs)',
      callback_data: 'other_item'
    }
  ]);
  if (session.items.length > 0) {
    rows.push([
      {
        text: lang === 'ta'
          ? `✅ Checkout (${session.items.length} பொருட்கள்)`
          : `✅ Checkout (${session.items.length} item${session.items.length > 1 ? 's' : ''})`,
        callback_data: 'start_checkout'
      },
      {
        text: lang === 'ta' ? '🗑️ Clear' : '🗑️ Clear Cart',
        callback_data: 'clear_cart'
      }
    ]);
  }
  return { inline_keyboard: rows };
}

async function sendLanguagePrompt(chatId) {
  await tgCall('sendMessage', {
    chat_id: chatId,
    text: `Vanakkam! Welcome to Local Supermarket (Coimbatore).\n\nPlease choose your language / உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்:`,
    reply_markup: {
      inline_keyboard: [
        [
          { text: 'English', callback_data: 'lang:en' },
          { text: 'தமிழ் (Tamil)', callback_data: 'lang:ta' }
        ]
      ]
    }
  });
}

async function sendCatalogMenu(chatId) {
  const lang = getLang(chatId);
  const invDb = readJson(invPath);
  const session = getSession(chatId);
  await tgCall('sendMessage', {
    chat_id: chatId,
    text: formatCatalogText(lang, invDb.items),
    parse_mode: 'Markdown',
    reply_markup: buildCatalogKeyboard(lang, invDb.items, session)
  });
}

async function askGeminiFriend(chatId, customerName, text, inventoryItems, mode = 'chat') {
  if (!GEMINI_API_KEY) return null;
  const lang = getLang(chatId) === 'ta' ? 'Tamil (தமிழ் script, natural polite Coimbatore Tamil)' : 'English';
  const invSummary = inventoryItems
    .map((i) => `${i.sku}: ${i.name} (₹${i.price}, stock: ${i.stock})`)
    .join('; ');
  const history = (chatHistories.get(String(chatId)) || [])
    .slice(-8)
    .map((m) => `${m.role}: ${m.text}`)
    .join('\n');

  const prompt = [
    `You are the warm, friendly senior shopkeeper at Local Supermarket, a trusted neighborhood grocery store in Coimbatore, Tamil Nadu.`,
    `Language: ${lang}. You MUST write "reply" strictly in ${lang}.`,
    `Live inventory: ${invSummary}.`,
    `Mode: ${mode}`,
    history ? `Recent chat:\n${history}` : '',
    `Customer (${customerName}) wrote: """${text}"""`,
    `Instructions:`,
    `- Speak like a normal, warm friend/shopkeeper. If they ask about product quality, freshness, or trust, reassure them warmly (e.g., "Yes, our products are top quality and freshly packed—trusted by Coimbatore families!").`,
    `- If mode is "other_item" OR they mention a specific product & quantity/KGs to add, extract {"name":"string","qty":"string","unitsNeeded":number} into "requestedItem" (estimate unitsNeeded as integer, default 1).`,
    `- NEVER treat greetings or quality questions as an order.`,
    `Respond ONLY with valid JSON:`,
    `{"intent":"question"|"greeting"|"add_item","requestedItem":{"name":"string","qty":"string","unitsNeeded":1}|null,"reply":"friendly reply under 55 words in ${lang}"}`
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-goog-api-key': GEMINI_API_KEY },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const list = chatHistories.get(String(chatId)) || [];
    list.push({ role: 'Customer', text }, { role: 'Rengas', text: parsed.reply || '' });
    chatHistories.set(String(chatId), list.slice(-10));
    return parsed;
  } catch (err) {
    console.error('Gemini error:', err.message);
    return null;
  }
}

function logRestockRequest(chatId, customerName, itemName, qtyText) {
  const db = readJson(restockPath);
  const reqItem = {
    id: 'REQ-' + Math.floor(100 + Math.random() * 900),
    chatId: String(chatId),
    customer: customerName,
    itemName,
    qtyText,
    status: 'Waiting',
    createdAt: new Date().toISOString()
  };
  db.requests.unshift(reqItem);
  writeJson(restockPath, db);
  broadcastState();
  return reqItem;
}

async function handleCustomItemRequest(chatId, customerName, rawText, parsedItem) {
  const lang = getLang(chatId);
  const invDb = readJson(invPath);
  const session = getSession(chatId, customerName);
  const itemName = parsedItem?.name || rawText.trim();
  const qtyText = parsedItem?.qty || 'Custom qty';
  const unitsNeeded = Math.max(1, Number(parsedItem?.unitsNeeded) || 1);

  const match = invDb.items.find((i) =>
    itemName.toLowerCase().includes(i.name.split('(')[0].trim().toLowerCase()) ||
    i.name.toLowerCase().includes(itemName.toLowerCase())
  );

  if (!match || match.stock < unitsNeeded) {
    const availText = match ? `${match.stock} unit(s)` : '0';
    logRestockRequest(chatId, customerName, itemName, qtyText);
    session.stage = 'browsing';
    const outMsg =
      lang === 'ta'
        ? `மன்னிக்கவும்! "${itemName} (${qtyText})" தற்போது எங்களிடம் போதுமான இருப்பு இல்லை (கையிருப்பு: ${availText}).\n\nநீங்கள் நேராக எங்கள் கடைக்கு வரலாம், அல்லது காத்திருக்கலாம்—உங்கள் தேவையைப் பதிவு செய்துள்ளோம்; கடை கையிருப்பைப் புதுப்பித்தவுடன் உங்களுக்குத் தகவல் அனுப்புவோம்!`
        : `Sorry! We don't have enough stock for "${itemName} (${qtyText})" right now (available: ${availText}).\n\nYou can visit our store directly, or wait—we've logged your request and our shop will notify you as soon as your required KGs/stock are updated!`;
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: outMsg,
      reply_markup: buildCatalogKeyboard(lang, invDb.items, session)
    });
    return;
  }

  session.items.push({
    idx: session.items.length,
    sku: match.sku,
    name: match.name,
    qty: qtyText,
    unitsNeeded,
    status: 'In Stock'
  });
  session.stage = 'browsing';

  const addedMsg =
    lang === 'ta'
      ? `✅ "${match.name} (${qtyText})" உங்கள் ஆர்டரில் சேர்க்கப்பட்டது! (மொத்தம்: ${session.items.length})`
      : `✅ Added "${match.name} (${qtyText})" to your order! (${session.items.length} item(s) in cart)`;
  await tgCall('sendMessage', {
    chat_id: chatId,
    text: addedMsg,
    reply_markup: buildCatalogKeyboard(lang, invDb.items, session)
  });
}

async function finalizeConfirmedOrder(chatId, session) {
  const ordersDb = readJson(ordersPath);
  const invDb = readJson(invPath);
  const lang = getLang(chatId);
  const keyText = `${session.customerName}::${session.address}::${session.items.map((i) => i.name + i.qty).join(',')}`;
  const hash = crypto.createHash('sha256').update(`${chatId}::${keyText}`).digest('hex').slice(0, 16);

  if (ordersDb.lastHashes.includes(hash)) {
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: lang === 'ta' ? `⚠️ இந்த ஆர்டர் ஏற்கனவே பதிவு செய்யப்பட்டுள்ளது.` : `⚠️ Duplicate order blocked: this order is already in our packing queue.`
    });
    return;
  }

  const order = {
    id: 'RS-' + Math.floor(1000 + Math.random() * 9000),
    chatId: String(chatId),
    customer: session.customerName,
    address: session.address,
    pin: session.pin,
    items: session.items.map((it, idx) => ({ idx, name: it.name, qty: it.qty, status: 'In Stock' })),
    status: 'Packing',
    createdAt: new Date().toISOString()
  };

  ordersDb.orders.unshift(order);
  ordersDb.lastHashes.unshift(hash);
  ordersDb.lastHashes = ordersDb.lastHashes.slice(0, 50);

  const lowAlerts = [];
  for (const ordered of session.items) {
    const match = invDb.items.find((i) => i.sku === ordered.sku);
    if (match) {
      match.stock = Math.max(0, match.stock - (ordered.unitsNeeded || 1));
      if (match.stock <= match.threshold && !invDb.alertedSkus.includes(match.sku)) {
        invDb.alertedSkus.push(match.sku);
        lowAlerts.push(`${match.name}: ${match.stock} left (min ${match.threshold})`);
      }
    }
  }

  writeJson(ordersPath, ordersDb);
  writeJson(invPath, invDb);
  broadcastState();

  const confirmText =
    lang === 'ta'
      ? `✅ ஆர்டர் #${order.id} உறுதி செய்யப்பட்டது!\n📍 முகவரி: ${order.address} (PIN ${order.pin})\nபேக்கிங் தொடங்கிவிட்டது.`
      : `✅ Order #${order.id} confirmed!\n📍 Delivery to: ${order.address} (PIN ${order.pin})\nPacking has started now.`;
  await tgCall('sendMessage', { chat_id: chatId, text: confirmText });

  if (lowAlerts.length && FOUNDER_CHAT_ID) {
    await tgCall('sendMessage', {
      chat_id: FOUNDER_CHAT_ID,
      text: `🔔 Low-Stock Reorder Alert:\n• ${lowAlerts.join('\n• ')}`
    });
  }
}

async function handleIncomingMessage(chatId, customerName, text) {
  const session = getSession(chatId, customerName);
  const lang = getLang(chatId);
  const invDb = readJson(invPath);

  if (session.stage === 'awaiting_other') {
    const ai = await askGeminiFriend(chatId, customerName, text, invDb.items, 'other_item');
    await handleCustomItemRequest(chatId, customerName, text, ai?.requestedItem);
    return;
  }

  if (session.stage === 'awaiting_address') {
    const check = await validateCoimbatoreAddress(text);
    if (!check.valid) {
      let errMsg = '';
      if (check.reason === 'invalid_coimbatore_pin') {
        errMsg =
          lang === 'ta'
            ? `❌ ${check.pin} செல்லுபடியாகும் கோயம்புத்தூர் PIN குறியீடு அல்ல. தயவுசெய்து சரியான கோயம்புத்தூர் PIN (எ.கா: 641002 R.S. Puram, 641012 Gandhipuram, 641004 Peelamedu) உடன் முகவரியை அனுப்பவும்.`
            : `❌ ${check.pin} is not a valid Coimbatore delivery PIN code. Please enter a real Coimbatore address with a valid PIN (e.g. 641002 R.S. Puram, 641012 Gandhipuram, 641004 Peelamedu).`;
      } else if (check.reason === 'incomplete_address') {
        errMsg =
          lang === 'ta'
            ? `❌ PIN ${check.pin} (${check.primaryArea}) சரியானது, ஆனால் முழு தெரு / வீட்டு எண் இல்லை. தயவுசெய்து முழு கோயம்புத்தூர் முகவரியை அனுப்பவும்.`
            : `❌ PIN ${check.pin} (${check.primaryArea}) is valid, but street/door details are missing. Please send your full Coimbatore street address + PIN.`;
      } else {
        errMsg =
          lang === 'ta'
            ? `தயவுசெய்து கோயம்புத்தூர் PIN குறியீட்டுடன் (எ.கா: 641002) முழு முகவரியையும் அனுப்பவும்.`
            : `Please include a valid 6-digit Coimbatore PIN code (e.g. 641002) along with your street address.`;
      }
      await tgCall('sendMessage', { chat_id: chatId, text: errMsg });
      return;
    }
    session.address = check.formattedAddress;
    session.pin = check.pin;
    session.stage = 'awaiting_confirm';
    const listText = session.items.map((i) => `• ${i.name} (${i.qty})`).join('\n');
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        lang === 'ta'
          ? `📋 ஆர்டர் சுருக்கம்:\n${listText}\n\n📍 முகவரி: ${session.address} (PIN: ${session.pin})\n\nஉறுதி செய்ய கீழே உள்ள பட்டனை அழுத்தவும்:`
          : `📋 Order Summary:\n${listText}\n\n📍 Address: ${session.address} (PIN: ${session.pin})\n\nTap below to confirm your order:`,
      reply_markup: {
        inline_keyboard: [
          [
            { text: '✅ Confirm Order', callback_data: `confirm_order:${chatId}` },
            { text: '❌ Cancel', callback_data: `cancel_order:${chatId}` }
          ]
        ]
      }
    });
    return;
  }

  // Friendly chat / quality Q&A / natural add
  const ai = await askGeminiFriend(chatId, customerName, text, invDb.items, 'chat');
  if (ai?.intent === 'add_item' && ai.requestedItem) {
    await handleCustomItemRequest(chatId, customerName, text, ai.requestedItem);
    return;
  }

  const replyText =
    ai?.reply ||
    (lang === 'ta'
      ? `வணக்கம் ${customerName}! எங்கள் பொருட்கள் அனைத்தும் தரமானவை. கீழே உள்ள பட்டன்களை அழுத்தி ஆர்டர் செய்யலாம்:`
      : `Vanakkam ${customerName}! All our groceries are fresh and top quality. Tap any item below to start your order:`);

  await tgCall('sendMessage', {
    chat_id: chatId,
    text: replyText,
    reply_markup: buildCatalogKeyboard(lang, invDb.items, session)
  });
}

async function handleCallbackQuery(cq) {
  const data = cq.data || '';
  const chatId = String(cq.message.chat.id);
  const customerName = [cq.from?.first_name, cq.from?.last_name].filter(Boolean).join(' ') || 'Customer';
  const session = getSession(chatId, customerName);
  const lang = getLang(chatId);
  const invDb = readJson(invPath);

  if (data.startsWith('lang:')) {
    const chosen = data.split(':')[1] === 'ta' ? 'ta' : 'en';
    chatLanguages.set(chatId, chosen);
    await tgCall('answerCallbackQuery', {
      callback_query_id: cq.id,
      text: chosen === 'ta' ? 'தமிழ் தேர்ந்தெடுக்கப்பட்டது' : 'English selected'
    });
    await sendCatalogMenu(chatId);
    return;
  }

  if (data.startsWith('add_sku:')) {
    const sku = data.split(':')[1];
    const item = invDb.items.find((i) => i.sku === sku);
    if (!item || item.stock <= 0) {
      await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Out of stock!' });
      return;
    }
    session.items.push({
      idx: session.items.length,
      sku: item.sku,
      name: item.name,
      qty: '1 pack',
      unitsNeeded: 1,
      status: 'In Stock'
    });
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: `Added ${item.name}` });
    const cartLines = session.items.map((i, n) => `${n + 1}. ${i.name} (${i.qty})`).join('\n');
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        lang === 'ta'
          ? `🛍️ உங்கள் கூடை:\n${cartLines}\n\nமேலும் சேர்க்கலாம் அல்லது Checkout அழுத்தவும்:`
          : `🛍️ Your Cart:\n${cartLines}\n\nAdd more items or tap Checkout:`,
      reply_markup: buildCatalogKeyboard(lang, invDb.items, session)
    });
    return;
  }

  if (data === 'other_item') {
    session.stage = 'awaiting_other';
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Type your item & KGs' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        lang === 'ta'
          ? `உங்களுக்குத் தேவையான பொருள் மற்றும் அளவை (எ.கா: "Ponni Rice - 25 kg" அல்லது வேறு பொருள்) டைப் செய்து அனுப்பவும்:`
          : `Please type the item name and quantity/KGs you need (e.g. "Ponni Rice - 25 kg" or any other item):`
    });
    return;
  }

  if (data === 'clear_cart') {
    session.items = [];
    session.stage = 'browsing';
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Cart cleared' });
    await sendCatalogMenu(chatId);
    return;
  }

  if (data === 'start_checkout') {
    if (!session.items.length) {
      await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Cart is empty' });
      return;
    }
    session.stage = 'awaiting_address';
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Enter Coimbatore address' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      text:
        lang === 'ta'
          ? `📍 டெலிவரி செய்ய உங்கள் கோயம்புத்தூர் முகவரி மற்றும் PIN குறியீட்டை (641xxx) அனுப்பவும்:`
          : `📍 Please send your Coimbatore delivery address with 6-digit PIN code (641xxx):`
    });
    return;
  }

  if (data.startsWith('confirm_order:')) {
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Confirmed!' });
    if (session.items.length && session.address && session.pin) {
      const snapshot = { ...session, items: [...session.items] };
      userSessions.delete(chatId);
      await finalizeConfirmedOrder(chatId, snapshot);
    }
    return;
  }

  if (data.startsWith('cancel_order:')) {
    userSessions.delete(chatId);
    await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text: 'Cancelled' });
    await tgCall('sendMessage', {
      chat_id: chatId,
      text: lang === 'ta' ? 'ஆர்டர் ரத்து செய்யப்பட்டது.' : 'Order cancelled. Send /start anytime to begin again.'
    });
    return;
  }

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
          ? `👍 Got it! We will pack the store's recommended alternative for "${order.items[itemIdx].name}" in #${order.id}.`
          : `👌 Removed "${order.items[itemIdx].name}" from #${order.id}.`
    });
  }
}

let lastUpdateId = 0;
async function pollTelegram() {
  if (!BOT_TOKEN) return;
  try {
    const res = await fetch(
      `https://api.telegram.org/bot${BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=20`
    );
    const json = await res.json();
    if (!json.ok) {
      lastPollStatus = `tg_error_${json.error_code || 'unknown'}`;
      lastPollError = json.description || 'Telegram API error';
      console.error('Telegram API error:', lastPollStatus, lastPollError);
      await new Promise((r) => setTimeout(r, 3000));
    } else if (Array.isArray(json.result)) {
      lastPollStatus = 'ok';
      lastPollError = null;
      for (const upd of json.result) {
        lastUpdateId = upd.update_id;
        if (upd.callback_query) {
          await handleCallbackQuery(upd.callback_query);
        } else if (upd.message && upd.message.text) {
          const msg = upd.message;
          const text = msg.text.trim();
          const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(' ') || 'Customer';
          if (text === '/start' || text === '/lang' || !chatLanguages.has(String(msg.chat.id))) {
            getSession(msg.chat.id, name);
            await sendLanguagePrompt(msg.chat.id);
          } else {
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

function readRawBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => resolve(raw));
  });
}

async function readBody(req) {
  const raw = await readRawBody(req);
  return raw ? JSON.parse(raw) : {};
}

const igFounder = createIgFounderModule({ rootDir, tgCall });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(
      JSON.stringify({
        ok: true,
        botConfigured: Boolean(BOT_TOKEN),
        geminiConfigured: Boolean(GEMINI_API_KEY),
        igDirectConfigured: Boolean((process.env.IG_ACCESS_TOKEN || '').trim() && (process.env.IG_ACCOUNT_ID || '').trim()),
        lastPollStatus,
        lastPollError,
        lastUpdateId
      })
    );
    return;
  }

  try {
    if (await igFounder.handleRequest(req, res, url, readRawBody)) return;
  } catch (err) {
    console.error('IG Founder route error:', err.message);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Internal server error' }));
    }
    return;
  }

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
    if (!order || !order.items[itemIdx]) return res.writeHead(404).end('Not found');
    order.items[itemIdx].status = 'Awaiting Customer';
    writeJson(ordersPath, ordersDb);
    broadcastState();
    await tgCall('sendMessage', {
      chat_id: order.chatId,
      text: `⚠️ Stock Update for #${order.id}: "${order.items[itemIdx].name}" is low on shelf. Can we send our store's recommended alternative?`,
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
    if (!order) return res.writeHead(404).end('Not found');
    order.status = 'Out for Delivery';
    writeJson(ordersPath, ordersDb);
    broadcastState();
    await tgCall('sendMessage', {
      chat_id: order.chatId,
      text: `🚚 Order #${order.id} is packed & verified! Out for delivery to ${order.address}. ETA: 35 mins.`
    });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/restock') {
    const { sku, addQty } = await readBody(req);
    const invDb = readJson(invPath);
    const item = invDb.items.find((i) => i.sku === sku);
    if (!item) return res.writeHead(404).end('Not found');
    item.stock += Math.max(1, Number(addQty) || 10);
    invDb.alertedSkus = invDb.alertedSkus.filter((s) => s !== sku);
    writeJson(invPath, invDb);
    broadcastState();
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/notify-restock') {
    const { reqId } = await readBody(req);
    const db = readJson(restockPath);
    const r = db.requests.find((x) => x.id === reqId);
    if (!r) return res.writeHead(404).end('Not found');
    r.status = 'Notified';
    writeJson(restockPath, db);
    broadcastState();
    await tgCall('sendMessage', {
      chat_id: r.chatId,
      text: `🔔 Good news from Local Supermarket! Your requested stock for "${r.itemName} (${r.qtyText})" is now updated and available. Send /start to place your order!`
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
      `📊 Local Supermarket — Founder Snapshot`,
      `• Confirmed Orders: ${ordersDb.orders.length}`,
      `• Low-Stock SKUs (${lowStock.length}):`,
      lowStock.length
        ? lowStock.map((i) => `  - ${i.name}: ${i.stock} left (min ${i.threshold})`).join('\n')
        : '  - All staples healthy'
    ].join('\n');
    if (target) await tgCall('sendMessage', { chat_id: target, text: report });
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
    return;
  }

  res.writeHead(404).end('Not found');
});

server.listen(PORT, () => {
  console.log(`Rengas Real-Time Server running at http://localhost:${PORT}`);
  console.log(`Telegram Bot: ${BOT_TOKEN ? 'LIVE polling active (text + buttons)' : 'Dry-run'}`);
  if (BOT_TOKEN) pollTelegram();
});
