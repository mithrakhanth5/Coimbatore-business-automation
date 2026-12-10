# Mithran Automation Server

Zero-dependency Node.js 22 server (`node realtime-server/server.mjs`).

## Environment Variables

- `PORT` (default `3000`)
- `GEMINI_API_KEY` — Google AI Studio key for multilingual AI Founder DM replies
- `TELEGRAM_BOT_TOKEN` & `TELEGRAM_CHAT_ID` — sends instant founder alerts when a lead shares business/WhatsApp details
- `IG_VERIFY_TOKEN`, `IG_APP_SECRET`, `IG_ACCESS_TOKEN`, `IG_ACCOUNT_ID` — Meta Instagram Graph API & Webhook credentials
- `FOUNDER_WHATSAPP` *(optional)* — WhatsApp CTA number (`91...`) on `/docs/*` pages
- `PUBLIC_BASE_URL` *(optional)* — override public origin used in generated links

## Run Locally

```bash
node realtime-server/server.mjs
```
