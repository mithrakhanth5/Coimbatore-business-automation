# Coimbatore Business Process Automation

GitHub-hosted automation demo & operating toolkit for Coimbatore SMEs (starting with **A. Rangaswamy Chettiar Sons & Co. / Rengas Supermarket**).

## Structure
- [index.html](./index.html) — GitHub Pages interactive demo (Sandbox + optional live GitHub Actions `repository_dispatch`)
- [.github/workflows/process-order.yml](./.github/workflows/process-order.yml) — Parses incoming orders, blocks duplicates, updates `data/orders.json` & `data/inventory.json`, and sends WhatsApp Cloud API messages
- [.github/workflows/daily-founder-snapshot.yml](./.github/workflows/daily-founder-snapshot.yml) — Scheduled 9:00 PM IST (`30 15 * * *` UTC) founder summary & low-stock report
- [01_crm_prospect_tracker.csv](./01_crm_prospect_tracker.csv) — Coimbatore prospect pipeline
- [02_roi_payback_calculator.html](./02_roi_payback_calculator.html) — Discovery ROI & payback calculator
- `03_templates/` — Discovery, Pilot SOW, UAT/Handover, and Outreach templates

## Setup on GitHub
1. Push this repo to `https://github.com/mithrakhanth5/Coimbatore-business-automation.git`.
2. Enable **GitHub Pages** (**Settings → Pages → Deploy from `main` / `/ (root)`**).
3. *(Optional for live WhatsApp)* Add `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and `WHATSAPP_TO_NUMBER` under **Settings → Secrets and variables → Actions**.
