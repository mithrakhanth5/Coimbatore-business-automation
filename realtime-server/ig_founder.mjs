import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Mithran Automations — Instagram Agentic AI Founder & Comment-to-Document System.
 * Supports BOTH:
 *   Option A: Direct Meta Instagram Webhooks (/webhooks/instagram) — $0/month
 *   Option B: Universal Bridge API (/api/founder-agent, /api/ig-comment) for ManyChat / Make / n8n / Simulator
 */

export const DOC_CATALOG = {
  tea: {
    topic: 'tea',
    slug: 'tea',
    title: 'Tea Plantation & Wholesale Automation Guide',
    tagline: 'From Plantation to Customer — Unified Orders, Verified AI Concierge & Auto Invoicing',
    summary:
      'Unifies website, WhatsApp, and wholesale tea orders onto one live screen, auto-drafts GST invoices with human approval, answers buyer questions from verified estate data, and alerts management if any workflow stalls.',
    highlights: [
      'Single intake hub for Website + WhatsApp + Wholesale POs (zero duplicate entries)',
      'Verified AI concierge answering estate grade & gifting queries without fake health claims',
      '6-stage wholesale dispatch pipeline with mandatory human rate & credit approval',
      'Live sales, estate stock, receivables & instant workflow failure alerts'
    ],
    commentReply: 'Sent our Tea Plantation Automation Guide to your DM! Check your message requests 🍃',
    dmOpener:
      'Vanakkam! Thanks for reaching out about our Tea Plantation & Wholesale Automation system 🍃\n\nHere is your overview guide with the exact workflow breakdown:\n{{DOC_URL}}\n\nQuick question so I can tailor this to your estate or brand — do you mainly sell retail/D2C, bulk wholesale, or both?'
  },
  jewellery: {
    topic: 'jewellery',
    slug: 'jewellery',
    title: 'Jewellery Showroom & Bridal Order Automation Guide',
    tagline: 'Behind Every Sparkle — Precision Tracking from Sketch to Velvet Box',
    summary:
      'Connects bridal sketch approvals, artisan workbench milestones, advance payments, gold stock, repairs, and multi-branch visibility so promised delivery dates are never missed.',
    highlights: [
      'One unified record linking Salesperson, Designer Approval, Artisan & Bride',
      'Automatic overdue milestone reminders before Muhurtham dates slip',
      'Owner command dashboard across custom bridal orders, gold stock, dues, repairs & branches',
      'Human QC sign-off followed by verified customer ready-for-pickup notification'
    ],
    commentReply: 'Sent the "Behind Every Sparkle" Jewellery Automation Guide to your DM! ✨',
    dmOpener:
      'Vanakkam! Thank you for checking out our Jewellery Showroom Automation workflow ✨\n\nHere is your full guide covering bridal order tracking, artisan milestones & owner visibility:\n{{DOC_URL}}\n\nTell me a bit about your showroom — is your biggest bottleneck custom bridal tracking, artisan follow-ups, or multi-branch stock visibility?'
  },
  mandi: {
    topic: 'mandi',
    slug: 'mandi',
    title: 'Coconut Mandi & Wholesale Automation Kit',
    tagline: '6:00 AM Rate Broadcast, Farm Slips, Sack Credit Alerts & FIFO Dispatch',
    summary:
      'Stops 5:30 AM phone chaos and hidden sack/credit leaks with single-click 200-buyer WhatsApp broadcasts, farm pickup receipts, overdue sack & balance gates, and older batch priority alerts.',
    highlights: [
      'Update rates once at 6:00 AM → broadcast automatically to 200+ buyers on WhatsApp',
      'Farm-gate mobile count entry generating instant farmer settlement slips',
      'Automatic sack balance + overdue credit warning before shipping new loads',
      'FIFO alert prioritizing older tender coconut / copra stock before it spoils'
    ],
    commentReply: 'Sent the Coconut Mandi Automation Kit to your DM! Check your messages 🥥',
    dmOpener:
      'Vanakkam! Here is our Coconut Mandi & Wholesale Automation Kit 🥥\n\nFull workflow & 48-hour gap audit overview:\n{{DOC_URL}}\n\nHow many loads or buyers do you handle weekly? Share your mandi city and I can map out a quick gap check for you.'
  },
  general: {
    topic: 'general',
    slug: 'overview',
    title: 'Mithran Automations — Custom Business Workflow Playbook',
    tagline: 'WhatsApp, Instagram & Internal Operations Automation for Growing Businesses',
    summary:
      'We connect scattered WhatsApp orders, spreadsheets, billing drafts, inventory, and customer support into one reliable system — keeping humans in charge of pricing, credit, and final approvals.',
    highlights: [
      'Multi-language AI + deterministic workflows (English, Tamil, Malayalam, Hindi)',
      'Order capture, inventory checks, GST invoice drafts & automated buyer updates',
      'Zero blind auto-mutations — human sign-off on approvals, rates, and credit exceptions',
      '48-hour operational gap audit on your real sample order flow'
    ],
    commentReply: 'Sent our Mithran Automations Playbook directly to your DM! Check your inbox ⚡',
    dmOpener:
      'Hello from Mithran Automations! ⚡\n\nHere is our overview of how we simplify repetitive business workflows:\n{{DOC_URL}}\n\nWhat type of business do you run (Tea, Jewellery, Wholesale/Mandi, or another industry), and which manual task wastes the most time right now?'
  }
};

function readLeadsDb(leadsPath) {
  try {
    if (!fs.existsSync(leadsPath)) return { leads: [] };
    return JSON.parse(fs.readFileSync(leadsPath, 'utf8'));
  } catch {
    return { leads: [] };
  }
}

function writeLeadsDb(leadsPath, db) {
  fs.writeFileSync(leadsPath, JSON.stringify(db, null, 2) + '\n');
}

export function detectDocTopic(text = '', postHint = '') {
  const hay = `${text} ${postHint}`.toLowerCase();
  if (/(tea|chai|estate|plantation|தேயிலை|തേയില|चाय)/.test(hay)) return 'tea';
  if (/(jewel|gold|sparkle|bridal|necklace|நகை|ആഭരണം|गहन|ज्वेल)/.test(hay)) return 'jewellery';
  if (/(coco|mandi|copra|kopra|tender|தேங்காய்|இளநீர்|തേങ്ങ|മണ്ടി|मंडी)/.test(hay)) return 'mandi';
  return 'general';
}

export function getPublicBaseUrl(req) {
  const configured = (process.env.PUBLIC_BASE_URL || '').trim().replace(/\/$/, '');
  if (configured) return configured;
  const host = req?.headers?.host || `localhost:${process.env.PORT || 3000}`;
  const proto = req?.headers?.['x-forwarded-proto'] || (host.includes('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

export function buildDocUrl(baseUrl, topic) {
  const doc = DOC_CATALOG[topic] || DOC_CATALOG.general;
  return `${baseUrl}/docs/${doc.slug}`;
}

function verifyMetaSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret) return true; // Only enforced when IG_APP_SECRET is configured
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signatureHeader));
  } catch {
    return false;
  }
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function createIgFounderModule({ rootDir, tgCall }) {
  const leadsPath = path.join(rootDir, 'data', 'ig_leads.json');
  const igPublicHtml = path.join(rootDir, 'realtime-server', 'public', 'ig-founder.html');
  const sseClients = new Set();
  const recentWebhookEvents = [];
  function pushTrace(evt) {
    recentWebhookEvents.unshift({ at: new Date().toISOString(), ...evt });
    if (recentWebhookEvents.length > 20) recentWebhookEvents.length = 20;
  }

  function getConfig() {
    return {
      igVerifyToken: (process.env.IG_VERIFY_TOKEN || '').trim(),
      igAppSecret: (process.env.IG_APP_SECRET || '').trim(),
      igAccessToken: (process.env.IG_ACCESS_TOKEN || '').trim(),
      igAccountId: (process.env.IG_ACCOUNT_ID || '').trim(),
      geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
      founderWhatsapp: (process.env.FOUNDER_WHATSAPP || '').trim(),
      founderTelegramChatId: (process.env.TELEGRAM_CHAT_ID || '').trim()
    };
  }

  function broadcastLeads() {
    const db = readLeadsDb(leadsPath);
    const payload = JSON.stringify({ leads: db.leads });
    for (const res of sseClients) {
      try {
        res.write(`data: ${payload}\n\n`);
      } catch {
        sseClients.delete(res);
      }
    }
  }

  function upsertLead(senderId, patch = {}) {
    const db = readLeadsDb(leadsPath);
    let lead = db.leads.find((l) => l.senderId === String(senderId));
    const now = new Date().toISOString();
    if (!lead) {
      lead = {
        senderId: String(senderId),
        username: patch.username || `ig_user_${String(senderId).slice(-6)}`,
        name: null,
        businessName: null,
        city: null,
        topic: patch.topic || 'general',
        language: 'auto',
        painPoint: null,
        monthlyScale: null,
        phoneOrWhatsapp: null,
        docSent: false,
        stage: 'discovering',
        notifiedFounder: false,
        createdAt: now,
        updatedAt: now,
        history: []
      };
      db.leads.unshift(lead);
    }
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined && v !== null && v !== '') lead[k] = v;
    }
    lead.updatedAt = now;
    writeLeadsDb(leadsPath, db);
    broadcastLeads();
    return lead;
  }

  async function notifyFounderOnTelegram(lead, latestMessage) {
    const cfg = getConfig();
    if (!cfg.founderTelegramChatId) return false;
    const summary = [
      `🔥 *New Instagram Lead — Mithran Automations*`,
      `• *Client:* ${lead.name || lead.username} (@${lead.username})`,
      `• *Business:* ${lead.businessName || 'Pending'} (${lead.city || 'City TBD'})`,
      `• *Vertical:* ${(DOC_CATALOG[lead.topic] || DOC_CATALOG.general).title}`,
      `• *Pain Point:* ${lead.painPoint || 'Exploring workflow'}`,
      `• *WhatsApp / Phone:* ${lead.phoneOrWhatsapp || 'Not shared yet'}`,
      `• *Stage:* ${lead.stage}`,
      `• *Latest DM:* "${String(latestMessage).slice(0, 180)}"`
    ].join('\n');
    await tgCall('sendMessage', {
      chat_id: cfg.founderTelegramChatId,
      text: summary,
      parse_mode: 'Markdown'
    });
    return true;
  }

  async function callIgGraph(endpointPath, bodyObj) {
    const cfg = getConfig();
    if (!cfg.igAccessToken) {
      return { dryRun: true, endpointPath, bodyObj };
    }
    const baseHost = (process.env.IG_GRAPH_BASE || '').trim()
      || (cfg.igAccessToken.startsWith('IG') ? 'https://graph.instagram.com' : 'https://graph.facebook.com');
    const sep = endpointPath.includes('?') ? '&' : '?';
    const url = `${baseHost}/v21.0/${endpointPath}${sep}access_token=${encodeURIComponent(cfg.igAccessToken)}`;
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyObj),
        signal: AbortSignal.timeout(8000)
      });
      const data = await res.json();
      if (data?.error) {
        console.error('Meta Graph API error:', res.status, JSON.stringify(data.error));
      }
      return { status: res.status, ...data };
    } catch (err) {
      console.error('Meta Graph API fetch error:', err.message);
      return { error: { message: err.message } };
    }
  }

  async function generateFounderReply(lead, userText, docUrl) {
    const cfg = getConfig();
    const doc = DOC_CATALOG[lead.topic] || DOC_CATALOG.general;
    const historyText = (lead.history || [])
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Client' : 'Mithran (Founder)'}: ${m.text}`)
      .join('\n');

    const prompt = [
      `You are Mithran, Founder of Mithran Automations (Coimbatore, India), having an end-to-end Instagram DM conversation with a prospective business owner.`,
      `Rules:`,
      `1. Reply naturally in the EXACT same language/script the client uses (English, Tamil தமிழ், Tanglish, Malayalam മലയാളം, Manglish, or Hindi हिन्दी).`,
      `2. Keep replies crisp, human, warm, and mobile-friendly (2–4 short sentences max, like a real founder texting on Instagram DM).`,
      `3. NEVER invent fixed software pricing or fake client metrics. Offer a free 48-hour operational gap audit or consultation call.`,
      `4. Keep normal DM chat natural without dropping web links unless the client specifically asks for a guide or mentions Tea, Jewellery, or Coconut Mandi (never auto-send the generic /docs/overview link in DM greetings). When relevant for Tea/Jewellery/Mandi, you may reference: "${doc.title}" -> ${docUrl}.`,
      cfg.founderWhatsapp ? `5. Direct WhatsApp handoff option if client is ready to talk: ${cfg.founderWhatsapp}.` : `5. Ask for their WhatsApp number and business name + city when they want a custom walkthrough or gap audit.`,
      `6. Guide end-to-end conversation cleanly: understand their pain point -> share relevant doc/audit fit -> qualify business scale -> capture name, business name, city, and WhatsApp/phone -> confirm founder follow-up.`,
      ``,
      `Known lead profile:`,
      `- Username: @${lead.username}`,
      `- Name: ${lead.name || 'unknown'}`,
      `- Business: ${lead.businessName || 'unknown'}`,
      `- City: ${lead.city || 'unknown'}`,
      `- Topic: ${lead.topic}`,
      `- Pain point: ${lead.painPoint || 'unknown'}`,
      `- Phone/WhatsApp: ${lead.phoneOrWhatsapp || 'unknown'}`,
      `- Doc already sent: ${lead.docSent}`,
      ``,
      `Recent conversation:`,
      historyText || '(Start of conversation)',
      `Latest Client DM: """${userText}"""`,
      ``,
      `Respond ONLY with valid JSON:`,
      `{`,
      `  "reply": "string (the DM message to send back)",`,
      `  "language": "en|ta|ml|hi|mixed",`,
      `  "topic": "tea|jewellery|mandi|general",`,
      `  "includeDoc": true|false,`,
      `  "extracted": {`,
      `    "name": "string or null",`,
      `    "businessName": "string or null",`,
      `    "city": "string or null",`,
      `    "painPoint": "string or null",`,
      `    "monthlyScale": "string or null",`,
      `    "phoneOrWhatsapp": "string or null"`,
      `  },`,
      `  "readyToNotifyFounder": true|false,`,
      `  "quickReplies": ["up to 3 short optional button suggestions"]`,
      `}`
    ].join('\n');

    if (cfg.geminiApiKey) {
      try {
        const res = await fetch(
          'https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-goog-api-key': cfg.geminiApiKey },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                responseMimeType: 'application/json',
                thinkingConfig: { thinkingBudget: 0 }
              }
            }),
            signal: AbortSignal.timeout(8000)
          }
        );
        const data = await res.json();
        if (!res.ok || data?.error) {
          console.error('Gemini API HTTP error:', res.status, JSON.stringify(data?.error || data));
        }
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.reply) return parsed;
        }
      } catch (err) {
        console.error('Gemini Founder fallback triggered:', err.message);
      }
    }

    // Deterministic zero-API fallback (works even if GEMINI_API_KEY hits rate limit)
    const phoneMatch = userText.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    const hasPhone = Boolean(phoneMatch || lead.phoneOrWhatsapp);
    const wantsSpecificDoc = lead.topic !== 'general' && !lead.docSent && /(guide|doc|pdf|link|brochure|details|tea|chai|estate|jewel|gold|sparkle|coco|mandi|copra)/i.test(userText);
    let reply = '';
    if (wantsSpecificDoc) {
      reply = doc.dmOpener.replace('{{DOC_URL}}', docUrl);
    } else if ((lead.history || []).length === 0) {
      reply = `Vanakkam! Welcome to Mithran Automations ⚡\n\nWhat type of business do you run (Tea estate, Jewellery showroom, Wholesale/Mandi, or another industry), and which daily manual task takes the most time right now?`;
    } else if (!hasPhone) {
      reply = `Got it — we automate ${doc.title.toLowerCase()} workflows with human approvals built in. If you'd like a free 48-hour gap audit or demo, share your Business Name, City, and WhatsApp number right here!`;
    } else {
      reply = `Thank you! I've noted your details and alerted Mithran directly. You'll receive a personalized workflow plan on WhatsApp shortly.`;
    }
    return {
      reply,
      language: 'en',
      topic: lead.topic,
      includeDoc: wantsSpecificDoc,
      extracted: {
        name: null,
        businessName: null,
        city: null,
        painPoint: lead.painPoint || (lead.docSent ? userText.slice(0, 120) : null),
        monthlyScale: null,
        phoneOrWhatsapp: phoneMatch ? phoneMatch[0] : null
      },
      readyToNotifyFounder: Boolean(phoneMatch),
      quickReplies: hasPhone ? ['Send Sample Case'] : ['Book Free Audit', 'Share WhatsApp']
    };
  }

  async function processFounderDM({ senderId, username, text, baseUrl, topicHint = '', channel = 'ig_dm' }) {
    const existing = readLeadsDb(leadsPath).leads.find((l) => l.senderId === String(senderId));
    const inferredTopic = existing?.topic && existing.topic !== 'general'
      ? existing.topic
      : detectDocTopic(text, topicHint);

    let lead = upsertLead(senderId, {
      username: username || existing?.username,
      topic: inferredTopic
    });

    const docUrl = buildDocUrl(baseUrl, lead.topic);
    const ai = await generateFounderReply(lead, text, docUrl);

    const ext = ai.extracted || {};
    const phoneMatch = text.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    const updatedPhone = ext.phoneOrWhatsapp || (phoneMatch ? phoneMatch[0] : lead.phoneOrWhatsapp);
    const nextTopic = ai.topic && DOC_CATALOG[ai.topic] ? ai.topic : lead.topic;
    const finalDocUrl = buildDocUrl(baseUrl, nextTopic);

    let finalReply = typeof ai.reply === 'string' ? ai.reply : String(ai.reply || doc.dmOpener);
    if (ai.includeDoc && nextTopic !== 'general' && !finalReply.includes('/docs/')) {
      finalReply = `${finalReply}\n\n📄 Guide: ${finalDocUrl}`;
    }

    const nextStage = updatedPhone
      ? 'qualified'
      : ext.businessName || ext.painPoint || lead.businessName || lead.painPoint
        ? 'engaged'
        : lead.stage;

    const history = [...(lead.history || []), { role: 'user', text, at: new Date().toISOString() }, { role: 'assistant', text: finalReply, at: new Date().toISOString() }].slice(-20);

    lead = upsertLead(senderId, {
      topic: nextTopic,
      language: ai.language || lead.language,
      name: ext.name || lead.name,
      businessName: ext.businessName || lead.businessName,
      city: ext.city || lead.city,
      painPoint: ext.painPoint || lead.painPoint,
      monthlyScale: ext.monthlyScale || lead.monthlyScale,
      phoneOrWhatsapp: updatedPhone,
      docSent: lead.docSent || Boolean(ai.includeDoc) || finalReply.includes('/docs/'),
      stage: nextStage,
      channel,
      history
    });

    if ((ai.readyToNotifyFounder || updatedPhone) && !lead.notifiedFounder) {
      const sent = await notifyFounderOnTelegram(lead, text);
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
    }

    return {
      ok: true,
      reply: finalReply,
      topic: lead.topic,
      doc_url: finalDocUrl,
      stage: lead.stage,
      lead_captured: Boolean(lead.phoneOrWhatsapp || lead.businessName),
      quick_replies: Array.isArray(ai.quickReplies) ? ai.quickReplies.slice(0, 3) : [],
      lead
    };
  }

  async function processCommentTrigger({ senderId, username, commentId, commentText, postTopic = '', baseUrl }) {
    const topic = postTopic && DOC_CATALOG[postTopic] ? postTopic : detectDocTopic(commentText, postTopic);
    const doc = DOC_CATALOG[topic] || DOC_CATALOG.general;
    const docUrl = buildDocUrl(baseUrl, topic);
    const dmText = doc.dmOpener.replace('{{DOC_URL}}', docUrl);

    const lead = upsertLead(senderId || `comment_${commentId || Date.now()}`, {
      username: username || 'ig_commenter',
      topic,
      docSent: true,
      stage: 'comment_dm_sent',
      channel: 'ig_comment',
      history: [
        { role: 'user', text: `[Reel Comment]: ${commentText}`, at: new Date().toISOString() },
        { role: 'assistant', text: dmText, at: new Date().toISOString() }
      ]
    });

    let publicReplyResult = null;
    let privateDmResult = null;
    const cfg = getConfig();
    if (commentId) {
      publicReplyResult = await callIgGraph(`${commentId}/replies`, { message: doc.commentReply });
      const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';
      privateDmResult = await callIgGraph(accountPath, {
        recipient: { comment_id: commentId },
        message: { text: dmText }
      });
    }

    return {
      ok: true,
      topic,
      doc_url: docUrl,
      public_comment_reply: doc.commentReply,
      dm_sent_text: dmText,
      meta_public_reply: publicReplyResult,
      meta_private_dm: privateDmResult,
      lead
    };
  }

  function renderDocHtml(doc, cfg, baseUrl) {
    const igHandle = (process.env.IG_USERNAME || 'mithran.automation').trim().replace(/^@/, '');
    const ctaHref = cfg.founderWhatsapp
      ? `https://wa.me/${cfg.founderWhatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi Mithran, I checked the ${doc.title} from Instagram and want a free walkthrough.`)}`
      : `https://ig.me/m/${encodeURIComponent(igHandle)}`;
    const ctaLabel = cfg.founderWhatsapp
      ? 'Request Free 48-Hour Workflow Audit →'
      : 'Reply on Instagram DM for Your Free 48-Hour Audit →';
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(doc.title)} — Mithran Automations</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: radial-gradient(circle at top, #0a2e23 0%, #040907 75%); color: #f8fafc; font-family: system-ui, -apple-system, Segoe UI, sans-serif; min-height: 100vh; padding: 28px 18px 56px; }
    .wrap { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 22px; }
    .badge { display: inline-block; width: fit-content; padding: 8px 16px; border-radius: 999px; background: rgba(245, 158, 11, 0.16); border: 1px solid #fbbf24; color: #fde68a; font-size: 13px; font-weight: 700; }
    h1 { font-size: 32px; line-height: 1.25; color: #ffffff; }
    .tag { font-size: 17px; color: #6ee7b7; font-weight: 600; }
    .card { background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(16, 185, 129, 0.45); border-radius: 20px; padding: 24px; display: flex; flex-direction: column; gap: 14px; }
    .sum { font-size: 16px; line-height: 1.6; color: #cbd5e1; }
    ul { list-style: none; display: flex; flex-direction: column; gap: 12px; }
    li { padding: 14px 16px; border-radius: 14px; background: rgba(6, 78, 59, 0.32); border-left: 4px solid #10b981; font-size: 15px; line-height: 1.45; color: #ecfdf5; }
    .cta { display: inline-block; text-align: center; padding: 16px 26px; border-radius: 999px; background: linear-gradient(90deg, #10b981, #fbbf24); color: #022c22; font-weight: 800; font-size: 16px; text-decoration: none; }
    .foot { font-size: 12px; color: #64748b; text-align: center; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <span class="badge">Mithran Automations • Coimbatore</span>
    <h1>${escapeHtml(doc.title)}</h1>
    <div class="tag">${escapeHtml(doc.tagline)}</div>
    <div class="card">
      <div class="sum">${escapeHtml(doc.summary)}</div>
      <ul>${doc.highlights.map((h) => `<li>✓ ${escapeHtml(h)}</li>`).join('')}</ul>
    </div>
    <a class="cta" href="${escapeHtml(ctaHref)}">${escapeHtml(ctaLabel)}</a>
    <div class="foot">Conceptual workflow overview • Human approvals stay mandatory for pricing, credit &amp; quality sign-off</div>
  </div>
</body>
</html>`;
  }

  /**
   * Returns true if the HTTP request was handled by this Instagram Founder module.
   */
  async function handleRequest(req, res, url, readRawBody) {
    const baseUrl = getPublicBaseUrl(req);
    const cfg = getConfig();

    // 1. Live UI Console + Simulator
    if (req.method === 'GET' && url.pathname === '/ig-founder') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(igPublicHtml).pipe(res);
      return true;
    }

    // 2. Hosted Document Pages (sent automatically in Comment-to-DM & DM replies)
    if (req.method === 'GET' && url.pathname.startsWith('/docs/')) {
      const slug = url.pathname.replace('/docs/', '').replace(/\/$/, '').toLowerCase();
      const doc = Object.values(DOC_CATALOG).find((d) => d.slug === slug || d.topic === slug) || DOC_CATALOG.general;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(renderDocHtml(doc, cfg, baseUrl));
      return true;
    }

    // 3. Meta App Review Compliance Pages (/privacy & /data-deletion)
    if (req.method === 'GET' && url.pathname === '/privacy') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(
        `<!doctype html><html><body style="font-family:sans-serif;max-width:720px;margin:40px auto;padding:20px;line-height:1.6;"><h1>Privacy Policy — Mithran Automations</h1><p>Mithran Automations collects Instagram sender IDs, messages, and contact details voluntarily shared via direct message or post comments solely to provide requested workflow documentation and consultation scheduling.</p><p>Data is never sold or shared with third-party advertisers. To request immediate deletion, email or message our Instagram account with "DELETE MY DATA" or call our data-deletion endpoint.</p></body></html>`
      );
      return true;
    }

    if (req.method === 'GET' && url.pathname === '/data-deletion') {
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(
        JSON.stringify({ url: `${baseUrl}/privacy`, status: 'Send "DELETE MY DATA" via Instagram DM to purge your lead record.' })
      );
      return true;
    }

    // 4. Meta Webhook Handshake (Option A)
    if (req.method === 'GET' && url.pathname === '/webhooks/instagram') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge');
      if (mode === 'subscribe' && (!cfg.igVerifyToken || token === cfg.igVerifyToken)) {
        res.writeHead(200, { 'Content-Type': 'text/plain' }).end(challenge || 'OK');
      } else {
        res.writeHead(403).end('Verification failed');
      }
      return true;
    }

    // 5. Meta Webhook Ingestion (Option A: Live DMs + Reel Comment-to-DM)
    if (req.method === 'POST' && url.pathname === '/webhooks/instagram') {
      const rawBody = await readRawBody(req);
      const sig = req.headers['x-hub-signature-256'];
      if (!verifyMetaSignature(rawBody, sig, cfg.igAppSecret)) {
        res.writeHead(401).end('Invalid signature');
        return true;
      }
      const payload = rawBody ? JSON.parse(rawBody) : {};
      // Respond 200 immediately as Meta requires < 5s acknowledgement
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ received: true }));

      setImmediate(async () => {
        try {
          for (const entry of payload.entry || []) {
            for (const msgEvt of entry.messaging || []) {
              if (msgEvt.message?.is_echo) continue;
              const senderId = msgEvt.sender?.id;
              const text = msgEvt.message?.text;
              if (!senderId || !text) continue;
              const t0 = Date.now();
              const out = await processFounderDM({ senderId, text, baseUrl, channel: 'ig_dm' });
              const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';
              const gRes = await callIgGraph(accountPath, { recipient: { id: senderId }, message: { text: out.reply } });
              pushTrace({ kind: 'ig_dm', senderId, ms: Date.now() - t0, graphStatus: gRes?.status || null, graphError: gRes?.error?.message || null });
            }
            for (const change of entry.changes || []) {
              if (change.field === 'comments' && change.value?.id && change.value?.text) {
                const c = change.value;
                if (c.from?.id && c.from.id === cfg.igAccountId) continue; // Ignore own comment replies
                const t0 = Date.now();
                const cRes = await processCommentTrigger({
                  senderId: c.from?.id || `comment_${c.id}`,
                  username: c.from?.username,
                  commentId: c.id,
                  commentText: c.text,
                  postTopic: c.media?.caption || '',
                  baseUrl
                });
                pushTrace({
                  kind: 'ig_comment',
                  senderId: c.from?.id || c.id,
                  ms: Date.now() - t0,
                  publicError: cRes?.meta_public_reply?.error?.message || null,
                  dmError: cRes?.meta_private_dm?.error?.message || null
                });
              }
            }
          }
        } catch (err) {
          console.error('IG webhook async processing error:', err.message);
          pushTrace({ kind: 'error', error: err.message });
        }
      });
      return true;
    }

    // 6. Option B Universal Bridge + Simulator API (ManyChat / Make / n8n / Browser Test)
    if (req.method === 'POST' && url.pathname === '/api/founder-agent') {
      const rawBody = await readRawBody(req);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const senderId = body.senderId || body.user_id || body.contact_id || 'sim_user_1';
      const username = body.username || body.ig_username || 'prospect';
      const text = (body.text || body.message || body.last_input || '').trim();
      if (!text) {
        res.writeHead(400, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error: 'Missing text' }));
        return true;
      }
      const result = await processFounderDM({
        senderId,
        username,
        text,
        baseUrl,
        topicHint: body.topic || '',
        channel: body.channel || 'bridge'
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(result));
      return true;
    }

    if (req.method === 'POST' && url.pathname === '/api/ig-comment') {
      const rawBody = await readRawBody(req);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const result = await processCommentTrigger({
        senderId: body.senderId || `sim_${Date.now()}`,
        username: body.username || 'reel_viewer',
        commentId: body.commentId || '',
        commentText: body.commentText || body.text || 'DEMO',
        postTopic: body.postTopic || body.topic || '',
        baseUrl
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(result));
      return true;
    }

    if (req.method === 'GET' && url.pathname === '/api/ig-leads') {
      const db = readLeadsDb(leadsPath);
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(
        JSON.stringify({
          leads: db.leads,
          recentEvents: recentWebhookEvents,
          configStatus: {
            metaDirectReady: Boolean(cfg.igAccessToken && cfg.igAccountId),
            metaSignatureEnforced: Boolean(cfg.igAppSecret),
            geminiReady: Boolean(cfg.geminiApiKey),
            telegramReady: Boolean(cfg.founderTelegramChatId)
          }
        })
      );
      return true;
    }

    if (req.method === 'GET' && url.pathname === '/api/ig-events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive'
      });
      sseClients.add(res);
      broadcastLeads();
      req.on('close', () => sseClients.delete(res));
      return true;
    }

    return false;
  }

  return { handleRequest };
}
