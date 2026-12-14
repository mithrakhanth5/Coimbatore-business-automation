/**
 * Mithran Automation — Daily IST (9:00 AM & 9:00 PM) Health, Security & Tech/Patch Monitor
 * Zero external dependencies. Runs cleanly alongside live IG & Telegram Dynamo flows.
 */

const TECH_RADAR_REPOS = [
  { repo: 'n8n-io/n8n', label: 'n8n Workflow Engine' },
  { repo: 'googleapis/js-genai', label: 'Google Gemini JS SDK' },
  { repo: 'supabase/supabase', label: 'Supabase DB Platform' }
];

function getIstClock(now = new Date()) {
  const istMs = now.getTime() + (5.5 * 60 * 60 * 1000);
  const ist = new Date(istMs);
  const yyyy = ist.getUTCFullYear();
  const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const hh = ist.getUTCHours();
  const min = ist.getUTCMinutes();
  return {
    dateStr: `${yyyy}-${mm}-${dd}`,
    hour: hh,
    minute: min,
    timeLabel: `${String(hh).padStart(2, '0')}:${String(min).padStart(2, '0')} IST`
  };
}

async function safeFetchJson(url, opts = {}, timeoutMs = 5000) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mithran-Automation-Ops-Monitor/1.0', ...(opts.headers || {}) },
      ...opts,
      signal: AbortSignal.timeout(timeoutMs)
    });
    const ct = String(res.headers.get('content-type') || '').toLowerCase();
    const data = ct.includes('json') ? await res.json() : null;
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: null };
  }
}

export function createOpsMonitor({ igFounder, telegramDynamo, tgCall, getPort }) {
  let lastSlotKey = '';
  let lastReport = null;

  async function runDailyOpsReport({ sendTelegram = false, dryRun = false, triggerSource = 'manual' } = {}) {
    const cfg = igFounder.getConfig();
    const port = typeof getPort === 'function' ? getPort() : Number(process.env.PORT || 3000);
    const localBase = `http://127.0.0.1:${port}`;
    const ist = getIstClock();

    // 1. Health Check
    const t0 = Date.now();
    const healthRes = await safeFetchJson(`${localBase}/health`);
    const healthLatencyMs = Date.now() - t0;

    const leads = igFounder.getLeads();
    const tickedCount = leads.filter((l) => l.followUpSelected).length;

    let sheetStatus = 'Not configured';
    if (cfg.googleSheetWebhookUrl) {
      const sep = cfg.googleSheetWebhookUrl.includes('?') ? '&' : '?';
      const sh = await safeFetchJson(`${cfg.googleSheetWebhookUrl}${sep}action=list`, {}, 6000);
      sheetStatus = sh.ok && sh.data?.ok ? `OK (${(sh.data.leads || []).length} rows)` : `Warning (HTTP ${sh.status || 'err'})`;
    }

    let tgWebhookStatus = 'Unchecked';
    if (!dryRun && tgCall) {
      const whInfo = await tgCall('getWebhookInfo', {}).catch(() => null);
      if (whInfo?.ok) {
        tgWebhookStatus = whInfo.result?.last_error_message
          ? `Warning: ${whInfo.result.last_error_message}`
          : `OK (pending: ${whInfo.result?.pending_update_count || 0})`;
      }
    } else if (dryRun) {
      tgWebhookStatus = 'Skipped (dryRun)';
    }

    // 2. Security Check (live self-probe of auth gates + config posture)
    const whProbe = await safeFetchJson(`${localBase}/webhooks/telegram`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: { chat: { id: 1 }, text: '/leads' } })
    });
    const adminProbe = await safeFetchJson(`${localBase}/api/dynamo/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '/leads', dryRun: true })
    });

    const hasWebhookSecret = Boolean(telegramDynamo.getWebhookSecret?.());
    const hasAdminToken = Boolean(telegramDynamo.getAdminToken?.());
    const webhookLocked = !hasWebhookSecret ? 'Unconfigured (no BOT_TOKEN)' : (whProbe.status === 401 ? 'PASS (401)' : `WARN (${whProbe.status})`);
    const adminLocked = !hasAdminToken ? 'Unconfigured (no BOT_TOKEN)' : (adminProbe.status === 401 ? 'PASS (401)' : `WARN (${adminProbe.status})`);
    const igSigConfigured = Boolean(cfg.igAppSecret);
    const tgChatLocked = Boolean(cfg.founderTelegramChatId);

    // 3. Patch & GitHub Technology Radar Check (for Founder Consideration)
    let nodePatchInfo = `Current: ${process.version}`;
    const nodeIdx = await safeFetchJson('https://nodejs.org/dist/index.json', {}, 5000);
    if (nodeIdx.ok && Array.isArray(nodeIdx.data)) {
      const majorPrefix = process.version.split('.')[0] + '.';
      const latestSameMajor = nodeIdx.data.find((r) => String(r.version || '').startsWith(majorPrefix));
      if (latestSameMajor?.version) {
        nodePatchInfo = latestSameMajor.version === process.version
          ? `${process.version} (Up to date)`
          : `${process.version} -> Patch ${latestSameMajor.version} available`;
      }
    }

    let repoHeadInfo = 'Unknown';
    const repoCommit = await safeFetchJson('https://api.github.com/repos/mithrakhanth5/Coimbatore-business-automation/commits/main', {}, 5000);
    if (repoCommit.ok && repoCommit.data?.sha) {
      const sha = String(repoCommit.data.sha).slice(0, 7);
      const msg = String(repoCommit.data.commit?.message || '').split('\n')[0].slice(0, 48);
      repoHeadInfo = `${sha} (${msg})`;
    }

    const techUpdates = [];
    for (const item of TECH_RADAR_REPOS) {
      const rel = await safeFetchJson(`https://api.github.com/repos/${item.repo}/releases/latest`, {}, 4500);
      if (rel.ok && rel.data?.tag_name) {
        techUpdates.push(`• ${item.label}: ${rel.data.tag_name}`);
      }
    }

    const escMd = (s = '') => String(s || '').replace(/([_*`\[])/g, '\\$1');
    const lines = [
      `🛡️ *Mithran Automation — Daily Ops & Security Report*`,
      `🕒 ${escMd(ist.dateStr)} ${escMd(ist.timeLabel)} (${escMd(triggerSource)})`,
      ``,
      `*1. Health Check:*`,
      `• Server /health: ${healthRes.ok ? `OK (${healthLatencyMs}ms)` : `FAIL (${healthRes.status})`}`,
      `• Leads in Memory: ${leads.length} (${tickedCount} ticked)`,
      `• Google Sheet DB: ${escMd(sheetStatus)}`,
      `• Telegram Webhook: ${escMd(tgWebhookStatus)}`,
      ``,
      `*2. Security Check:*`,
      `• Webhook Secret Lock: ${escMd(webhookLocked)}`,
      `• Admin API Lock: ${escMd(adminLocked)}`,
      `• Founder Chat Lock: ${tgChatLocked ? 'PASS' : 'WARN (Missing ID)'}`,
      `• Meta IG App Secret: ${igSigConfigured ? 'PASS' : 'WARN (Unset)'}`,
      ``,
      `*3. Patch & GitHub Tech Radar (For Review):*`,
      `• Node.js Runtime: ${escMd(nodePatchInfo)}`,
      `• Repo Main HEAD: ${escMd(repoHeadInfo)}`,
      ...(techUpdates.length > 0 ? techUpdates.map((t) => escMd(t)) : ['• GitHub radar: rate-limited or offline (retry later)']),
      ``,
      `_Reply \`/leads\` or \`/pending\` anytime to manage follow-ups._`
    ];

    const reportText = lines.join('\n');
    let telegramSent = false;
    if (sendTelegram && !dryRun && tgCall && cfg.founderTelegramChatId) {
      const tgRes = await tgCall('sendMessage', {
        chat_id: cfg.founderTelegramChatId,
        text: reportText,
        parse_mode: 'Markdown',
        disable_web_page_preview: true
      });
      telegramSent = Boolean(tgRes?.ok);
    }

    lastReport = {
      at: new Date().toISOString(),
      ist: `${ist.dateStr} ${ist.timeLabel}`,
      triggerSource,
      healthOk: Boolean(healthRes.ok),
      leadsCount: leads.length,
      webhookLocked,
      adminLocked,
      nodePatchInfo,
      techUpdatesCount: techUpdates.length,
      telegramSent,
      reportText
    };
    return lastReport;
  }

  function startIstSchedule() {
    const timer = setInterval(async () => {
      try {
        const ist = getIstClock();
        // Fire once at 09:00 IST and once at 21:00 IST (within minute 0..4 window so cold-starts don't miss it)
        if ((ist.hour === 9 || ist.hour === 21) && ist.minute <= 4) {
          const slotKey = `${ist.dateStr}-${String(ist.hour).padStart(2, '0')}`;
          if (lastSlotKey !== slotKey) {
            lastSlotKey = slotKey;
            await runDailyOpsReport({ sendTelegram: true, triggerSource: `${ist.hour === 9 ? '9AM' : '9PM'} IST Schedule` });
          }
        }
      } catch (err) {
        console.error('[OpsMonitor] Scheduled run error:', err.message);
      }
    }, 60 * 1000);
    if (typeof timer.unref === 'function') timer.unref();
    return timer;
  }

  return {
    runDailyOpsReport,
    startIstSchedule,
    getIstClock,
    getLastReport: () => lastReport
  };
}
