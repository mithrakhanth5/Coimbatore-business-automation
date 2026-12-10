# Mithran Automations — Instagram AI Founder & Workflow Server

Zero-dependency Node.js 22 server powering:

- **Direct Meta Instagram Webhooks (`/webhooks/instagram`)** — handles incoming Instagram DMs and Reel/Post `comments` (`TEA`, `GOLD`, `COCONUT`, `DEMO`) with HMAC-SHA256 signature verification.
- **Multilingual AI Founder Replies (`Gemini` + deterministic fallback)** — replies in English, Tamil/Tanglish, Malayalam, or Hindi and qualifies leads.
- **Hosted Mobile Guides (`/docs/tea`, `/docs/jewellery`, `/docs/mandi`, `/docs/overview`)** and Meta compliance pages (`/privacy`, `/data-deletion`).
- **Private Lead Console (`/ig-founder`)** & Telegram founder alerts (`TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
- **Universal Bridge API (`/api/founder-agent`, `/api/ig-comment`)** for Make, n8n, or Cloudflare Workers.

See [realtime-server/README.md](realtime-server/README.md) for environment variables and local run instructions.
