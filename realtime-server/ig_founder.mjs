import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { INDUSTRY_KB, SOFTWARE_SERVICES_KB, detectIndustry, detectSoftwareServices, getIndustryById } from './industry_kb.mjs';

/**
 * Mithran Automations 2.0 — Intelligent Multilingual AI Business Consultant
 * Preserves:
 *   - Option A: Direct Meta Instagram Webhooks (/webhooks/instagram) — $0/month
 *   - Option B: Universal Bridge API (/api/founder-agent, /api/ig-comment)
 *   - Comment-to-Document delivery (/docs/*), /privacy, /data-deletion
 *   - Telegram founder notifications & Google Sheets real-time sync
 *   - 6-hour follow-up scheduler (up to 3 days)
 */

export const DOC_CATALOG = {
  tea: {
    topic: 'tea',
    slug: 'tea',
    title: 'Tea Plantation & Wholesale Automation Guide',
    tagline: 'From Plantation to Customer — Unified Orders, Verified AI Concierge & Auto Invoicing',
    summary:
      'Unifies website, WhatsApp, and wholesale tea orders onto one live screen, drafts GST invoices with human approval, answers buyer questions from verified estate data, and alerts management if any workflow stalls.',
    highlights: [
      'Single intake hub for Website + WhatsApp + Wholesale POs',
      'Verified AI concierge answering estate grade & gifting queries accurately',
      '6-stage wholesale dispatch pipeline with mandatory human rate & credit approval',
      'Live sales, estate stock, receivables & instant workflow failure alerts'
    ],
    commentReply: 'Sent our Tea Automation Guide to your DM! Check your message requests 🍃',
    dmOpener:
      'Vanakkam! Thanks for checking out our Tea Plantation & Wholesale Automation guide 🍃\n\nHere is the overview:\n{{DOC_URL}}\n\nHappy to answer any questions about how this fits your estate or brand!'
  },
  jewellery: {
    topic: 'jewellery',
    slug: 'jewellery',
    title: 'Jewellery Showroom & Bridal Order Automation Guide',
    tagline: 'Behind Every Sparkle — Precision Tracking from Sketch to Velvet Box',
    summary:
      'Connects bridal sketch approvals, artisan workbench milestones, advance payments, gold stock, repairs, and multi-branch visibility so promised delivery dates are never missed.',
    highlights: [
      'One unified record linking Salesperson, Designer, Karigar & Bride',
      'Automatic overdue milestone reminders before Muhurtham dates slip',
      'Owner command dashboard across custom bridal orders, repairs & branches',
      'Human QC sign-off followed by verified customer ready-for-pickup notification'
    ],
    commentReply: 'Sent the Jewellery Showroom Automation Guide to your DM! ✨',
    dmOpener:
      'Vanakkam! Here is our Jewellery Showroom & Bridal Automation overview ✨\n\n{{DOC_URL}}\n\nFeel free to ask any questions about bridal tracking, karigar follow-ups, or Instagram inquiry automation!'
  },
  mandi: {
    topic: 'mandi',
    slug: 'mandi',
    title: 'Coconut Mandi & Wholesale Automation Kit',
    tagline: '6:00 AM Rate Broadcast, Farm Slips, Sack Credit Alerts & FIFO Dispatch',
    summary:
      'Stops 5:30 AM phone chaos and hidden sack/credit leaks with single-click WhatsApp rate broadcasts, farm pickup receipts, overdue sack & balance gates, and older batch priority alerts.',
    highlights: [
      'Update rates once at 6:00 AM → broadcast automatically to buyers on WhatsApp',
      'Farm-gate mobile count entry generating instant farmer settlement slips',
      'Automatic sack balance + overdue credit warning before shipping new loads',
      'FIFO alert prioritizing older tender coconut / copra stock before spoilage'
    ],
    commentReply: 'Sent the Coconut Mandi Automation Kit to your DM! 🥥',
    dmOpener:
      'Vanakkam! Here is our Coconut Mandi & Wholesale Automation overview 🥥\n\n{{DOC_URL}}\n\nLet me know what workflow you want to simplify first — morning rate broadcasts, farm slips, or sack/credit tracking!'
  },
  general: {
    topic: 'general',
    slug: 'overview',
    title: 'Mithran Automations — Business Workflow Playbook',
    tagline: 'WhatsApp, Instagram, Custom Software & Operations Automation',
    summary:
      'We connect scattered WhatsApp orders, spreadsheets, billing drafts, inventory, and customer support into one reliable system — keeping humans in charge of pricing, credit, and final approvals.',
    highlights: [
      'Multi-language AI + deterministic workflows (English, Tamil, Malayalam, Hindi)',
      'Order capture, inventory checks, GST invoice drafts & automated buyer updates',
      'Zero blind auto-mutations — human sign-off on approvals, rates, and credit exceptions',
      'Custom websites, CRM/ERP integrations, dashboards, n8n & Python automation'
    ],
    commentReply: 'Sent our Mithran Automations overview to your DM! ⚡',
    dmOpener:
      'Vanakkam! Here is our Mithran Automations overview ⚡\n\n{{DOC_URL}}\n\nTell me a bit about your business or what you are looking to automate!'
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

export function detectLanguageFromText(text = '') {
  const t = String(text || '');
  if (/[\u0B80-\u0BFF]/.test(t)) return 'ta';
  if (/[\u0D00-\u0D7F]/.test(t)) return 'ml';
  if (/[\u0900-\u097F]/.test(t)) return 'hi';
  if (/\b(vanakkam|epdi|irukku|pannanum|naanga|namma|podanum|venum|bro|machan|anna|illa|seri|aama|enna)\b/i.test(t)) return 'tanglish';
  if (/\b(namaskaram|engane|und|venam|cheta|chechi|adipoli|sugham)\b/i.test(t)) return 'ml';
  if (/\b(namaste|kaise|chahiye|karna|humara|hamara|batao|bhai|theek|haan|nahi)\b/i.test(t)) return 'hi';
  return null;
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
  if (!appSecret) return true;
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
  const processedEventIds = new Set();

  function pushTrace(evt) {
    recentWebhookEvents.unshift({ at: new Date().toISOString(), ...evt });
    if (recentWebhookEvents.length > 25) recentWebhookEvents.length = 25;
  }

  function markEventSeen(eventId) {
    if (!eventId) return false;
    if (processedEventIds.has(eventId)) return true;
    processedEventIds.add(eventId);
    if (processedEventIds.size > 500) {
      const first = processedEventIds.values().next().value;
      processedEventIds.delete(first);
    }
    return false;
  }

  function getConfig() {
    return {
      igVerifyToken: (process.env.IG_VERIFY_TOKEN || '').trim(),
      igAppSecret: (process.env.IG_APP_SECRET || '').trim(),
      igAccessToken: (process.env.IG_ACCESS_TOKEN || '').trim(),
      igAccountId: (process.env.IG_ACCOUNT_ID || '').trim(),
      geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
      founderWhatsapp: (process.env.FOUNDER_WHATSAPP || '919342915874').trim(),
      founderEmail: (process.env.FOUNDER_EMAIL || 's.mithrakhanth@gmail.com').trim(),
      googleSheetWebhookUrl: (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim(),
      founderTelegramChatId: (process.env.TELEGRAM_CHAT_ID || '').trim()
    };
  }

  function formatFounderWhatsappDisplay(raw) {
    const digits = String(raw || '919342915874').replace(/[^0-9]/g, '');
    if (digits.length === 12 && digits.startsWith('91')) {
      return `+91 ${digits.slice(2)}`;
    }
    return `+${digits}`;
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
        industryId: patch.industryId || null,
        industryName: patch.industryName || null,
        language: 'auto',
        step: 'NEW_CUSTOMER',
        closed: false,
        closedReason: null,
        lastUserMessageAt: now,
        followUpCount: 0,
        lastFollowUpAt: null,
        painPoint: null,
        monthlyScale: null,
        existingSoftware: null,
        suggestedSolutions: [],
        objections: [],
        phoneOrWhatsapp: null,
        whatsappRequested: false,
        whatsappRefused: false,
        contactConsent: false,
        humanTakeover: false,
        email: null,
        preferredDateTime: null,
        meetRequested: false,
        tamilSummary: null,
        conversationSummary: null,
        docSent: false,
        stage: 'NEW_CUSTOMER',
        notifiedFounder: false,
        notifiedWhatsapp: false,
        notifiedEmail: false,
        createdAt: now,
        updatedAt: now,
        history: []
      };
      db.leads.unshift(lead);
    }
    for (const [k, v] of Object.entries(patch)) {
      if (v !== undefined) lead[k] = v;
    }
    lead.updatedAt = now;
    writeLeadsDb(leadsPath, db);
    broadcastLeads();
    return lead;
  }

  const LANG_BUTTONS = ['1. English', '2. Hindi', '3. Malayalam', '4. Tamil'];
  const LANG_NAMES = { en: 'English', hi: 'Hindi', ml: 'Malayalam', ta: 'Tamil', tanglish: 'Tanglish' };
  const RESTART_REGEX = /^(restart|reset|reset chat|start over|new chat)$/i;
  const PURE_GREETING_REGEX = /^(hi|hello|hey|hlo|vanakkam|namaskaram|namaste|good morning|good evening|good afternoon|yo|hai)[!. ]*$/i;
  const CHANGE_LANG_REGEX = /(change\s*lang|switch\s*lang|other\s*lang|different\s*lang|wrong\s*lang|lang(?:uage)?\s*(?:change|reset|switch|select|option)|reset\s*(?:chat|lang)|மொழி|भाषा|ഭാഷ)/i;
  const ASK_OUR_WA_REGEX = /(your\s*(?:whatsapp|wa|number|phone|contact|mobile)|mithran\s*(?:number|whatsapp|phone|contact)|send\s*(?:your|ur)\s*(?:number|whatsapp)|give\s*(?:your|ur)\s*(?:number|whatsapp)|contact\s*number|whatsapp\s*(?:number|id|link)\s*(?:please|pls|\?)|உங்க\s*நம்பர்|വാട്സ്ആപ്പ്\s*നമ്പർ|आपका\s*नंबर)/i;
  const REFUSE_WA_REGEX = /(?:do\s*not|don'?t|will\s*not|won'?t|cannot|can'?t)\s*(?:want\s*to\s*)?share|no\s*(?:number|whatsapp|phone)|not\s*sharing|later\s*maybe|prefer\s*chat\s*here|chat\s*here\s*only|நம்பர்\s*(?:வேண்டாம்|இல்லை)|नंबर\s*नहीं|നമ്പർ\s*ഇല്ല/i;
  const HUMAN_HANDOFF_REGEX = /(talk\s*to\s*(?:a\s*)?human|speak\s*(?:to|with)\s*(?:mithran|human|person|founder|owner)|real\s*person|connect\s*(?:me\s*)?to\s*mithran|call\s*me|human\s*support)/i;

  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const THREE_DAYS_MS = 72 * 60 * 60 * 1000;
  const MAX_FOLLOW_UPS = 12;

  function parseLanguageChoice(text = '') {
    const t = String(text).trim().toLowerCase();
    if (/^(1|1\.)$/.test(t) || /^(?:1\.\s*)?english$/i.test(t)) return 'en';
    if (/^(2|2\.)$/.test(t) || /^(?:2\.\s*)?(?:hindi|हिन्दी|हिंदी)$/i.test(t)) return 'hi';
    if (/^(3|3\.)$/.test(t) || /^(?:3\.\s*)?(?:malayalam|മലയാളം)$/i.test(t)) return 'ml';
    if (/^(4|4\.)$/.test(t) || /^(?:4\.\s*)?(?:tamil|தமிழ்)$/i.test(t)) return 'ta';
    return null;
  }

  function buildTamilOwnerSummary(lead) {
    if (lead.tamilSummary && lead.tamilSummary.trim()) return lead.tamilSummary;
    const ind = lead.industryName || (DOC_CATALOG[lead.topic] || DOC_CATALOG.general).title;
    const reqText = lead.painPoint || 'Automation & software consultation';
    const sols = Array.isArray(lead.suggestedSolutions) && lead.suggestedSolutions.length
      ? lead.suggestedSolutions.slice(0, 4).join(', ')
      : 'Workflow automation & custom dashboard';
    const waText = lead.phoneOrWhatsapp ? `WhatsApp எண்: ${lead.phoneOrWhatsapp}.` : 'WhatsApp எண் இன்னும் பெறப்படவில்லை.';
    return `இந்த வாடிக்கையாளர் (${lead.name || '@' + lead.username}) ${ind} தொழில் நடத்துகிறார். தேவை: ${reqText}. பரிந்துரைக்கப்பட்ட தீர்வுகள்: ${sols}. ${waText} அடுத்த நடவடிக்கை: Mithran நேரடியாகத் தொடர்பு கொண்டு தேவையைப் பேசவும்.`;
  }

  async function syncLeadToGoogleSheet(lead, latestMessage = '') {
    const cfg = getConfig();
    if (!cfg.googleSheetWebhookUrl) return false;
    try {
      const res = await fetch(cfg.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.senderId,
          updatedAt: lead.updatedAt,
          senderId: lead.senderId,
          username: lead.username,
          name: lead.name || '',
          businessName: lead.businessName || '',
          language: LANG_NAMES[lead.language] || lead.language || 'auto',
          industryName: lead.industryName || '',
          topic: lead.topic,
          city: lead.city || '',
          painPoint: lead.painPoint || '',
          tamilSummary: buildTamilOwnerSummary(lead),
          suggestedSolutions: Array.isArray(lead.suggestedSolutions) ? lead.suggestedSolutions.join('; ') : '',
          existingSoftware: lead.existingSoftware || 'Manual / Unknown',
          monthlyScale: lead.monthlyScale || '',
          phoneOrWhatsapp: lead.phoneOrWhatsapp || '',
          contactConsent: lead.contactConsent ? 'Yes' : (lead.whatsappRefused ? 'Refused' : 'Pending'),
          email: lead.email || '',
          preferredDateTime: lead.preferredDateTime || '',
          meetRequested: lead.meetRequested,
          leadStatus: lead.stage,
          stage: lead.stage,
          followUpStatus: lead.closed ? `Closed (${lead.closedReason || 'done'})` : `Active (f/u: ${lead.followUpCount || 0})`,
          conversationSummary: lead.conversationSummary || String(latestMessage || '').slice(0, 240),
          channel: lead.channel,
          latestMessage: String(latestMessage || '').slice(0, 240)
        }),
        signal: AbortSignal.timeout(6000)
      });
      return res.ok;
    } catch (err) {
      console.error('Google Sheet sync error:', err.message);
      return false;
    }
  }

  async function notifyFounderOnTelegram(lead, latestMessage, reason = 'NEW LEAD') {
    const cfg = getConfig();
    if (!cfg.founderTelegramChatId) return false;
    const sols = Array.isArray(lead.suggestedSolutions) && lead.suggestedSolutions.length
      ? lead.suggestedSolutions.map((s, i) => `${i + 1}. ${s}`).join('\n')
      : '1. Workflow Automation Consultation';
    const tamilSum = buildTamilOwnerSummary(lead);
    const summary = [
      `*${reason} — MITHRAN AUTOMATION*`,
      ``,
      `*Customer:* ${lead.name || lead.username}`,
      `*Instagram:* @${lead.username}`,
      `*Company:* ${lead.businessName || 'Pending'}${lead.city ? ` (${lead.city})` : ''}`,
      `*Language:* ${LANG_NAMES[lead.language] || lead.language}`,
      `*Industry:* ${lead.industryName || (DOC_CATALOG[lead.topic] || DOC_CATALOG.general).title}`,
      `*Requirement:* ${lead.painPoint || 'Exploring automation / software solutions'}`,
      `*Current Workflow:* ${lead.existingSoftware || 'Not specified yet'}`,
      ``,
      `*Suggested Solutions:*`,
      sols,
      ``,
      `*WhatsApp:* ${lead.phoneOrWhatsapp || 'Not shared'}`,
      lead.email ? `*Email (Google Meet):* ${lead.email} (${lead.preferredDateTime || 'Flexible'})` : null,
      ``,
      `*Tamil Summary:*`,
      `"${tamilSum}"`,
      ``,
      `*Latest Message:* "${String(latestMessage).slice(0, 180)}"`,
      `*Next Action:* ${lead.humanTakeover ? 'Customer requested human handoff — Mithran should reply/contact now.' : 'Mithran should contact the customer to discuss requirements.'}`
    ].filter(Boolean).join('\n');

    try {
      await tgCall('sendMessage', {
        chat_id: cfg.founderTelegramChatId,
        text: summary,
        parse_mode: 'Markdown'
      });
      return true;
    } catch (err) {
      console.error('Telegram notify error:', err.message);
      return false;
    }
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

  async function sendIgDmWithButtons(accountPath, senderId, text, quickReplies = []) {
    if (Array.isArray(quickReplies) && quickReplies.length > 0) {
      const qrPayload = quickReplies.slice(0, 6).map((q) => ({
        content_type: 'text',
        title: String(q).slice(0, 20),
        payload: String(q).slice(0, 100)
      }));
      const withQr = await callIgGraph(accountPath, {
        recipient: { id: senderId },
        message: { text, quick_replies: qrPayload }
      });
      if (!withQr?.error) return withQr;
    }
    return callIgGraph(accountPath, {
      recipient: { id: senderId },
      message: { text }
    });
  }

  function buildDynamicKnowledgeSlice(userText, lead) {
    const matchedInd = detectIndustry(userText, lead.industryName || '') || (lead.industryId ? getIndustryById(lead.industryId) : null);
    const matchedSoftware = detectSoftwareServices(userText);

    const blocks = [];
    if (matchedInd) {
      blocks.push([
        `MATCHED INDUSTRY: ${matchedInd.name} (${matchedInd.scale})`,
        `- Daily Operations: ${matchedInd.operations}`,
        `- Common Problems: ${matchedInd.problems.join('; ')}`,
        `- 5 Recommended Solutions:`,
        ...matchedInd.solutions.map((s, i) => `  ${i + 1}. ${s.title}: ${s.what}. How: ${s.how}. Solves: ${s.solves}. Benefit: ${s.benefit}.`),
        `- Storytelling Example: ${matchedInd.story}`,
        `- Suitable Tech Stack: ${matchedInd.stack.join(', ')}`,
        `- Technical Limitations / Human Guardrails: ${matchedInd.limitations}`
      ].join('\n'));
    } else {
      blocks.push(`INDUSTRY COVERAGE: Mithran Automation serves ${INDUSTRY_KB.map((i) => i.name).join(', ')}, plus custom business workflows.`);
    }

    if (matchedSoftware.length > 0) {
      blocks.push([
        `MATCHED SOFTWARE & FREELANCE SERVICES:`,
        ...matchedSoftware.map((sv) => `- ${sv.name}: ${sv.summary} How: ${sv.howItWorks} Stack: ${sv.stack}. Scope note: ${sv.scopeNote}`)
      ].join('\n'));
    } else {
      blocks.push(`SOFTWARE & TECH CAPABILITIES: Websites, WordPress, E-commerce, Custom Web Apps, CRM, ERP Integrations, Inventory Software, Dashboards, APIs, Databases, AI Chatbots, n8n, Google Sheets, WhatsApp/Telegram Automation, Python, Cloud Hosting, Cybersecurity & Vulnerability Management.`);
    }

    return { matchedInd, matchedSoftware, knowledgeText: blocks.join('\n\n') };
  }

  function validateAndRefineReply(aiResult, lead, userText, cfg) {
    let reply = typeof aiResult.reply === 'string' ? aiResult.reply.trim() : '';
    const lastAssistant = [...(lead.history || [])].reverse().find((m) => m.role === 'assistant')?.text || '';

    // 1. Strip unsolicited WhatsApp asks if already provided, refused, or asked on previous turn
    const asksWhatsapp = /(whatsapp\s*number|share\s*your\s*(?:whatsapp|number|phone)|leave\s*your\s*(?:whatsapp|number))/i.test(reply);
    const alreadyAskedRecently = Boolean(lead.whatsappRequested) && !lead.phoneOrWhatsapp;
    if (asksWhatsapp && (lead.phoneOrWhatsapp || lead.whatsappRefused || alreadyAskedRecently)) {
      const lines = reply.split('\n').filter((line) => !/(whatsapp\s*number|share\s*your\s*(?:whatsapp|number|phone)|leave\s*your\s*(?:whatsapp|number))/i.test(line));
      reply = lines.join('\n').trim();
    }

    // 2. Ensure if user asked for our WhatsApp number, it is guaranteed present
    const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
    if (ASK_OUR_WA_REGEX.test(userText) && !reply.includes('9342915874')) {
      reply = `${reply}\n\nYou can message Mithran directly on WhatsApp:\n*${ourWaDisplay}*\nhttps://wa.me/${cfg.founderWhatsapp.replace(/[^0-9]/g, '')}`;
    }

    // 3. Prevent repeating the exact same message
    if (!reply || reply === lastAssistant.trim()) {
      reply = `Thanks for sharing that! Could you tell me a bit more about your current workflow (whether you use Excel, billing software, or manual tracking) so I can suggest the most practical setup?`;
    }

    return {
      ...aiResult,
      reply
    };
  }

  function buildDeterministicConsultantReply(lead, userText, knowledgeSlice, cfg) {
    const { matchedInd, matchedSoftware } = knowledgeSlice;
    const detectedLang = (lead.language && lead.language !== 'auto')
      ? lead.language
      : (detectLanguageFromText(userText) || 'en');
    const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
    const ourWaLink = `https://wa.me/${cfg.founderWhatsapp.replace(/[^0-9]/g, '')}`;

    // Direct request for our WhatsApp number
    if (ASK_OUR_WA_REGEX.test(userText)) {
      const msgByLang = {
        ta: `நிச்சயமாக! மித்ரனை நேரடியாக WhatsApp-ல் தொடர்பு கொள்ளலாம்:\n*${ourWaDisplay}*\n${ourWaLink}\n\nஉங்கள் பிசினஸ் தேவைகளை அங்கேயும் பகிரலாம், இங்கேயும் கேட்கலாம்!`,
        hi: `बिल्कुल! आप Mithran से सीधे WhatsApp पर जुड़ सकते हैं:\n*${ourWaDisplay}*\n${ourWaLink}\n\nआप चाहें तो यहीं अपने बिजनेस के बारे में पूछ सकते हैं।`,
        ml: `തീർച്ചയായും! മിത്രനെ നേരിട്ട് WhatsApp-ൽ ബന്ധപ്പെടാം:\n*${ourWaDisplay}*\n${ourWaLink}\n\nനിങ്ങളുടെ ബിസിനസ്സ് ആവശ്യങ്ങൾ ഇവിടെയും ചോദിക്കാം.`,
        en: `Of course! You can reach Mithran directly on WhatsApp here:\n*${ourWaDisplay}*\n${ourWaLink}\n\nFeel free to keep chatting here too if you'd like to explore solutions first!`
      };
      return {
        reply: msgByLang[detectedLang] || msgByLang.en,
        language: detectedLang,
        stage: lead.stage || 'CUSTOMER_ENGAGED',
        industryId: matchedInd?.id || lead.industryId || null,
        industryName: matchedInd?.name || lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, painPoint: 'Requested Mithran WhatsApp number' }),
        extracted: {}
      };
    }

    // Pricing question
    if (/(price|pricing|cost|budget|charge|fee|how much|rate|quote|விலை|எவ்வளவு|कितना|पैसा|വില)/i.test(userText)) {
      const reply = detectedLang === 'ta'
        ? `நல்ல கேள்வி! இறுதி செலவு உங்கள் பிசினஸ் தேவை, எத்தனை சிஸ்டம்கள் இணைக்க வேண்டும் (WhatsApp, Sheets, CRM/ERP), மற்றும் சிக்கலைப் பொறுத்து மாறும். தவறான தொகையைச் சொல்ல விரும்பவில்லை — உங்கள் தற்போதைய செயல்முறையைப் பகிர்ந்தால், மித்ரன் அதைப் பார்த்து சரியான மதிப்பீட்டை வழங்குவார்.`
        : detectedLang === 'hi'
          ? `अच्छा सवाल है! अंतिम लागत इस बात पर निर्भर करती है कि आपको कितने फीचर्स और इंटीग्रेशन (जैसे WhatsApp, Google Sheets, CRM/ERP) चाहिए। बिना पूरा स्कोप समझे गलत कोटेशन देना सही नहीं होगा — अगर आप अपनी जरूरत बताएं तो Mithran सही प्लान और अनुमान साझा कर सकते हैं।`
          : detectedLang === 'ml'
            ? `നല്ല ചോദ്യം! ചെലവ് നിങ്ങളുടെ ആവശ്യങ്ങളുടെ വ്യാപ്തിയും (WhatsApp, Sheets, CRM/ERP പോലുള്ളവ) സിസ്റ്റത്തിന്റെ സങ്കീർണ്ണതയും അനുസരിച്ചിരിക്കും. നിങ്ങളുടെ വർക്ക്‌ഫ്ലോ പങ്കുവച്ചാൽ മിത്രൻ കൃത്യമായ വിവരങ്ങൾ നൽകും.`
            : `Great question! The final cost depends on the exact scope, number of integrations (like WhatsApp, Google Sheets, CRM, or ERP), and workflow complexity — so I won't guess a fixed quote. If you share what tools you currently use and what you want automated, Mithran can review your requirement and share an accurate estimate.`;
      return {
        reply,
        language: detectedLang,
        stage: 'REQUIREMENT_DISCOVERY',
        industryId: matchedInd?.id || lead.industryId || null,
        industryName: matchedInd?.name || lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, painPoint: 'Asked about pricing/cost' }),
        extracted: {}
      };
    }

    // Technical "how does it work" question
    if (/(how\s*(?:does|will|can)\s*(?:it|this|automation)\s*work|architecture|how\s*to\s*connect|integrate|எப்படி\s*வேலை|कैसे\s*काम|എങ്ങനെ\s*പ്രവർത്തിക്കും)/i.test(userText)) {
      const reply = `Here is how it typically works: your existing order or inquiry source (Instagram, WhatsApp, Website, or Google Sheet) connects through official APIs or an automation workflow (Node.js / n8n). When a new message or order arrives, the system validates the details, updates your database or sheet, checks stock/status, and sends approved customer updates — while keeping pricing, credit, and quality sign-off with your team.\n\nThe exact integration depends on what software or billing tool you currently use. Which tools or sheets does your team rely on today?`;
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: matchedInd?.id || lead.industryId || null,
        industryName: matchedInd?.name || lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, painPoint: 'Asked how automation works technically' }),
        extracted: {}
      };
    }

    // Software service inquiry (Websites, WordPress, CRM, ERP, n8n, Security, etc.)
    const isBuildSoftwareAsk = /(build|create|develop|make|website|wordpress|woocommerce|shopify|crm|erp|app|software|dashboard|chatbot|n8n|api|security|vulnerability)/i.test(userText);
    if (matchedSoftware.length > 0 && (!matchedInd || isBuildSoftwareAsk)) {
      const sv = matchedSoftware[0];
      const list = matchedSoftware.slice(0, 4);
      const reply = [
        `Yes, we can definitely help explore ${sv.name} for your business! Here is what that typically covers:`,
        ...list.map((s, i) => `**${i + 1}. ${s.name}:** ${s.summary} (${s.howItWorks})`),
        ``,
        `${sv.scopeNote} Are you starting from scratch or upgrading an existing website/software?`
      ].join('\n\n');
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: lead.industryId || 'software_services',
        industryName: sv.name,
        suggestedSolutions: list.map((s) => s.name),
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, industryName: sv.name, painPoint: userText.slice(0, 120), suggestedSolutions: list.map((s) => s.name) }),
        extracted: { painPoint: userText.slice(0, 140) }
      };
    }

    // Industry inquiry -> Give 4-5 practical solutions + storytelling + discovery question!
    if (matchedInd) {
      const sols = matchedInd.solutions.slice(0, 4);
      const reply = [
        `That's great! There are several practical ways automation can streamline **${matchedInd.name}** operations:`,
        ...sols.map((s, i) => `**${i + 1}. ${s.title}:** ${s.what}. ${s.how} — solving ${s.solves.toLowerCase()} for ${s.benefit.toLowerCase()}.`),
        ``,
        `${matchedInd.story}`,
        ``,
        `Are you currently managing this manually (in Excel/notebooks) or using any billing/ERP software?`
      ].join('\n\n');
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: matchedInd.id,
        industryName: matchedInd.name,
        suggestedSolutions: sols.map((s) => s.title),
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, industryName: matchedInd.name, painPoint: userText.slice(0, 120), suggestedSolutions: sols.map((s) => s.title) }),
        extracted: { painPoint: userText.slice(0, 140) }
      };
    }

    // General discovery / ongoing helpful response (no repetitive WhatsApp ask!)
    const canInviteContact = !lead.phoneOrWhatsapp && !lead.whatsappRefused && !lead.whatsappRequested && (lead.history || []).length >= 4;
    const reply = canInviteContact
      ? `Based on what you've shared, there are a few practical ways we could structure an automation or custom software workflow around your daily process. If you'd like Mithran to review your exact setup in detail, feel free to share your WhatsApp number — or we can keep exploring ideas right here!`
      : `Thanks for sharing that! Could you tell me which industry you're in and what repetitive task takes up most of your team's time right now (for example: order entry, inventory, customer replies, or reporting)? That way I can suggest 4–5 specific solutions tailored to your workflow.`;

    return {
      reply,
      language: detectedLang,
      stage: canInviteContact ? 'CONTACT_INVITATION' : 'REQUIREMENT_DISCOVERY',
      industryId: lead.industryId,
      industryName: lead.industryName,
      suggestedSolutions: lead.suggestedSolutions || [],
      askedForWhatsapp: canInviteContact,
      tamilSummary: buildTamilOwnerSummary(lead),
      extracted: {}
    };
  }

  async function generateConsultantReply(lead, userText, cfg) {
    const knowledgeSlice = buildDynamicKnowledgeSlice(userText, lead);
    const { matchedInd } = knowledgeSlice;
    const historyText = (lead.history || [])
      .slice(-10)
      .map((m) => `${m.role === 'user' ? 'Customer' : 'Mithran Consultant'}: ${m.text}`)
      .join('\n');

    const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
    const ourWaDigits = cfg.founderWhatsapp.replace(/[^0-9]/g, '');

    const prompt = [
      `You are Mithran Automation's intelligent, friendly AI Business Automation & Software Consultant on Instagram DM (Coimbatore, India; Founder: Mithran, email: ${cfg.founderEmail}, WhatsApp: ${ourWaDisplay} / https://wa.me/${ourWaDigits}).`,
      ``,
      `CORE CONSULTATIVE RULES:`,
      `1. ANSWER FIRST: Always understand and directly answer the customer's actual question before anything else. Explain practical workflows, software/tech options, and realistic scenarios.`,
      `2. NO REPETITIVE WHATSAPP ASKS: Never force or repeatedly ask for their WhatsApp number!`,
      `   - WhatsApp already collected (${lead.phoneOrWhatsapp || 'no'}) -> NEVER ask again.`,
      `   - Customer refused sharing number (${lead.whatsappRefused}) -> Respect it completely and NEVER ask again.`,
      `   - Already asked previously (${lead.whatsappRequested}) -> Do NOT ask again unless they ask to talk/connect.`,
      `   - Invite WhatsApp ONLY when natural after understanding requirements and explaining value (or when they ask for a consultation/handoff).`,
      `   - If the customer asks for OUR WhatsApp number, immediately share: ${ourWaDisplay} and https://wa.me/${ourWaDigits}.`,
      `3. RECOMMEND 4 TO 5 RELEVANT SOLUTIONS: When the customer mentions an industry or problem, share 4–5 clear ideas explaining (a) what can be automated, (b) how it works, (c) what problem it solves, and (d) the practical benefit.`,
      `4. STORYTELLING & HONESTY: Use realistic "Imagine your business..." scenarios. Never invent fake completed projects, fake testimonials, or fixed price quotes (pricing depends on scope, integrations & complexity). If they ask for a specialized or unverified service, explain feasibility honestly and offer to have Mithran review it.`,
      `5. MULTILINGUAL: Automatically detect and reply naturally in the customer's language (English, Tamil தமிழ், Tanglish, Hindi हिन्दी/Hinglish, Malayalam മലയാളം/Manglish). Never do robotic translations. Keep continuity if they switch languages.`,
      `6. TAMIL OWNER SUMMARY: Always output "tamilSummary" in natural Tamil summarizing what the customer runs, asked for, solutions discussed, current workflow, and next step (for Mithran's Telegram & Google Sheet). Keep "reply" in the customer's language!`,
      `7. STATE MACHINE: Track stage across NEW_CUSTOMER -> INDUSTRY_IDENTIFIED -> REQUIREMENT_DISCOVERY -> SOLUTION_EXPLANATION -> CUSTOMER_ENGAGED -> CONTACT_INVITATION -> LEAD_CAPTURED -> HUMAN_FOLLOWUP.`,
      ``,
      `DYNAMIC KNOWLEDGE RETRIEVAL (ONLY FOR THIS TURN):`,
      knowledgeSlice.knowledgeText,
      ``,
      `PERSISTENT CUSTOMER MEMORY:`,
      `- Username: @${lead.username}`,
      `- Current Stage: ${lead.stage}`,
      `- Language Preference: ${lead.language}`,
      `- Name: ${lead.name || 'unknown'} | Company: ${lead.businessName || 'unknown'} | City: ${lead.city || 'unknown'}`,
      `- Industry: ${lead.industryName || matchedInd?.name || 'unknown'}`,
      `- Requirement / Pain Point: ${lead.painPoint || 'unknown'}`,
      `- Existing Software: ${lead.existingSoftware || 'unknown'}`,
      `- Previously Suggested Solutions: ${(lead.suggestedSolutions || []).join(', ') || 'none'}`,
      `- Customer Objections: ${(lead.objections || []).join('; ') || 'none'}`,
      `- WhatsApp Captured: ${lead.phoneOrWhatsapp || 'none'} | WhatsApp Refused: ${lead.whatsappRefused} | Already Requested: ${lead.whatsappRequested}`,
      `- Human Takeover Requested: ${lead.humanTakeover}`,
      ``,
      `RECENT CONVERSATION:`,
      historyText || '(Start of conversation)',
      `LATEST CUSTOMER MESSAGE: """${userText}"""`,
      ``,
      `Respond ONLY with valid JSON:`,
      `{`,
      `  "reply": "string (natural, helpful, consultant response in customer's language; clear formatting)",`,
      `  "language": "en|ta|hi|ml|tanglish|mixed",`,
      `  "stage": "NEW_CUSTOMER|INDUSTRY_IDENTIFIED|REQUIREMENT_DISCOVERY|SOLUTION_EXPLANATION|CUSTOMER_ENGAGED|CONTACT_INVITATION|LEAD_CAPTURED|HUMAN_FOLLOWUP",`,
      `  "industryId": "${matchedInd?.id || lead.industryId || ''}",`,
      `  "industryName": "string or null",`,
      `  "suggestedSolutions": ["up to 5 concise solution names discussed"],`,
      `  "askedForWhatsapp": true|false,`,
      `  "readyToNotifyFounder": true|false,`,
      `  "tamilSummary": "string (concise Tamil summary for Mithran covering industry, requirement, solutions, workflow & next step)",`,
      `  "conversationSummary": "string (1-2 sentence English summary of the conversation so far)",`,
      `  "extracted": {`,
      `    "name": "string or null",`,
      `    "businessName": "string or null",`,
      `    "city": "string or null",`,
      `    "painPoint": "string or null",`,
      `    "existingSoftware": "string or null",`,
      `    "monthlyScale": "string or null",`,
      `    "objection": "string or null",`,
      `    "phoneOrWhatsapp": "string or null",`,
      `    "email": "string or null",`,
      `    "preferredDateTime": "string or null"`,
      `  },`,
      `  "quickReplies": ["up to 3 optional short chips <=20 chars each, or empty array"]`,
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
            signal: AbortSignal.timeout(9000)
          }
        );
        const data = await res.json();
        if (!res.ok || data?.error) {
          console.error('Gemini API HTTP error:', res.status, JSON.stringify(data?.error || data));
        }
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.reply) {
            return validateAndRefineReply(parsed, lead, userText, cfg);
          }
        }
      } catch (err) {
        console.error('Gemini Consultant fallback triggered:', err.message);
      }
    }

    const fb = buildDeterministicConsultantReply(lead, userText, knowledgeSlice, cfg);
    return validateAndRefineReply(fb, lead, userText, cfg);
  }

  async function processFounderDM({ senderId, username, text, baseUrl, topicHint = '', channel = 'ig_dm', eventId = '' }) {
    const cfg = getConfig();
    const now = new Date().toISOString();
    const trimmed = String(text || '').trim();

    if (eventId && markEventSeen(eventId)) {
      const existing = readLeadsDb(leadsPath).leads.find((l) => l.senderId === String(senderId));
      return { ok: true, duplicate: true, reply: null, lead: existing };
    }

    const existing = readLeadsDb(leadsPath).leads.find((l) => l.senderId === String(senderId));

    // Explicit Reset / Restart
    if (RESTART_REGEX.test(trimmed)) {
      const welcome = `Vanakkam! 😊 Welcome back to Mithran Automation.\n\nTell me about your business or automation/software requirement — or pick a preferred language below:`;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        closed: false,
        closedReason: null,
        step: 'NEW_CUSTOMER',
        stage: 'NEW_CUSTOMER',
        language: 'auto',
        whatsappRequested: false,
        followUpCount: 0,
        lastFollowUpAt: null,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: welcome, at: now }].slice(-24)
      });
      return { ok: true, reply: welcome, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: LANG_BUTTONS, lead };
    }

    // Explicit Change Language button/request
    if (CHANGE_LANG_REGEX.test(trimmed)) {
      const msg = `No problem at all! 😊 Choose your preferred language below, and we'll continue right from where we left off:`;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: msg, at: now }].slice(-24)
      });
      return { ok: true, reply: msg, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: LANG_BUTTONS, lead };
    }

    // Language button selection -> acknowledge in that language and invite their business question (NOT forced WhatsApp!)
    const langChoice = parseLanguageChoice(trimmed);
    if (langChoice) {
      const ackByLang = {
        en: `Great, let's chat in English! 😊\n\nI'm Mithran Automation's AI Business Consultant. Tell me what industry you're in, what manual task is slowing your team down, or what software/website you're looking to build!`,
        hi: `बढ़िया, हम हिंदी में बात करते हैं! 😊\n\nबताइए, आपका बिज़नेस किस इंडस्ट्री का है, आप कौन-सा काम ऑटोमेट करना चाहते हैं, या किस तरह का सॉफ्टवेयर/वेबसाइट बनवाना चाहते हैं?`,
        ml: `സൂപ്പർ, നമുക്ക് മലയാളത്തിൽ സംസാരിക്കാം! 😊\n\nനിങ്ങളുടെ ബിസിനസ്സ് ഏത് മേഖലയിലാണ്, ഏത് വർക്കാണ് ഓട്ടോമേറ്റ് ചെയ്യേണ്ടത് അല്ലെങ്കിൽ എന്താണ് ബിൽഡ് ചെയ്യേണ്ടത് എന്ന് പറയൂ!`,
        ta: `சூப்பர், தமிழ்லயே பேசலாம்! 😊\n\nநீங்க எந்த மாதிரி பிசினஸ் பண்றீங்க, எந்த வேலையை ஆட்டோமேட் பண்ணணும் அல்லது என்ன சாப்ட்வேர்/வெப்சைட் தேவைப்படுதுனு சொல்லுங்க!`
      };
      const reply = ackByLang[langChoice] || ackByLang.en;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        language: langChoice,
        closed: false,
        lastUserMessageAt: now,
        followUpCount: 0,
        stage: existing?.industryName ? existing.stage : 'NEW_CUSTOMER',
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-24)
      });
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: [], lead };
    }

    // First-time pure "Hi" / "Hello" greeting (no business question yet) -> warm consultant greeting + optional language chips
    if ((!existing || (existing.history || []).length === 0) && PURE_GREETING_REGEX.test(trimmed)) {
      const detectedLang = detectLanguageFromText(trimmed) || 'en';
      const welcome = detectedLang === 'ta'
        ? `வணக்கம்! 😊 Mithran Automation-க்கு வரவேற்கிறோம்.\n\nஉங்கள் பிசினஸ், ஆட்டோமேஷன் அல்லது சாப்ட்வேர் தேவைகளைப் பற்றி எதுவும் கேட்கலாம் (English, தமிழ், हिन्दी, മലയാളம் — எந்த மொழியிலும் பேசலாம்!).`
        : `Vanakkam & welcome to Mithran Automation! 😊\n\nI'm your AI Business Automation & Software Consultant. Tell me about your business or ask any automation, website, CRM, or workflow question — or pick your preferred language below:`;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        language: detectedLang,
        closed: false,
        step: 'NEW_CUSTOMER',
        stage: 'NEW_CUSTOMER',
        lastUserMessageAt: now,
        followUpCount: 0,
        channel,
        history: [{ role: 'user', text, at: now }, { role: 'assistant', text: welcome, at: now }]
      });
      return { ok: true, reply: welcome, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: LANG_BUTTONS, lead };
    }

    // Active consultative turn — always remember full context
    let lead = upsertLead(senderId, {
      username: username || existing?.username,
      closed: false,
      lastUserMessageAt: now,
      followUpCount: 0,
      channel
    });

    const phoneMatch = trimmed.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    const emailMatch = trimmed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const refusedWa = REFUSE_WA_REGEX.test(trimmed);
    const askedHuman = HUMAN_HANDOFF_REGEX.test(trimmed);

    // Pre-update flags before calling AI so validator & prompt know immediately!
    if (refusedWa || askedHuman || phoneMatch) {
      lead = upsertLead(senderId, {
        whatsappRefused: lead.whatsappRefused || refusedWa,
        humanTakeover: lead.humanTakeover || askedHuman,
        phoneOrWhatsapp: phoneMatch ? phoneMatch[0] : lead.phoneOrWhatsapp,
        contactConsent: Boolean(lead.contactConsent || phoneMatch),
        objections: refusedWa ? [...new Set([...(lead.objections || []), 'Prefers not to share WhatsApp right now'])] : lead.objections
      });
    }

    const ai = await generateConsultantReply(lead, trimmed, cfg);
    const ext = ai.extracted || {};

    const updatedPhone = ext.phoneOrWhatsapp || (phoneMatch ? phoneMatch[0] : lead.phoneOrWhatsapp);
    const updatedEmail = ext.email || (emailMatch ? emailMatch[0] : lead.email);
    const detectedInd = getIndustryById(ai.industryId || lead.industryId) || detectIndustry(trimmed, topicHint);
    const finalIndustryName = ai.industryName || detectedInd?.name || lead.industryName;
    const nextTopic = detectedInd?.docTopic || detectDocTopic(trimmed, topicHint) || lead.topic;

    const mergedSolutions = Array.isArray(ai.suggestedSolutions) && ai.suggestedSolutions.length > 0
      ? ai.suggestedSolutions.slice(0, 5)
      : lead.suggestedSolutions || [];

    const mergedObjections = ext.objection
      ? [...new Set([...(lead.objections || []), ext.objection])]
      : lead.objections || [];

    const nextStage = askedHuman || lead.humanTakeover
      ? 'HUMAN_FOLLOWUP'
      : updatedPhone
        ? 'LEAD_CAPTURED'
        : ai.stage || lead.stage || 'REQUIREMENT_DISCOVERY';

    const finalReply = ai.reply;
    const history = [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: finalReply, at: now }].slice(-24);

    lead = upsertLead(senderId, {
      topic: nextTopic,
      industryId: detectedInd?.id || ai.industryId || lead.industryId,
      industryName: finalIndustryName,
      language: ai.language && ai.language !== 'auto' ? ai.language : (detectLanguageFromText(trimmed) || lead.language),
      name: ext.name || lead.name,
      businessName: ext.businessName || lead.businessName,
      city: ext.city || lead.city,
      painPoint: ext.painPoint || lead.painPoint,
      existingSoftware: ext.existingSoftware || lead.existingSoftware,
      monthlyScale: ext.monthlyScale || lead.monthlyScale,
      suggestedSolutions: mergedSolutions,
      objections: mergedObjections,
      phoneOrWhatsapp: updatedPhone,
      contactConsent: Boolean(updatedPhone || lead.contactConsent),
      whatsappRequested: Boolean(lead.whatsappRequested || ai.askedForWhatsapp),
      email: updatedEmail,
      preferredDateTime: ext.preferredDateTime || lead.preferredDateTime,
      meetRequested: Boolean(lead.meetRequested || updatedEmail),
      tamilSummary: ai.tamilSummary || lead.tamilSummary,
      conversationSummary: ai.conversationSummary || lead.conversationSummary,
      step: nextStage,
      stage: nextStage,
      history
    });

    // Notify founder on Telegram ONLY once per WhatsApp capture or Human Handoff (prevent duplicate alerts!)
    if (updatedPhone && !lead.notifiedWhatsapp) {
      const sent = await notifyFounderOnTelegram(lead, text, 'NEW LEAD');
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true, notifiedWhatsapp: true });
    } else if ((askedHuman || lead.humanTakeover) && !lead.notifiedFounder) {
      const sent = await notifyFounderOnTelegram(lead, text, 'HUMAN HANDOFF REQUESTED');
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
    }

    syncLeadToGoogleSheet(lead, text);

    return {
      ok: true,
      reply: finalReply,
      topic: lead.topic,
      industry: lead.industryName,
      doc_url: buildDocUrl(baseUrl, lead.topic),
      stage: lead.stage,
      tamilSummary: buildTamilOwnerSummary(lead),
      lead_captured: Boolean(lead.phoneOrWhatsapp || lead.email),
      quick_replies: Array.isArray(ai.quickReplies) ? ai.quickReplies.slice(0, 3) : [],
      lead
    };
  }

  async function processCommentTrigger({ senderId, username, commentId, commentText, postTopic = '', baseUrl }) {
    if (commentId && markEventSeen(`comment_${commentId}`)) {
      return { ok: true, duplicate: true };
    }
    const topic = postTopic && DOC_CATALOG[postTopic] ? postTopic : detectDocTopic(commentText, postTopic);
    const doc = DOC_CATALOG[topic] || DOC_CATALOG.general;
    const docUrl = buildDocUrl(baseUrl, topic);
    const dmText = doc.dmOpener.replace('{{DOC_URL}}', docUrl);

    const lead = upsertLead(senderId || `comment_${commentId || Date.now()}`, {
      username: username || 'ig_commenter',
      topic,
      docSent: true,
      stage: 'NEW_CUSTOMER',
      step: 'NEW_CUSTOMER',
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

  async function runFollowUpsNow({ nowMs = Date.now(), forceDryRun = false } = {}) {
    const cfg = getConfig();
    const db = readLeadsDb(leadsPath);
    const actions = [];
    const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';

    for (const lead of db.leads) {
      if (lead.closed || lead.phoneOrWhatsapp || lead.whatsappRefused || lead.humanTakeover) continue;
      if (lead.channel !== 'ig_dm' && !forceDryRun) continue;

      const firstTouchMs = Date.parse(lead.lastUserMessageAt || lead.createdAt || 0);
      const lastTouchMs = Date.parse(lead.lastFollowUpAt || lead.lastUserMessageAt || lead.createdAt || 0);
      if (!lastTouchMs || nowMs - lastTouchMs < SIX_HOURS_MS) continue;

      const currentCount = Number(lead.followUpCount || 0);
      const elapsedSinceUser = nowMs - firstTouchMs;

      if (currentCount >= MAX_FOLLOW_UPS || elapsedSinceUser >= THREE_DAYS_MS) {
        const bye = `Hey, looks like you're busy right now so I'll wrap up for now! Feel free to message anytime when you'd like to continue exploring automation or software solutions. 😊`;
        const updated = upsertLead(lead.senderId, {
          closed: true,
          closedReason: 'follow_up_timeout',
          stage: 'CLOSED_TIMEOUT',
          history: [...(lead.history || []), { role: 'assistant', text: bye, at: new Date(nowMs).toISOString() }].slice(-24)
        });
        if (!forceDryRun) await sendIgDmWithButtons(accountPath, lead.senderId, bye, []);
        syncLeadToGoogleSheet(updated, '[Auto-closed after 3 days]');
        actions.push({ senderId: lead.senderId, action: 'closed_timeout' });
      } else {
        const nudge = `Hi! Just checking back in — if you have any questions about automating your ${lead.industryName || 'business'} workflow or want to explore options further, I'm right here! 😊`;
        const nextCount = currentCount + 1;
        upsertLead(lead.senderId, {
          followUpCount: nextCount,
          lastFollowUpAt: new Date(nowMs).toISOString(),
          history: [...(lead.history || []), { role: 'assistant', text: nudge, at: new Date(nowMs).toISOString() }].slice(-24)
        });
        if (!forceDryRun) await sendIgDmWithButtons(accountPath, lead.senderId, nudge, []);
        actions.push({ senderId: lead.senderId, action: 'follow_up', followUpCount: nextCount });
      }
    }
    return actions;
  }

  const followUpTimer = setInterval(() => {
    runFollowUpsNow().catch((err) => console.error('Follow-up scheduler error:', err.message));
  }, 15 * 60 * 1000);
  if (typeof followUpTimer.unref === 'function') followUpTimer.unref();

  function renderDocHtml(doc, cfg, baseUrl) {
    const igHandle = (process.env.IG_USERNAME || 'mithran.automation').trim().replace(/^@/, '');
    const digits = cfg.founderWhatsapp ? cfg.founderWhatsapp.replace(/[^0-9]/g, '') : '';
    const ctaHref = digits
      ? `https://wa.me/${digits}?text=${encodeURIComponent(`Hi Mithran, I checked the ${doc.title} from Instagram and want to discuss automation.`)}`
      : `https://ig.me/m/${encodeURIComponent(igHandle)}`;
    const ctaLabel = digits
      ? 'Chat on WhatsApp for Free Consultation →'
      : 'Reply on Instagram DM for Consultation →';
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

  async function handleRequest(req, res, url, readRawBody) {
    const baseUrl = getPublicBaseUrl(req);
    const cfg = getConfig();

    if (req.method === 'GET' && url.pathname === '/ig-founder') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(igPublicHtml).pipe(res);
      return true;
    }

    if (req.method === 'GET' && url.pathname.startsWith('/docs/')) {
      const slug = url.pathname.replace('/docs/', '').replace(/\/$/, '').toLowerCase();
      const doc = Object.values(DOC_CATALOG).find((d) => d.slug === slug || d.topic === slug) || DOC_CATALOG.general;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(renderDocHtml(doc, cfg, baseUrl));
      return true;
    }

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

    if (req.method === 'POST' && url.pathname === '/webhooks/instagram') {
      const rawBody = await readRawBody(req);
      const sig = req.headers['x-hub-signature-256'];
      if (!verifyMetaSignature(rawBody, sig, cfg.igAppSecret)) {
        res.writeHead(401).end('Invalid signature');
        return true;
      }
      const payload = rawBody ? JSON.parse(rawBody) : {};
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ received: true }));

      setImmediate(async () => {
        try {
          for (const entry of payload.entry || []) {
            for (const msgEvt of entry.messaging || []) {
              if (msgEvt.message?.is_echo) continue;
              const senderId = msgEvt.sender?.id;
              const mid = msgEvt.message?.mid || '';
              const text = msgEvt.message?.quick_reply?.payload || msgEvt.postback?.payload || msgEvt.message?.text || msgEvt.postback?.title;
              if (!senderId || !text) continue;
              const t0 = Date.now();
              const out = await processFounderDM({ senderId, text, baseUrl, channel: 'ig_dm', eventId: mid });
              if (out.duplicate || !out.reply) continue;
              const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';
              const gRes = await sendIgDmWithButtons(accountPath, senderId, out.reply, out.quick_replies || []);
              pushTrace({ kind: 'ig_dm', senderId, stage: out.stage, ms: Date.now() - t0, graphStatus: gRes?.status || null, graphError: gRes?.error?.message || null });
            }
            for (const change of entry.changes || []) {
              if (change.field === 'comments' && change.value?.id && change.value?.text) {
                const c = change.value;
                if (c.from?.id && c.from.id === cfg.igAccountId) continue;
                const t0 = Date.now();
                const cRes = await processCommentTrigger({
                  senderId: c.from?.id || `comment_${c.id}`,
                  username: c.from?.username,
                  commentId: c.id,
                  commentText: c.text,
                  postTopic: c.media?.caption || '',
                  baseUrl
                });
                if (cRes.duplicate) continue;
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
        channel: body.channel || 'bridge',
        eventId: body.eventId || ''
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

    if (req.method === 'POST' && url.pathname === '/api/run-followups') {
      const rawBody = await readRawBody(req);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const actions = await runFollowUpsNow({
        nowMs: body.nowMs || Date.now(),
        forceDryRun: Boolean(body.dryRun)
      });
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ ok: true, actions }));
      return true;
    }

    if (req.method === 'GET' && url.pathname === '/api/ig-leads.csv') {
      const db = readLeadsDb(leadsPath);
      const csvEsc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const headers = ['Lead ID', 'Updated At', 'IG Username', 'Customer Name', 'Language', 'Industry', 'Requirement', 'Tamil Summary', 'Suggested Solutions', 'Current Workflow', 'WhatsApp', 'Contact Consent', 'Lead Status', 'Follow-Up Status', 'Conversation Summary'];
      const rows = (db.leads || []).map((l) => [
        l.senderId, l.updatedAt, l.username ? '@' + l.username : '', l.name || '',
        LANG_NAMES[l.language] || l.language, l.industryName || l.topic, l.painPoint || '',
        buildTamilOwnerSummary(l), (l.suggestedSolutions || []).join('; '),
        l.existingSoftware || 'Manual / Unknown', l.phoneOrWhatsapp || '',
        l.contactConsent ? 'Yes' : (l.whatsappRefused ? 'Refused' : 'Pending'),
        l.stage, l.closed ? 'Closed' : `Active (f/u: ${l.followUpCount || 0})`,
        l.conversationSummary || ''
      ].map(csvEsc).join(','));
      const csv = [headers.map(csvEsc).join(','), ...rows].join('\n');
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="mithran_ig_leads.csv"'
      }).end(csv);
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
            telegramReady: Boolean(cfg.founderTelegramChatId),
            googleSheetReady: Boolean(cfg.googleSheetWebhookUrl)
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
