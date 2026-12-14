import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import dns from 'node:dns';
import net from 'node:net';
import { fileURLToPath } from 'node:url';
import { createIgFounderModule } from './ig_founder.mjs';
import { createTelegramDynamoModule } from './telegram_dynamo.mjs';
import { createOpsMonitor } from './ops_monitor.mjs';

// Prevent Node 22 IPv6/happy-eyeballs 300s fetch hangs on cloud hosts (e.g. Render free tier)
dns.setDefaultResultOrder('ipv4first');
if (typeof net.setDefaultAutoSelectFamily === 'function') {
  net.setDefaultAutoSelectFamily(false);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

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

async function tgCall(method, body) {
  if (!BOT_TOKEN) return null;
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000)
  });
  const data = await res.json();
  if (!data?.ok) {
    console.error(`Telegram API error (${method}):`, data?.error_code, data?.description);
    if (method === 'sendMessage' && body?.parse_mode) {
      const plainBody = { ...body };
      delete plainBody.parse_mode;
      const retryRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(plainBody),
        signal: AbortSignal.timeout(8000)
      });
      return retryRes.json();
    }
  }
  return data;
}

function readRawBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (c) => (raw += c));
    req.on('end', () => resolve(raw));
  });
}

const igFounder = createIgFounderModule({ rootDir, tgCall });
const telegramDynamo = createTelegramDynamoModule({ igFounder, tgCall });
const opsMonitor = createOpsMonitor({
  igFounder,
  telegramDynamo,
  tgCall,
  getPort: () => server.address()?.port || PORT
});
telegramDynamo.setOpsMonitor(opsMonitor);

const LANDING_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Mithran Automations — Coimbatore</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      background: radial-gradient(circle at top right, #103226 0%, #07130f 60%);
      color: #eef6f2;
    }
    .card {
      max-width: 560px;
      width: 100%;
      background: #0c1f18;
      border: 1px solid rgba(245, 196, 81, 0.28);
      border-radius: 18px;
      padding: 28px;
      box-shadow: 0 20px 44px rgba(0, 0, 0, 0.35);
    }
    .badge {
      display: inline-block;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(245, 196, 81, 0.14);
      border: 1px solid rgba(245, 196, 81, 0.45);
      color: #f5c451;
      font-size: 12px;
      font-weight: 700;
      margin-bottom: 14px;
    }
    h1 { font-size: 26px; margin-bottom: 10px; }
    p { color: #9eb7ab; line-height: 1.6; font-size: 15px; margin-bottom: 20px; }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    a.btn {
      display: inline-block;
      padding: 11px 18px;
      border-radius: 10px;
      background: linear-gradient(135deg, #f5c451, #d99b26);
      color: #07130f;
      font-weight: 700;
      font-size: 14px;
      text-decoration: none;
    }
    a.link {
      display: inline-block;
      padding: 11px 16px;
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #cbd5e1;
      font-size: 14px;
      text-decoration: none;
    }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">Mithran Automations • Coimbatore</span>
    <h1>Business Workflow &amp; AI Automation</h1>
    <p>Custom WhatsApp, Instagram, and internal workflow systems for tea estates, jewellery showrooms, and wholesale distributors — with mandatory human approvals.</p>
    <div class="actions">
      <a class="btn" href="https://ig.me/m/mithran.automation">Message on Instagram →</a>
      <a class="link" href="/privacy">Privacy Policy</a>
    </div>
  </main>
</body>
</html>`;

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' }).end(
      JSON.stringify({
        ok: true,
        service: 'mithran-automation',
        telegramAlertsConfigured: Boolean(BOT_TOKEN && FOUNDER_CHAT_ID),
        geminiConfigured: Boolean(GEMINI_API_KEY),
        igDirectConfigured: Boolean((process.env.IG_ACCESS_TOKEN || '').trim() && (process.env.IG_ACCOUNT_ID || '').trim())
      })
    );
    return;
  }

  if (req.method === 'GET' && url.pathname === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(LANDING_HTML);
    return;
  }

  try {
    if (await igFounder.handleRequest(req, res, url, readRawBody)) return;
    if (await telegramDynamo.handleRequest(req, res, url, readRawBody)) return;
  } catch (err) {
    console.error('IG Founder route error:', err.message);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Internal server error' }));
    }
    return;
  }

  res.writeHead(404).end('Not found');
});

server.listen(PORT, () => {
  console.log(`Mithran Automation Server running at http://localhost:${PORT}`);
  igFounder.hydrateFromGoogleSheet?.().catch(() => {});
  opsMonitor.startIstSchedule();
  const extUrl = (process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
  if (BOT_TOKEN && extUrl) {
    const wh = `${extUrl}/webhooks/telegram`;
    const whSecret = telegramDynamo.getWebhookSecret?.() || '';
    tgCall('setWebhook', {
      url: wh,
      allowed_updates: ['message', 'callback_query'],
      ...(whSecret ? { secret_token: whSecret } : {})
    })
      .then((r) => console.log('Telegram Dynamo webhook registered:', wh, r?.ok))
      .catch((e) => console.error('Telegram webhook auto-register failed:', e.message));
  }
});
