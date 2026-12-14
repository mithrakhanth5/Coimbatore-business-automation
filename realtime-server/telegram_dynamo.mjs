import crypto from 'node:crypto';

/**
 * Automation Dynamo — Separate Manual & Broadcast Control Center via Telegram
 * Runs alongside (never interrupts or disables) automated Instagram DM conversations.
 */
export function createTelegramDynamoModule({ igFounder, tgCall }) {
  const pendingJobs = new Map();
  let lastDynamoStatus = 'ready';
  let opsMonitorRef = null;

  function deriveToken(envName, domainTag) {
    const explicit = (process.env[envName] || '').trim();
    if (explicit) return explicit;
    const botToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
    if (!botToken) return '';
    return crypto.createHmac('sha256', botToken).update(domainTag).digest('hex').slice(0, 48);
  }

  function getWebhookSecret() {
    return deriveToken('TELEGRAM_WEBHOOK_SECRET', 'mithran-dynamo-tg-webhook-v1');
  }

  function getAdminToken() {
    return deriveToken('DYNAMO_ADMIN_TOKEN', 'mithran-dynamo-admin-v1');
  }

  function safeEqual(a, b) {
    const s1 = Buffer.from(String(a || ''), 'utf8');
    const s2 = Buffer.from(String(b || ''), 'utf8');
    if (!s1.length || s1.length !== s2.length) return false;
    return crypto.timingSafeEqual(s1, s2);
  }

  function isFounderAuthorized({ chatId, fromId, cfg }) {
    const expected = String(cfg?.founderTelegramChatId || '').trim();
    if (!expected || chatId == null || String(chatId).trim() === '') return false;
    if (String(chatId).trim() !== expected) return false;
    if (!expected.startsWith('-') && fromId != null && String(fromId).trim() !== expected) {
      return false;
    }
    return true;
  }

  function extractUrl(text = '') {
    const m = String(text).match(/https?:\/\/[^\s]+/i);
    return m ? m[0] : '';
  }

  function mapTelegramLanguage(raw = '') {
    const low = String(raw || '').toLowerCase();
    if (/tamil|தமிழ்/.test(low)) return 'ta';
    if (/hindi|हिंदी/.test(low)) return 'hi';
    if (/malayalam|മലയാളം/.test(low)) return 'ml';
    if (/tanglish/.test(low)) return 'tanglish';
    return 'en';
  }

  function recoverLeadFromTelegramAlert(senderId, messageText = '') {
    const cleanId = String(senderId || '').trim();
    if (!cleanId) return null;
    const text = String(messageText || '');
    const pick = (re) => {
      const m = text.match(re);
      return m ? m[1].trim() : '';
    };

    const igHandle = pick(/Instagram:\s*@?([A-Za-z0-9_.]+)/i)
      || (text.match(/@([A-Za-z0-9_.]+)/) || [])[1]
      || `ig_user_${cleanId.slice(-6)}`;
    const customer = pick(/Customer:\s*([^\n]+)/i);
    const companyRaw = pick(/Company:\s*([^\n]+)/i);
    const company = companyRaw && !/^pending$/i.test(companyRaw) ? companyRaw.replace(/\s*\([^)]+\)\s*$/, '').trim() : null;
    const langRaw = pick(/Language:\s*([^\n]+)/i);
    const industry = pick(/Industry:\s*([^\n]+)/i);
    const requirement = pick(/Requirement:\s*([^\n]+)/i);
    const waRaw = pick(/WhatsApp:\s*([^\n(]+)/i);
    const waDigits = waRaw && !/not shared/i.test(waRaw) ? waRaw.replace(/[^0-9+]/g, '') : '';
    const emailRaw = pick(/Email(?:\s*\(Google Meet\))?:\s*([^\s(\n]+)/i);

    return igFounder.upsertLead(cleanId, {
      username: igHandle,
      name: customer && customer.toLowerCase() !== igHandle.toLowerCase() ? customer : null,
      businessName: company,
      language: mapTelegramLanguage(langRaw),
      languageConfirmed: Boolean(langRaw),
      industryName: industry || null,
      painPoint: requirement && !/exploring automation/i.test(requirement) ? requirement : null,
      phoneOrWhatsapp: waDigits.length >= 10 ? waDigits : null,
      contactConsent: waDigits.length >= 10,
      email: emailRaw && emailRaw.includes('@') ? emailRaw : null,
      stage: waDigits.length >= 10 ? 'LEAD_CAPTURED' : 'REQUIREMENT_DISCOVERY',
      lastUserMessageAt: null,
      recoveredFromTelegram: true,
      notifiedInquiry: true,
      channel: 'ig_dm'
    });
  }

  async function findOrRecoverLead(ref, cq = null) {
    let lead = igFounder.getLeadByIdOrUsername(ref);
    if (!lead && typeof igFounder.hydrateFromGoogleSheet === 'function') {
      await igFounder.hydrateFromGoogleSheet();
      lead = igFounder.getLeadByIdOrUsername(ref);
    }
    const msgText = cq?.message?.text || cq?.message?.caption || '';
    const isRealTgTap = Boolean(cq?.id && !String(cq.id).startsWith('api_'));
    if (!lead && (msgText || isRealTgTap)) {
      lead = recoverLeadFromTelegramAlert(ref, msgText);
    }
    return lead;
  }

  function escMd(str = '') {
    return String(str || '').replace(/([_*`\[])/g, '\\$1');
  }

  function formatLeadLine(l, i, igFounderApi) {
    const within24 = igFounderApi.isWithinMeta24h(l);
    const winTag = within24 ? '🟢 24h' : '🟡 >24h';
    const tickTag = l.followUpSelected ? '☑️ Ticked' : '○';
    const contact = l.phoneOrWhatsapp ? `📱 ${escMd(l.phoneOrWhatsapp)}` : (l.email ? `✉️ ${escMd(l.email)}` : 'No contact yet');
    const biz = escMd(l.industryName || l.topic || 'General');
    return `${i + 1}. @${escMd(l.username)} (${escMd(l.stage)}) • ${biz}\n   ${tickTag} | ${winTag} | ${contact}`;
  }

  function deterministicParseCommand(text = '') {
    const t = String(text || '').trim();
    const low = t.toLowerCase();

    // 1. Explicit slash commands take highest priority
    if (/^\/?(?:start|help|dynamo|menu)(?:@[a-z0-9_]+)?\b/i.test(low)) return { action: 'HELP' };

    const dmSlash = t.match(/^\/dm(?:@[A-Za-z0-9_]+)?\s+@?([A-Za-z0-9_.]+)\s+([\s\S]+)$/i);
    if (dmSlash) {
      return { action: 'DM_ONE', targetUsername: dmSlash[1], messageText: dmSlash[2].trim() };
    }

    const tickSlash = t.match(/^\/(tick|untick)(?:@[A-Za-z0-9_]+)?\s+@?([A-Za-z0-9_.]+)/i);
    if (tickSlash) {
      return { action: tickSlash[1].toLowerCase() === 'tick' ? 'TICK_LEAD' : 'UNTICK_LEAD', targetUsername: tickSlash[2] };
    }

    if (/^\/broadcast(?:@[A-Za-z0-9_]+)?\s+([\s\S]+)$/i.test(t)) {
      const m = t.match(/^\/broadcast(?:@[A-Za-z0-9_]+)?\s+([\s\S]+)$/i);
      return { action: 'BROADCAST_ALL', messageText: m[1].trim() };
    }

    if (/^\/followup(?:@[A-Za-z0-9_]+)?!?$/i.test(t)) {
      return { action: 'FOLLOWUP_TICKED', immediate: t.endsWith('!') };
    }

    if (/^\/?(?:pending|incomplete)(?:@[a-z0-9_]+)?\b/i.test(low)) return { action: 'LIST_PENDING' };
    if (/^\/?leads(?:@[a-z0-9_]+)?\b/i.test(low)) return { action: 'LIST_LEADS' };
    if (/^\/?ticked(?:@[a-z0-9_]+)?\b/i.test(low)) return { action: 'LIST_TICKED' };
    if (/^\/?(?:ops|healthcheck|security)(?:@[a-z0-9_]+)?\b/i.test(low)) return { action: 'OPS_REPORT' };

    // 2. Natural-language @mention commands (tick / untick / DM one)
    const mention = t.match(/@([A-Za-z0-9_.]+)/);
    const hasUrl = extractUrl(t);
    if (mention && /(tick|mark|flag|add\s*to\s*follow|டிக்)/i.test(low) && !/(send|message|dm|அனுப்பு|போடு)/i.test(low)) {
      return { action: 'TICK_LEAD', targetUsername: mention[1] };
    }
    if (mention && /(untick|unmark|remove|நீக்கு)/i.test(low)) {
      return { action: 'UNTICK_LEAD', targetUsername: mention[1] };
    }
    if (mention) {
      const colonMsg = t.match(/:([\s\S]+)$/);
      const body = colonMsg ? colonMsg[1].trim() : t.replace(/@[A-Za-z0-9_.]+/, '').replace(/^(?:send|message|dm|msg|tell|ask)\s*(?:to)?/i, '').trim();
      if (body.length > 2) return { action: 'DM_ONE', targetUsername: mention[1], messageText: body };
    }

    // 3. Natural-language list / follow-up / broadcast commands (strip @mentions before keyword matching)
    const noMentionLow = low.replace(/@[a-z0-9_.]+/gi, '').trim();
    if (/(?:stopped\s*halfway|halfway|incomplete|not\s*completed|pending\s*leads|பாதியி|கொடுக்காம)/i.test(noMentionLow) && !/(?:send|message|dm|அனுப்பு|போடு)/i.test(noMentionLow)) {
      return { action: 'LIST_PENDING' };
    }
    if (/(?:show\s*(?:all\s*)?leads|list\s*leads|லீட்ஸ்\s*காட்டு)/i.test(noMentionLow)) {
      return { action: 'LIST_LEADS' };
    }
    if (/(?:show\s*ticked|ticked\s*leads|டிக்\s*பண்ண)/i.test(noMentionLow)) {
      return { action: 'LIST_TICKED' };
    }

    if (/(?:follow[\s-]?up|ஃபாலோ\s*அப்)/i.test(noMentionLow) && /(?:send|do|trigger|run|all|ticked|அனுப்பு|போடு)/i.test(noMentionLow)) {
      const wantIncomplete = /(?:halfway|incomplete|pending|எல்லா|பாதியி)/i.test(noMentionLow) && !/(?:ticked|marked|டிக்)/i.test(noMentionLow);
      return { action: wantIncomplete ? 'FOLLOWUP_INCOMPLETE' : 'FOLLOWUP_TICKED' };
    }

    if (hasUrl || (/(?:all\s*(?:leads|customers)|every(?:one|body)|எல்லா|அனைவருக்கு)/i.test(low) && /(?:send|share|video|link|broadcast|அனுப்பு|ஷேர்)/i.test(low))) {
      return {
        action: 'BROADCAST_ALL',
        messageText: hasUrl
          ? `Hi! 😊 Thought you might find our new video update helpful:\n${hasUrl}\n\nLet us know if you'd like to explore how this fits your business!`
          : t
      };
    }

    return null;
  }

  async function parseDynamoInstructionWithAI(text, leads, cfg) {
    const det = deterministicParseCommand(text);
    if (det) return det;

    if (!cfg.geminiApiKey) {
      return { action: 'HELP', note: 'Could not match command cleanly; showing Dynamo controls.' };
    }

    const compactLeads = leads.slice(0, 15).map((l) => ({
      senderId: l.senderId,
      username: l.username,
      industry: l.industryName || l.topic,
      stage: l.stage,
      ticked: Boolean(l.followUpSelected),
      hasContact: Boolean(l.phoneOrWhatsapp || l.email),
      within24h: igFounder.isWithinMeta24h(l)
    }));

    const prompt = [
      `You are Automation Dynamo — Mithran's Telegram command interpreter for manual Instagram outreach.`,
      `The owner writes instructions in English, Tamil, or Tanglish, just like ChatGPT.`,
      `Recent IG leads: ${JSON.stringify(compactLeads)}`,
      ``,
      `Owner Telegram message: """${text}"""`,
      ``,
      `Map this to ONE JSON command:`,
      `{`,
      `  "action": "LIST_PENDING | LIST_LEADS | LIST_TICKED | TICK_LEAD | UNTICK_LEAD | FOLLOWUP_TICKED | FOLLOWUP_INCOMPLETE | DM_ONE | BROADCAST_ALL | HELP",`,
      `  "targetUsername": "username or senderId if DM_ONE / TICK_LEAD / UNTICK_LEAD, else null",`,
      `  "messageText": "clean, friendly DM text ready to send on Instagram (no placeholders like [Name]) if DM_ONE or BROADCAST_ALL, else null",`,
      `  "ownerReply": "short friendly confirmation/question in the owner's language if action is HELP"`,
      `}`
    ].join('\n');

    const models = ['gemini-3-flash-preview', 'gemini-3.1-flash-lite', 'gemini-flash-lite-latest'];
    for (const model of models) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-goog-api-key': cfg.geminiApiKey },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { responseMimeType: 'application/json' }
            }),
            signal: AbortSignal.timeout(8500)
          }
        );
        const data = await res.json();
        if (!res.ok || data?.error) continue;
        let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        raw = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
        const parsed = JSON.parse(raw);
        if (parsed?.action) {
          lastDynamoStatus = `ok:${model}`;
          return parsed;
        }
      } catch (err) {
        lastDynamoStatus = `err:${model}:${err.message}`.slice(0, 100);
      }
    }
    return { action: 'HELP' };
  }

  function createPendingJob(job) {
    const id = crypto.randomBytes(4).toString('hex');
    pendingJobs.set(id, { ...job, createdAt: Date.now() });
    // Prune stale jobs > 30 mins
    for (const [k, v] of pendingJobs.entries()) {
      if (Date.now() - v.createdAt > 30 * 60 * 1000) pendingJobs.delete(k);
    }
    return id;
  }

  async function executeBatchJob(job, { dryRun = false } = {}) {
    const sent = [];
    const expired = [];
    const failed = [];

    for (const senderId of job.targets || []) {
      const lead = igFounder.getLeadByIdOrUsername(senderId);
      if (!lead) continue;
      const msg = job.messageText || igFounder.buildPersonalizedFollowUpText(lead);
      const out = await igFounder.sendManualDynamoDm(lead.senderId, msg, {
        tag: job.tag || 'dynamo_manual',
        markFollowUp: Boolean(job.markFollowUp),
        dryRun
      });
      if (out.ok) {
        sent.push(lead);
      } else if (out.expired24h) {
        expired.push({ lead, waLaunch: out.waLaunch });
      } else {
        failed.push({ lead, error: out.error });
      }
    }

    const lines = [
      `⚡ *Automation Dynamo — Batch Result*`,
      ``,
      `✅ *Sent on Instagram DM:* ${sent.length}`,
      expired.length ? `⏳ *Outside 24h Meta Window:* ${expired.length}` : null,
      failed.length ? `❌ *Failed:* ${failed.length}` : null
    ].filter(Boolean);

    if (expired.length > 0) {
      lines.push('', `*Expired >24h Leads (Meta blocks auto/API IG DMs >24h):*`);
      for (const item of expired.slice(0, 5)) {
        const wa = item.waLaunch ? ` → [WhatsApp](${item.waLaunch.waUrl})` : ' (No WA yet — reply manually on IG)';
        lines.push(`• @${escMd(item.lead.username)}${wa}`);
      }
    }
    if (failed.length > 0) {
      lines.push('', `*Errors:* ${failed.map((f) => `@${escMd(f.lead.username)}: ${escMd(f.error)}`).slice(0, 3).join('; ')}`);
    }

    return { ok: true, sentCount: sent.length, expiredCount: expired.length, failedCount: failed.length, summaryText: lines.join('\n') };
  }

  async function handleCommandText(text, { chatId, fromId, dryRun = false } = {}) {
    const cfg = igFounder.getConfig();
    if (!isFounderAuthorized({ chatId, fromId, cfg })) {
      console.warn('[Dynamo] Unauthorized command rejected');
      return { ok: false, unauthorized: true, replyText: 'Unauthorized Telegram user.' };
    }

    let allLeads = igFounder.getLeads();
    if (allLeads.length === 0 && typeof igFounder.hydrateFromGoogleSheet === 'function') {
      await igFounder.hydrateFromGoogleSheet();
      allLeads = igFounder.getLeads();
    }
    const cmd = await parseDynamoInstructionWithAI(text, allLeads, cfg);
    const targetChatId = chatId || cfg.founderTelegramChatId;

    const sendTg = async (msgText, extra = {}) => {
      if (!dryRun && tgCall && targetChatId) {
        await tgCall('sendMessage', {
          chat_id: targetChatId,
          text: msgText,
          parse_mode: 'Markdown',
          disable_web_page_preview: true,
          ...extra
        });
      }
    };

    if (cmd.action === 'HELP') {
      const helpMsg = cmd.ownerReply || [
        `⚡ *Automation Dynamo — Telegram Control Center*`,
        `_(Runs independently alongside your live 24/7 IG bot — automation stays active!)_`,
        ``,
        `*Quick Commands:*`,
        `• \`/pending\` — Leads stopped halfway (with ☑️ Tick & 📩 Send buttons)`,
        `• \`/leads\` — Recent IG leads & 24h DM status`,
        `• \`/followup\` — Send follow-up to all ☑️ Ticked leads`,
        `• \`/dm @username <msg>\` — Message one lead directly`,
        `• \`/broadcast <msg or link>\` — Send link/update to past IG leads`,
        `• \`/ops\` — Run Health, Security & Patch/Tech check now`,
        ``,
        `*Or just talk naturally in English / தமிழ் / Tanglish:*`,
        `• _"Send this video link https://... to all leads"_`,
        `• _"இவங்களுக்கு எல்லாம் follow up message போடு"_`,
        `• _"Message @name: Check out our new demo"_`
      ].join('\n');
      const replyMarkup = {
        inline_keyboard: [
          [
            { text: '📋 Pending Leads', callback_data: 'dynamo:list:pending' },
            { text: '☑️ Ticked Leads', callback_data: 'dynamo:list:ticked' }
          ],
          [{ text: '📩 Follow-Up Ticked Now', callback_data: 'dynamo:prep:followup_ticked' }]
        ]
      };
      await sendTg(helpMsg, { reply_markup: replyMarkup });
      return { ok: true, action: cmd.action, replyText: helpMsg, replyMarkup };
    }

    if (cmd.action === 'OPS_REPORT') {
      if (!opsMonitorRef) {
        const msg = 'Ops monitor not attached.';
        await sendTg(msg);
        return { ok: false, action: cmd.action, replyText: msg };
      }
      const rep = await opsMonitorRef.runDailyOpsReport({ sendTelegram: false, dryRun, triggerSource: 'Telegram /ops' });
      await sendTg(rep.reportText);
      return { ok: true, action: cmd.action, report: rep, replyText: rep.reportText };
    }

    if (cmd.action === 'LIST_PENDING' || cmd.action === 'LIST_TICKED' || cmd.action === 'LIST_LEADS') {
      const filtered = cmd.action === 'LIST_TICKED'
        ? allLeads.filter((l) => l.followUpSelected)
        : cmd.action === 'LIST_PENDING'
          ? allLeads.filter((l) => !l.phoneOrWhatsapp && !l.email && !l.closed && !l.whatsappRefused)
          : allLeads;

      const slice = filtered.slice(0, 8);
      if (slice.length === 0) {
        const emptyMsg = cmd.action === 'LIST_TICKED'
          ? `⚡ *Automation Dynamo:* No leads are ticked for follow-up yet. Use \`/pending\` or tap ☑️ on any lead alert.`
          : `⚡ *Automation Dynamo:* No pending/incomplete leads found right now!`;
        await sendTg(emptyMsg);
        return { ok: true, action: cmd.action, count: 0, replyText: emptyMsg };
      }

      const header = cmd.action === 'LIST_TICKED'
        ? `☑️ *Ticked Follow-Up Leads (${filtered.length}):*`
        : cmd.action === 'LIST_PENDING'
          ? `📋 *Incomplete / Halfway Leads (${filtered.length}):*`
          : `📊 *Recent IG Leads (${filtered.length}):*`;
      const body = [header, '', ...slice.map((l, i) => formatLeadLine(l, i, igFounder))].join('\n');
      const keyboard = slice.slice(0, 5).map((l) => ([
        { text: `${l.followUpSelected ? '✅' : '☑️'} @${l.username.slice(0, 14)}`, callback_data: `dynamo:tick:${l.senderId}` },
        { text: `📩 Follow Up`, callback_data: `dynamo:fu1:${l.senderId}` }
      ]));
      if (cmd.action === 'LIST_TICKED' || slice.some((l) => l.followUpSelected)) {
        keyboard.push([{ text: '🚀 Send Follow-Up to All Ticked', callback_data: 'dynamo:prep:followup_ticked' }]);
      }
      await sendTg(body, { reply_markup: { inline_keyboard: keyboard } });
      return { ok: true, action: cmd.action, count: filtered.length, replyText: body, inlineKeyboard: keyboard };
    }

    if (cmd.action === 'TICK_LEAD' || cmd.action === 'UNTICK_LEAD') {
      const lead = igFounder.getLeadByIdOrUsername(cmd.targetUsername);
      if (!lead) {
        const notFound = `❌ Could not find lead matching "${cmd.targetUsername || ''}". Try \`/leads\` to see exact handles.`;
        await sendTg(notFound);
        return { ok: false, action: cmd.action, replyText: notFound };
      }
      const nextTick = cmd.action === 'TICK_LEAD';
      const updated = igFounder.upsertLead(lead.senderId, { followUpSelected: nextTick });
      igFounder.syncLeadToGoogleSheet(updated, nextTick ? '[Ticked via Dynamo]' : '[Unticked via Dynamo]');
      const msg = nextTick
        ? `✅ Marked *@${escMd(updated.username)}* for follow-up! Use \`/followup\` whenever you're ready to send.`
        : `⭕ Unmarked *@${escMd(updated.username)}* from follow-up list.`;
      await sendTg(msg);
      return { ok: true, action: cmd.action, lead: updated, replyText: msg };
    }

    if (cmd.action === 'DM_ONE') {
      const lead = igFounder.getLeadByIdOrUsername(cmd.targetUsername);
      if (!lead) {
        const notFound = `❌ Could not find lead "@${cmd.targetUsername || ''}". Try \`/leads\` first.`;
        await sendTg(notFound);
        return { ok: false, action: cmd.action, replyText: notFound };
      }
      const res = await igFounder.sendManualDynamoDm(lead.senderId, cmd.messageText, { tag: 'dynamo_manual_dm', dryRun });
      const msg = res.ok
        ? `✅ *Sent on Instagram DM to @${escMd(lead.username)}:*\n"${escMd(cmd.messageText)}"\n_(Live automation remains active if they reply.)_`
        : `⚠️ *Could not send IG DM to @${escMd(lead.username)}:* ${escMd(res.error)}${res.waLaunch ? `\n👉 [Send on WhatsApp instead](${res.waLaunch.waUrl})` : ''}`;
      await sendTg(msg);
      return { ...res, action: cmd.action, replyText: msg };
    }

    if (cmd.action === 'FOLLOWUP_TICKED' || cmd.action === 'FOLLOWUP_INCOMPLETE' || cmd.action === 'BROADCAST_ALL') {
      let targets = [];
      let label = '';
      if (cmd.action === 'FOLLOWUP_TICKED') {
        targets = allLeads.filter((l) => l.followUpSelected);
        label = '☑️ Ticked Follow-Up Leads';
        if (targets.length === 0) {
          // Helpful fallback: show incomplete leads count or offer them
          const fallbackMsg = `ℹ️ No leads are currently ticked (☑️). Tap *Pending Leads* below to tick who you want to follow up, or reply _"Send follow up to everyone who stopped halfway"_.`;
          await sendTg(fallbackMsg, {
            reply_markup: { inline_keyboard: [[{ text: '📋 View & Tick Pending Leads', callback_data: 'dynamo:list:pending' }]] }
          });
          return { ok: true, action: cmd.action, targetCount: 0, replyText: fallbackMsg };
        }
      } else if (cmd.action === 'FOLLOWUP_INCOMPLETE') {
        targets = allLeads.filter((l) => l.followUpSelected || (!l.phoneOrWhatsapp && !l.email && !l.closed && !l.whatsappRefused));
        label = '📋 Incomplete / Pending Leads';
      } else {
        targets = allLeads.filter((l) => l.channel === 'ig_dm' || l.channel === 'ig_comment');
        label = '📣 All Past IG Leads';
      }

      if (cmd.immediate) {
        const res = await executeBatchJob({
          targets: targets.map((l) => l.senderId),
          messageText: cmd.messageText || null,
          tag: cmd.action === 'BROADCAST_ALL' ? 'dynamo_broadcast' : 'dynamo_followup',
          markFollowUp: cmd.action !== 'BROADCAST_ALL'
        }, { dryRun });
        await sendTg(res.summaryText);
        return { ...res, action: cmd.action, replyText: res.summaryText };
      }

      const within24Count = targets.filter((l) => igFounder.isWithinMeta24h(l)).length;
      const expiredCount = targets.length - within24Count;
      const jobId = createPendingJob({
        targets: targets.map((l) => l.senderId),
        messageText: cmd.messageText || null,
        tag: cmd.action === 'BROADCAST_ALL' ? 'dynamo_broadcast' : 'dynamo_followup',
        markFollowUp: cmd.action !== 'BROADCAST_ALL'
      });

      const previewMsg = [
        `⚡ *Automation Dynamo — Ready to Send*`,
        `*Target Group:* ${label} (${targets.length} leads)`,
        `• 🟢 *Within 24h Meta DM window:* ${within24Count}`,
        expiredCount ? `• 🟡 *Expired >24h:* ${expiredCount} (WhatsApp links will be listed for them)` : null,
        ``,
        `*Message Preview:*`,
        cmd.messageText ? `"${cmd.messageText}"` : `_Personalized follow-up in each lead's saved language_`,
        ``,
        `Tap *Confirm & Send Now* below to execute (automated IG bot stays uninterrupted):`
      ].filter(Boolean).join('\n');

      const replyMarkup = {
        inline_keyboard: [[
          { text: `🚀 Confirm & Send (${within24Count})`, callback_data: `dynamo:confirm:${jobId}` },
          { text: '❌ Cancel', callback_data: `dynamo:cancel:${jobId}` }
        ]]
      };
      await sendTg(previewMsg, { reply_markup: replyMarkup });
      return { ok: true, action: cmd.action, awaitingConfirmation: true, jobId, targetCount: targets.length, within24Count, expiredCount, replyText: previewMsg, replyMarkup };
    }

    return { ok: false, replyText: 'Unsupported command' };
  }

  async function handleCallbackQuery(cq, { dryRun = false } = {}) {
    const cfg = igFounder.getConfig();
    const chatId = cq.message?.chat?.id;
    const fromId = cq.from?.id;
    const messageId = cq.message?.message_id;
    if (!isFounderAuthorized({ chatId, fromId, cfg })) {
      return { ok: false, unauthorized: true };
    }

    const answer = async (text) => {
      if (!dryRun && tgCall) {
        await tgCall('answerCallbackQuery', { callback_query_id: cq.id, text, show_alert: false });
      }
    };

    const data = String(cq.data || '');
    const parts = data.split(':');
    const kind = parts[1];
    const arg = parts.slice(2).join(':');

    if (kind === 'list') {
      await answer('Loading leads...');
      return handleCommandText(arg === 'ticked' ? '/ticked' : '/pending', { chatId, dryRun });
    }

    if (kind === 'prep' && arg === 'followup_ticked') {
      await answer('Preparing follow-up preview...');
      return handleCommandText('/followup', { chatId, dryRun });
    }

    if (kind === 'tick') {
      const lead = await findOrRecoverLead(arg, cq);
      if (!lead) {
        await answer('Lead not found');
        return { ok: false, error: 'Lead not found' };
      }
      const nextTick = !lead.followUpSelected;
      const updated = igFounder.upsertLead(lead.senderId, { followUpSelected: nextTick });
      igFounder.syncLeadToGoogleSheet(updated, nextTick ? '[Ticked in Telegram]' : '[Unticked in Telegram]');
      await answer(nextTick ? `✅ Ticked @${updated.username}` : `⭕ Unticked @${updated.username}`);

      // Refresh inline button label in place
      if (!dryRun && tgCall && chatId && messageId && Array.isArray(cq.message?.reply_markup?.inline_keyboard)) {
        const updatedKb = cq.message.reply_markup.inline_keyboard.map((row) =>
          row.map((btn) => {
            if (btn.callback_data === `dynamo:tick:${lead.senderId}`) {
              const isShort = btn.text.includes('@');
              return {
                ...btn,
                text: isShort
                  ? `${nextTick ? '✅' : '☑️'} @${updated.username.slice(0, 14)}`
                  : (nextTick ? '✅ Ticked for Follow-Up' : '☑️ Mark Follow-Up')
              };
            }
            return btn;
          })
        );
        await tgCall('editMessageReplyMarkup', {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: { inline_keyboard: updatedKb }
        });
      }
      return { ok: true, action: 'tick', followUpSelected: nextTick, lead: updated };
    }

    if (kind === 'fu1') {
      const lead = await findOrRecoverLead(arg, cq);
      if (!lead) {
        await answer('Lead not found');
        return { ok: false, error: 'Lead not found' };
      }
      const msgText = igFounder.buildPersonalizedFollowUpText(lead);
      const res = await igFounder.sendManualDynamoDm(lead.senderId, msgText, { tag: 'dynamo_manual_followup', markFollowUp: true, dryRun });
      await answer(res.ok ? `📩 Sent follow-up to @${lead.username}` : `⏳ ${res.error}`);
      if (!dryRun && tgCall && chatId) {
        const receipt = res.ok
          ? `📩 *Follow-up sent to @${escMd(lead.username)}* on Instagram DM!`
          : `⏳ *@${escMd(lead.username)}:* ${escMd(res.error)}${res.waLaunch ? `\n👉 [Open WhatsApp Follow-Up](${res.waLaunch.waUrl})` : ''}`;
        await tgCall('sendMessage', { chat_id: chatId, text: receipt, parse_mode: 'Markdown', disable_web_page_preview: true });
      }
      return { ...res, action: 'fu1' };
    }

    if (kind === 'confirm') {
      const job = pendingJobs.get(arg);
      if (!job) {
        await answer('Job expired or already executed.');
        return { ok: false, error: 'Job expired' };
      }
      pendingJobs.delete(arg);
      await answer('Sending messages...');
      const res = await executeBatchJob(job, { dryRun });
      if (!dryRun && tgCall && chatId) {
        await tgCall('sendMessage', { chat_id: chatId, text: res.summaryText, parse_mode: 'Markdown', disable_web_page_preview: true });
      }
      return res;
    }

    if (kind === 'cancel') {
      pendingJobs.delete(arg);
      await answer('Canceled');
      if (!dryRun && tgCall && chatId) {
        await tgCall('sendMessage', { chat_id: chatId, text: '❌ Broadcast / follow-up canceled.' });
      }
      return { ok: true, canceled: true };
    }

    await answer('Unknown action');
    return { ok: false };
  }

  async function handleRequest(req, res, url, readRawBody) {
    if (req.method === 'POST' && url.pathname === '/webhooks/telegram') {
      const expectedSecret = getWebhookSecret();
      if (expectedSecret) {
        const suppliedSecret = req.headers['x-telegram-bot-api-secret-token'];
        if (!safeEqual(suppliedSecret, expectedSecret)) {
          console.warn('[Dynamo Webhook] Rejected invalid/missing secret_token header');
          res.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: false, error: 'Unauthorized webhook' }));
          return true;
        }
      }
      const raw = await readRawBody(req);
      const update = raw ? JSON.parse(raw) : {};
      console.log('[Dynamo Webhook] Received:', update.callback_query ? 'callback_query' : (update.message?.text ? 'message' : 'other'));
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true }));
      setImmediate(async () => {
        try {
          if (update.callback_query) {
            await handleCallbackQuery(update.callback_query);
          } else if (update.message?.text) {
            await handleCommandText(update.message.text, {
              chatId: update.message.chat?.id,
              fromId: update.message.from?.id
            });
          }
        } catch (err) {
          console.error('Telegram Dynamo webhook error:', err.message);
        }
      });
      return true;
    }

    const isDynamoAdminEndpoint =
      req.method === 'POST' &&
      ['/api/dynamo/command', '/api/dynamo/confirm', '/api/dynamo/tick', '/api/dynamo/register-webhook', '/api/dynamo/ops-report'].includes(url.pathname);
    if (isDynamoAdminEndpoint) {
      const expectedAdmin = getAdminToken();
      if (expectedAdmin) {
        const authHeader = String(req.headers.authorization || '');
        const bearer = authHeader.toLowerCase().startsWith('bearer ') ? authHeader.slice(7).trim() : '';
        const supplied = String(req.headers['x-dynamo-token'] || bearer || '').trim();
        if (!safeEqual(supplied, expectedAdmin)) {
          res.writeHead(401, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: false, error: 'Unauthorized' }));
          return true;
        }
      }
    }

    if (req.method === 'POST' && url.pathname === '/api/dynamo/command') {
      const raw = await readRawBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const out = await handleCommandText(body.text || body.command || '', {
        chatId: body.chatId,
        dryRun: body.dryRun !== false
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
      return true;
    }

    if (req.method === 'POST' && url.pathname === '/api/dynamo/confirm') {
      const raw = await readRawBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const out = await handleCallbackQuery({ id: 'api_confirm', data: `dynamo:confirm:${body.jobId || ''}`, message: { chat: { id: body.chatId } } }, {
        dryRun: body.dryRun !== false
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
      return true;
    }

    if (req.method === 'POST' && url.pathname === '/api/dynamo/tick') {
      const raw = await readRawBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const out = await handleCallbackQuery({
        id: 'api_tick',
        data: `dynamo:tick:${body.senderId || body.username || ''}`,
        message: { chat: { id: body.chatId }, text: body.messageText || '' }
      }, {
        dryRun: body.dryRun !== false
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
      return true;
    }

    if (req.method === 'POST' && url.pathname === '/api/dynamo/register-webhook') {
      const raw = await readRawBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const host = req.headers['x-forwarded-host'] || req.headers.host || '';
      const proto = req.headers['x-forwarded-proto'] || (host.includes('localhost') ? 'http' : 'https');
      const webhookUrl = body.webhookUrl || `${proto}://${host}/webhooks/telegram`;
      const whSecret = getWebhookSecret();
      const tgRes = tgCall ? await tgCall('setWebhook', {
        url: webhookUrl,
        allowed_updates: ['message', 'callback_query'],
        ...(whSecret ? { secret_token: whSecret } : {})
      }) : { dryRun: true, webhookUrl };
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: Boolean(tgRes?.ok || tgRes?.dryRun), webhookUrl, telegram: tgRes, lastDynamoStatus }));
      return true;
    }

    if (req.method === 'POST' && url.pathname === '/api/dynamo/ops-report') {
      const raw = await readRawBody(req);
      const body = raw ? JSON.parse(raw) : {};
      const out = opsMonitorRef
        ? await opsMonitorRef.runDailyOpsReport({
            sendTelegram: Boolean(body.sendTelegram),
            dryRun: body.dryRun !== false,
            triggerSource: body.triggerSource || 'Admin API'
          })
        : { ok: false, error: 'Ops monitor not attached' };
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(out));
      return true;
    }

    return false;
  }

  return {
    handleRequest,
    handleCommandText,
    handleCallbackQuery,
    getWebhookSecret,
    getAdminToken,
    setOpsMonitor: (m) => { opsMonitorRef = m; }
  };
}
