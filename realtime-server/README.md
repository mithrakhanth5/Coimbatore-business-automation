# Rengas Supermarket — Real-Time 2-Way Telegram Server

Zero-dependency Node.js 22 server that connects `@rengas_demo_bot` directly to a live Counter Packing Dashboard via Server-Sent Events (SSE).

## Run Locally
Create `realtime-server/.env` (gitignored, never committed):
```env
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_CHAT_ID=1893207292
```
Then start:
```powershell
node realtime-server/server.mjs
```
Open `http://localhost:3000` in your browser and send a grocery list to `@rengas_demo_bot` on Telegram.
