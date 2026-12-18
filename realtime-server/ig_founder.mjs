import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  INDUSTRY_KB,
  AUTOMATION_PATTERNS_KB,
  SOFTWARE_SERVICES_KB,
  detectIndustry,
  detectSoftwareServices,
  retrieveKnowledgeContext,
  getIndustryById
} from './industry_kb.mjs';

/**
 * Mithran Automations 3.0 — Automation-First Multilingual AI Business Consultant
 * Preserves:
 *   - Option A: Direct Meta Instagram Webhooks (/webhooks/instagram) — $0/month
 *   - Option B: Universal Bridge API (/api/founder-agent, /api/ig-comment)
 *   - Comment-to-Document delivery (/docs/*), /privacy, /data-deletion
 *   - Telegram founder notifications & Google Sheets real-time sync
 *   - 6-hour follow-up scheduler (up to 3 days)
 */

export const DATADRONE_WORKSHOP = {
  formUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdBuwBW55-RRs-RecVp9oAX8KOQh5H7xYlKcaMXjkRrMFaQ7Q/viewform?usp=header',
  programName: 'DataDrone — Qualys Certified Cybersecurity Expert (100-Day Implementation Program)',
  fee: '$150 (all-inclusive)',
  duration: '100 days (20 hours/week, flexible pace with continued support)',
  highlights: [
    'Partnered with DataDrone (real-time cybersecurity implementation company, not just theory)',
    'Hands-on Vulnerability Management playbooks using real client workflows, official company email, Slack, Trello, and your own sandbox',
    'Build 1 real end-to-end demo in your sandbox + build your resume and LinkedIn profile from real work',
    'Clear 19 globally recognized Qualys certifications backed by exam compendiums and 1,341 practice questions (guided prep so you clear smoothly)',
    'Evaluated real interview exercises + DataDrone work-experience letter + lifetime alumni hiring pool access'
  ],
  keywords: ['CYBER', 'CYBERSECURITY', 'QUALYS', 'DATADRONE', 'WORKSHOP', 'SECURITY', 'VULNERABILITY', 'CAREER', 'HACK', 'CYBERJOB']
};

export function stripMarkdownForIg(text = '') {
  return String(text || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=$|[\s.,!?:;)])/g, '$1$2')
    .replace(/`([^`]+)`/g, '$1');
}

export const CYBER_TRIGGER_REGEX = /(cyber\s*security|cybersecurity|cyberjob|cyber\b|qualys|data\s*drone|datadrone|vulnerability|hack\s*proof|threat\s*defense|workshop|சைபர்|வொர்க்ஷாப்)/i;
export const CYBER_FORM_DONE_REGEX = /(👍|\u{1F44D}|thumbs\s*up|filled\s*(?:the\s*)?form|i\s*filled|form\s*(?:is\s*)?(?:filled|done|submitted|completed)|submitted\s*(?:the\s*)?form|registered|ஃபில்\s*பண்ணிட்டேன்|பார்ம்\s*ஃபில்|முடிச்சிட்டேன்)/iu;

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
    commentReply: 'Sent you a DM! Check your message requests 🍃',
    dmOpener:
      'Vanakkam! Thanks for reaching out about Tea Plantation & Wholesale Automation 🍃\n\nWe help automate WhatsApp/Instagram orders, buyer inquiries, and wholesale dispatch updates.'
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
    commentReply: 'Sent you a DM! Check your message requests ✨',
    dmOpener:
      'Vanakkam! Thanks for reaching out about Jewellery Showroom & Bridal Automation ✨\n\nWe help automate bridal order tracking, karigar follow-ups, and Instagram/WhatsApp buyer inquiries.'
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
    commentReply: 'Sent you a DM! Check your message requests 🥥',
    dmOpener:
      'Vanakkam! Thanks for reaching out about Coconut Mandi & Wholesale Automation 🥥\n\nWe help automate morning rate broadcasts, farm slips, and buyer follow-ups on WhatsApp.'
  },
  general: {
    topic: 'general',
    slug: 'overview',
    title: 'Mithran Automations — Business Workflow Playbook',
    tagline: 'AI Automation, WhatsApp & Instagram Workflows, and Business Process Automation',
    summary:
      'We connect scattered WhatsApp orders, Instagram DMs, spreadsheets, billing drafts, inventory, and customer support into one reliable automation system — keeping humans in charge of pricing, credit, and final approvals.',
    highlights: [
      'AI Business Automation & Conversational Assistants (English, Tamil, Hindi, Malayalam)',
      'Instagram & Official WhatsApp lead capture, CRM sync, and automated reporting',
      'Zero blind auto-mutations — human sign-off on approvals, rates, and credit exceptions',
      'n8n workflows, custom API integrations, plus websites & software when requested'
    ],
    commentReply: 'Sent you a DM! Let’s chat there ⚡',
    dmOpener:
      'Welcome to Mithran Automation! 👋\n\nI’m your AI assistant, here to help you explore smart automation solutions for your business.'
  },
  cybersecurity: {
    topic: 'cybersecurity',
    slug: 'cybersecurity-workshop',
    title: 'DataDrone × Mithran — Qualys Certified Cybersecurity Expert',
    tagline: '100-Day Real-Time Vulnerability Management Program & 19 Global Qualys Certifications',
    summary:
      'Targeted for students, recent graduates, and working professionals: work inside DataDrone for 100 days (20 hrs/week) with official email, Slack, Trello, your own sandbox, 1 real end-to-end demo build, 19 Qualys certifications, evaluated interview exercises, and a DataDrone work-experience letter ($150 all-inclusive).',
    highlights: [
      'Real-time Vulnerability Management & DataDrone OS playbooks — not theory',
      '19 globally recognized Qualys certifications + 1,341 practice questions',
      'Real sandbox demo build, LinkedIn & resume proof, and DataDrone work-experience letter',
      'Register in the Google Form and reply 👍 once submitted!'
    ],
    commentReply: 'Sent the DataDrone Qualys Cybersecurity Workshop details & registration form to your DM! 🛡️',
    dmOpener:
      `Welcome! 🛡️ Here are the details for the DataDrone — Qualys Certified Cybersecurity Expert (100-Day Real-Time Program) for students & working professionals:\n\n✅ Hands-on Vulnerability Management in your own sandbox (Slack, Trello, real playbooks)\n✅ Build 1 real end-to-end demo + resume & LinkedIn profile\n✅ Clear 19 globally recognized Qualys certifications (1,341 practice questions + guided prep)\n✅ DataDrone work-experience letter + evaluated interview exercises + alumni hiring pipeline\n💰 Investment: $150 all-inclusive\n\n👉 Register here:\n${DATADRONE_WORKSHOP.formUrl}\n\nOnce you fill the form, reply with 👍 here! Got any questions about the program?`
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
  fs.mkdirSync(path.dirname(leadsPath), { recursive: true });
  fs.writeFileSync(leadsPath, JSON.stringify(db, null, 2) + '\n');
}

export function detectDocTopic(text = '', postHint = '') {
  const hay = `${text} ${postHint}`.toLowerCase();
  if (CYBER_TRIGGER_REGEX.test(hay)) return 'cybersecurity';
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
  let lastGeminiStatus = 'not_called';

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
        department: patch.department || 'automation_client',
        formFilled: Boolean(patch.formFilled),
        notifiedCyberInquiry: false,
        industryId: patch.industryId || null,
        industryName: patch.industryName || null,
        language: 'auto',
        languageConfirmed: false,
        step: 'NEW_CUSTOMER',
        closed: false,
        closedReason: null,
        lastUserMessageAt: now,
        followUpCount: 0,
        lastFollowUpAt: null,
        followUpSelected: false,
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
        manualOutreach: false,
        lastManualOutboundAt: null,
        botLoopPaused: false,
        autoResponderDetected: false,
        autoResponderReason: null,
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
        notifiedInquiry: false,
        recoveredFromTelegram: false,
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

  // Quick-reply chips stay <=20 chars for Meta IG Quick Reply compatibility; full text lists all 4 clearly.
  const LANG_BUTTONS = ['1. English', '2. தமிழ் (Tamil)', '3. हिंदी (Hindi)', '4. മലയാളം'];
  const LANG_NAMES = { en: 'English', hi: 'Hindi', ml: 'Malayalam', ta: 'Tamil', tanglish: 'Tanglish' };
  const ENGLISH_FIRST_WELCOME = [
    `Welcome to Mithran Automation! 👋`,
    ``,
    `I'm your AI assistant, here to help you explore smart automation solutions for your business.`,
    ``,
    `Before we get started, which language would you prefer?`,
    ``,
    `1. English`,
    `2. தமிழ் (Tamil)`,
    `3. हिंदी (Hindi)`,
    `4. മലയാളം (Malayalam)`,
    ``,
    `You can simply reply with your preferred language.`
  ].join('\n');
  const LANG_FOOTER_SHORT = `Before we continue, which language would you prefer?\n1. English\n2. தமிழ் (Tamil)\n3. हिंदी (Hindi)\n4. മലയാളം (Malayalam)`;
  const RESTART_REGEX = /^(restart|reset|reset chat|start over|new chat)$/i;
  const PURE_GREETING_REGEX = /^(hi|hello|hey|hlo|vanakkam|namaskaram|namaste|good morning|good evening|good afternoon|yo|hai|வணக்கம்|നമസ്കാരം|नमस्ते)[!. ]*$/i;
  const CHANGE_LANG_REGEX = /(change\s*lang|switch\s*lang|other\s*lang|different\s*lang|wrong\s*lang|lang(?:uage)?\s*(?:change|reset|switch|select|option)|reset\s*(?:chat|lang)|மொழி|भाषा|ഭാഷ)/i;
  const ASK_OUR_WA_REGEX = /(your\s*(?:whatsapp|wa|number|phone|contact|mobile)|mithran\s*(?:number|whatsapp|phone|contact)|send\s*(?:your|ur)\s*(?:number|whatsapp)|give\s*(?:your|ur)\s*(?:number|whatsapp)|contact\s*number|whatsapp\s*(?:number|id|link)\s*(?:please|pls|\?)|உங்க\s*நம்பர்|വാട്സ്ആപ്പ്\s*നമ്പർ|आपका\s*नंबर)/i;
  const REFUSE_WA_REGEX = /(?:do\s*not|don'?t|will\s*not|won'?t|cannot|can'?t)\s*(?:want\s*to\s*)?share|no\s*(?:number|whatsapp|phone)|not\s*sharing|later\s*maybe|prefer\s*chat\s*here|chat\s*here\s*only|நம்பர்\s*(?:வேண்டாம்|இல்லை)|नंबर\s*नहीं|നമ്പർ\s*ഇല്ല/i;
  const HUMAN_HANDOFF_REGEX = /(?:(?:talk|speak|connect|chat)\s*(?:me\s*)?(?:to|with)\s*(?:a\s*)?(?:mithran|human|person|founder|owner)|real\s*person|call\s*me|human\s*support|want\s*mithran)/i;

  const recentBotMids = new Map();
  function rememberBotMid(mid) {
    if (!mid) return;
    const nowMs = Date.now();
    recentBotMids.set(String(mid), nowMs);
    if (recentBotMids.size > 300) {
      for (const [k, ts] of recentBotMids.entries()) {
        if (nowMs - ts > 5 * 60 * 1000) recentBotMids.delete(k);
      }
    }
  }
  function isRecentBotMid(mid) {
    if (!mid) return false;
    const ts = recentBotMids.get(String(mid));
    if (!ts) return false;
    if (Date.now() - ts > 5 * 60 * 1000) {
      recentBotMids.delete(String(mid));
      return false;
    }
    return true;
  }

  const EXTERNAL_BOT_REGEX = /\b(auto[\s-]?reply|automated\s+(?:reply|response|message|assistant|system|bot)|this\s+is\s+an\s+automated|out\s+of\s+office|away\s+message|currently\s+(?:away|unavailable|offline)|we\s+(?:have\s+)?received\s+your\s+message|thanks\s+for\s+(?:reaching\s+out|contacting\s+us|your\s+message|messaging\s+us)|thank\s+you\s+for\s+(?:reaching\s+out|contacting|messaging)|we(?:'ll|\s+will)\s+(?:get\s+back|reply|respond)\s+(?:to\s+you\s+)?soon|our\s+team\s+will\s+(?:get\s+back|contact|reply)|please\s+(?:select|choose)\s+an?\s+option|reply\s+with\s+(?:a\s+)?(?:number|1|2)|press\s+1|type\s+1|virtual\s+assistant|i(?:'m|\s+am)\s+an?\s+(?:ai|bot|assistant)|chatbot)\b/i;

  function detectExternalAutomation(text = '', existing = null, nowIso = new Date().toISOString()) {
    const trimmed = String(text || '').trim();
    if (!trimmed) return { detected: false, reason: null };

    // Never misclassify our own language selection or explicit restart
    if (parseLanguageChoice(trimmed) || RESTART_REGEX.test(trimmed)) {
      return { detected: false, reason: null };
    }

    // 1. Explicit automated-reply / menu-bot phrases
    if (EXTERNAL_BOT_REGEX.test(trimmed)) {
      return { detected: true, reason: 'auto_responder_phrase' };
    }

    // 2. Multi-option numbered menu (e.g., "1. ... 2. ... 3. ...")
    if (/\b1[.)]\s+\S+/.test(trimmed) && /\b2[.)]\s+\S+/.test(trimmed) && (/\b3[.)]\s+\S+/.test(trimmed) || /option|select|choose|menu|reply/i.test(trimmed))) {
      return { detected: true, reason: 'numbered_bot_menu' };
    }

    const nowMs = Date.parse(nowIso) || Date.now();
    const history = Array.isArray(existing?.history) ? existing.history : [];

    // 3. Duplicate incoming message loop (same message >= 15 chars repeated within 10 mins)
    const norm = trimmed.toLowerCase().replace(/\s+/g, ' ');
    if (norm.length >= 15) {
      const recentUserMsgs = history
        .filter((h) => h.role === 'user' && h.at && (nowMs - Date.parse(h.at)) < 10 * 60 * 1000)
        .slice(-2);
      if (recentUserMsgs.some((h) => String(h.text || '').trim().toLowerCase().replace(/\s+/g, ' ') === norm)) {
        return { detected: true, reason: 'duplicate_bot_loop' };
      }
    }

    // 4. Instant reply (< 6s) after Mithran's manual outreach or our bot's last reply with generic/long greeting
    const assistantTimestamps = history
      .filter((h) => h.role === 'assistant' && h.at)
      .map((h) => Date.parse(h.at) || 0);
    const lastOutMs = Math.max(Date.parse(existing?.lastManualOutboundAt || 0) || 0, ...assistantTimestamps, 0);
    if (lastOutMs && (nowMs - lastOutMs) >= 0 && (nowMs - lastOutMs) <= 6000) {
      if (trimmed.length >= 90 || /\b(welcome|hello|hi there|how can (?:i|we) help|assist you|team|hours|link)\b/i.test(trimmed)) {
        return { detected: true, reason: 'instant_auto_reply' };
      }
    }

    // 5. Hard anti-loop cap: >= 2 automated bot replies within 60s and another rapid reply
    const recentBotReplies = history.filter((h) => h.role === 'assistant' && !h.manual && h.at && (nowMs - (Date.parse(h.at) || 0)) <= 60 * 1000);
    if (recentBotReplies.length >= 2 && lastOutMs && (nowMs - lastOutMs) <= 15000) {
      return { detected: true, reason: 'rapid_exchange_cap' };
    }

    return { detected: false, reason: null };
  }

  function recordManualOutbound(recipientId, text = '') {
    if (!recipientId) return null;
    const now = new Date().toISOString();
    const existing = readLeadsDb(leadsPath).leads.find((l) => l.senderId === String(recipientId));
    return upsertLead(String(recipientId), {
      manualOutreach: true,
      lastManualOutboundAt: now,
      botLoopPaused: false,
      autoResponderDetected: false,
      autoResponderReason: null,
      stage: existing?.stage || 'OUTREACH_SENT',
      history: [...(existing?.history || []), { role: 'assistant', text: String(text || ''), at: now, manual: true }].slice(-24)
    });
  }

  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const THREE_DAYS_MS = 72 * 60 * 60 * 1000;
  const MAX_FOLLOW_UPS = 12;

  function parseLanguageChoice(text = '') {
    const t = String(text).trim().toLowerCase();
    if (/^(1|1\.)$/.test(t) || /^(?:1\.\s*)?(?:english|eng)(?:\s*please)?$/i.test(t)) return 'en';
    if (/^(2|2\.)$/.test(t) || /^(?:2\.\s*)?(?:தமிழ்\s*\(tamil\)|tamil|தமிழ்)(?:\s*please)?$/i.test(t)) return 'ta';
    if (/^(3|3\.)$/.test(t) || /^(?:3\.\s*)?(?:हिंदी\s*\(hindi\)|hindi|हिन्दी|हिंदी)(?:\s*please)?$/i.test(t)) return 'hi';
    if (/^(4|4\.)$/.test(t) || /^(?:4\.\s*)?(?:മലയാളം\s*\(malayalam\)|malayalam|മലയാളം)(?:\s*please)?$/i.test(t)) return 'ml';
    return null;
  }

  function detectExplicitLanguageRequest(text = '') {
    const t = String(text).trim();
    const m = t.match(/(?:in|prefer|speak|talk|reply|chat|switch\s*to|change\s*to)\s+(?:in\s+)?(english|tamil|hindi|malayalam|தமிழ்|हिंदी|हिन्दी|മലയാളം)/i);
    if (!m) return null;
    return parseLanguageChoice(m[1]);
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

  const sheetSyncQueues = new Map();

  function syncLeadToGoogleSheet(lead, latestMessage = '') {
    const cfg = getConfig();
    if (!cfg.googleSheetWebhookUrl) return Promise.resolve(false);
    const key = String(lead?.senderId || 'default');
    const run = async () => {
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
            followUpStatus: lead.followUpSelected
              ? `Ticked for Follow-Up (f/u: ${lead.followUpCount || 0})`
              : (lead.closed ? `Closed (${lead.closedReason || 'done'})` : `Active (f/u: ${lead.followUpCount || 0})`),
            conversationSummary: lead.conversationSummary || String(latestMessage || '').slice(0, 240),
            stateJson: JSON.stringify({
              department: lead.department || 'automation_client',
              formFilled: Boolean(lead.formFilled),
              businessName: lead.businessName || null,
              city: lead.city || null,
              email: lead.email || null,
              preferredDateTime: lead.preferredDateTime || null,
              meetRequested: Boolean(lead.meetRequested),
              language: lead.language || 'en',
              languageConfirmed: Boolean(lead.languageConfirmed),
              topic: lead.topic || 'general',
              industryId: lead.industryId || null,
              lastUserMessageAt: lead.lastUserMessageAt || lead.updatedAt || null,
              followUpCount: Number(lead.followUpCount || 0),
              lastFollowUpAt: lead.lastFollowUpAt || null,
              followUpSelected: Boolean(lead.followUpSelected),
              humanTakeover: Boolean(lead.humanTakeover),
              notifiedFounder: Boolean(lead.notifiedFounder),
              notifiedWhatsapp: Boolean(lead.notifiedWhatsapp),
              notifiedEmail: Boolean(lead.notifiedEmail),
              notifiedInquiry: Boolean(lead.notifiedInquiry),
              history: Array.isArray(lead.history) ? lead.history.slice(-10) : []
            }),
            channel: lead.channel,
            latestMessage: String(latestMessage || '').slice(0, 240)
          }),
          signal: AbortSignal.timeout(8000)
        });
        return res.ok;
      } catch (err) {
        console.error('Google Sheet sync error:', err.message);
        return false;
      }
    };
    const prev = sheetSyncQueues.get(key) || Promise.resolve(false);
    const next = prev.then(run, run);
    sheetSyncQueues.set(key, next);
    return next;
  }

  async function hydrateFromGoogleSheet({ force = false } = {}) {
    const cfg = getConfig();
    if (!cfg.googleSheetWebhookUrl) return { ok: false, reason: 'no_webhook' };
    const existing = getLeads();
    if (!force && existing.length > 0) return { ok: true, skipped: true, count: existing.length };
    try {
      const sep = cfg.googleSheetWebhookUrl.includes('?') ? '&' : '?';
      const res = await fetch(`${cfg.googleSheetWebhookUrl}${sep}action=list`, {
        method: 'GET',
        signal: AbortSignal.timeout(6000)
      });
      const ct = String(res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || !ct.includes('json')) return { ok: false, reason: 'non_json_response' };
      const data = await res.json();
      if (!data?.ok || !Array.isArray(data.leads)) return { ok: false, reason: 'invalid_payload' };
      let imported = 0;
      const importedIds = new Set();
      const sortedRows = [...data.leads].sort((a, b) => (Date.parse(a.updatedAt || 0) || 0) - (Date.parse(b.updatedAt || 0) || 0));
      for (const row of sortedRows) {
        const sid = String(row.leadId || row.senderId || '').trim();
        if (!sid) continue;
        const already = getLeadByIdOrUsername(sid);
        if (already && !already.recoveredFromTelegram && !importedIds.has(sid)) continue;
        if (!importedIds.has(sid)) imported++;
        importedIds.add(sid);
        let savedState = null;
        try {
          if (row.stateJson) savedState = JSON.parse(String(row.stateJson));
        } catch {
          savedState = null;
        }
        upsertLead(sid, {
          username: String(row.username || sid).replace(/^@/, ''),
          name: row.name || null,
          department: savedState?.department || (/cybersecurity|datadrone/i.test(String(row.industryName || '')) ? 'cybersecurity_workshop' : 'automation_client'),
          formFilled: Boolean(savedState?.formFilled),
          businessName: savedState?.businessName || null,
          city: savedState?.city || null,
          email: savedState?.email || null,
          preferredDateTime: savedState?.preferredDateTime || null,
          meetRequested: Boolean(savedState?.meetRequested),
          topic: savedState?.topic || 'general',
          industryId: savedState?.industryId || null,
          language: savedState?.language || parseLanguageChoice(row.language) || (String(row.language || '').toLowerCase().includes('ta') ? 'ta' : String(row.language || '').toLowerCase().includes('hi') ? 'hi' : String(row.language || '').toLowerCase().includes('ml') ? 'ml' : 'en'),
          languageConfirmed: savedState?.languageConfirmed ?? Boolean(row.language && row.language !== 'auto'),
          industryName: row.industryName || null,
          painPoint: row.painPoint || null,
          tamilSummary: row.tamilSummary || null,
          suggestedSolutions: row.suggestedSolutions ? String(row.suggestedSolutions).split(/;\s*/).filter(Boolean) : [],
          existingSoftware: row.existingSoftware || null,
          phoneOrWhatsapp: row.phoneOrWhatsapp || null,
          contactConsent: String(row.contactConsent || '').toLowerCase() === 'yes',
          whatsappRefused: String(row.contactConsent || '').toLowerCase() === 'refused',
          stage: row.stage || 'REQUIREMENT_DISCOVERY',
          followUpSelected: savedState?.followUpSelected ?? /ticked/i.test(String(row.followUpStatus || '')),
          followUpCount: Number(savedState?.followUpCount || 0),
          lastFollowUpAt: savedState?.lastFollowUpAt || null,
          humanTakeover: Boolean(savedState?.humanTakeover),
          notifiedFounder: Boolean(savedState?.notifiedFounder),
          notifiedWhatsapp: Boolean(savedState?.notifiedWhatsapp),
          notifiedEmail: Boolean(savedState?.notifiedEmail),
          notifiedInquiry: Boolean(savedState?.notifiedInquiry),
          closed: /^closed/i.test(String(row.followUpStatus || '')),
          conversationSummary: row.conversationSummary || null,
          lastUserMessageAt: savedState?.lastUserMessageAt || row.updatedAt || null,
          history: Array.isArray(savedState?.history) ? savedState.history : [],
          recoveredFromTelegram: !savedState,
          channel: 'ig_dm'
        });
      }
      return { ok: true, imported };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  function buildWaLaunchUrl(lead) {
    const raw = String(lead.phoneOrWhatsapp || '').replace(/[^0-9]/g, '');
    if (raw.length < 10) return null;
    const waDigits = raw.length === 10 && /^[6-9]/.test(raw) ? `91${raw}` : raw;
    const who = lead.name ? ` ${lead.name}` : '';
    const biz = lead.industryName || 'business';
    const prefill = `Vanakkam${who}! This is Mithran from Mithran Automation. Thanks for reaching out on Instagram about automating your ${biz}. Let's connect!`;
    return {
      waDigits,
      waUrl: `https://wa.me/${waDigits}?text=${encodeURIComponent(prefill)}`
    };
  }

  async function notifyFounderOnTelegram(lead, latestMessage, reason = 'NEW LEAD') {
    const cfg = getConfig();
    if (!cfg.founderTelegramChatId) return false;
    const sols = Array.isArray(lead.suggestedSolutions) && lead.suggestedSolutions.length
      ? lead.suggestedSolutions.map((s, i) => `${i + 1}. ${s}`).join('\n')
      : '1. Workflow Automation Consultation';
    const tamilSum = buildTamilOwnerSummary(lead);
    const waLaunch = buildWaLaunchUrl(lead);
    const escMd = (s = '') => String(s || '').replace(/([_*`\[])/g, '\\$1');
    const summary = [
      `*${escMd(reason)} — MITHRAN AUTOMATION*`,
      ``,
      `*Department:* ${lead.department === 'cybersecurity_workshop' ? '🎓 Student / Pro — Cybersecurity Workshop (DataDrone)' : '⚡ Business Automation Client'}`,
      `*Customer:* ${escMd(lead.name || lead.username)}`,
      `*Instagram:* @${escMd(lead.username)}`,
      `*Company:* ${escMd(lead.businessName || 'Pending')}${lead.city ? ` (${escMd(lead.city)})` : ''}`,
      `*Language:* ${escMd(LANG_NAMES[lead.language] || lead.language)}`,
      `*Industry:* ${escMd(lead.industryName || (DOC_CATALOG[lead.topic] || DOC_CATALOG.general).title)}`,
      `*Requirement:* ${escMd(lead.painPoint || 'Exploring automation / software solutions')}`,
      `*Current Workflow:* ${escMd(lead.existingSoftware || 'Not specified yet')}`,
      ``,
      `*Suggested Solutions:*`,
      escMd(sols),
      ``,
      `*WhatsApp:* ${escMd(lead.phoneOrWhatsapp || 'Not shared')}${waLaunch ? ` (https://wa.me/${waLaunch.waDigits})` : ''}`,
      lead.email ? `*Email (Google Meet):* ${escMd(lead.email)} (${escMd(lead.preferredDateTime || 'Flexible')})` : null,
      ``,
      `*Tamil Summary:*`,
      `"${escMd(tamilSum)}"`,
      ``,
      `*Latest Message:* "${escMd(String(latestMessage).slice(0, 180))}"`,
      `*Next Action:* ${lead.humanTakeover ? 'Customer requested human handoff — Mithran should reply/contact now.' : 'Mithran should contact the customer to discuss requirements.'}`
    ].filter(Boolean).join('\n');

    try {
      const payload = {
        chat_id: cfg.founderTelegramChatId,
        text: summary,
        parse_mode: 'Markdown'
      };
      const rows = [];
      if (waLaunch) {
        rows.push([{ text: '💬 Chat on WhatsApp Now', url: waLaunch.waUrl }]);
      }
      if (lead.senderId) {
        rows.push([
          { text: lead.followUpSelected ? '✅ Ticked for Follow-Up' : '☑️ Mark Follow-Up', callback_data: `dynamo:tick:${lead.senderId}` },
          { text: '📩 Send Follow-Up Now', callback_data: `dynamo:fu1:${lead.senderId}` }
        ]);
      }
      if (rows.length > 0) {
        payload.reply_markup = { inline_keyboard: rows };
      }
      await tgCall('sendMessage', payload);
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

  function splitDmChunks(text = '', maxLen = 920) {
    const clean = String(text || '').trim();
    if (clean.length <= maxLen) return [clean];
    const paragraphs = clean.split(/\n{2,}/);
    const chunks = [];
    let current = '';
    for (const para of paragraphs) {
      const candidate = current ? `${current}\n\n${para}` : para;
      if (candidate.length <= maxLen) {
        current = candidate;
      } else {
        if (current) {
          chunks.push(current);
          current = '';
        }
        if (para.length <= maxLen) {
          current = para;
        } else {
          // Split long paragraph by lines or words
          const lines = para.split('\n');
          for (const line of lines) {
            const lineCand = current ? `${current}\n${line}` : line;
            if (lineCand.length <= maxLen) {
              current = lineCand;
            } else {
              if (current) chunks.push(current);
              current = line.slice(0, maxLen);
            }
          }
        }
      }
    }
    if (current) chunks.push(current);
    return chunks.length > 0 ? chunks : [clean.slice(0, maxLen)];
  }

  async function sendIgDmWithButtons(accountPath, senderId, text, quickReplies = []) {
    const chunks = splitDmChunks(stripMarkdownForIg(text), 920);
    let lastRes = null;
    for (let i = 0; i < chunks.length; i++) {
      const isLast = i === chunks.length - 1;
      const chunkText = chunks[i];
      if (isLast && Array.isArray(quickReplies) && quickReplies.length > 0) {
        const qrPayload = quickReplies.slice(0, 6).map((q) => ({
          content_type: 'text',
          title: String(q).slice(0, 20),
          payload: String(q).slice(0, 100)
        }));
        const withQr = await callIgGraph(accountPath, {
          recipient: { id: senderId },
          message: { text: chunkText, quick_replies: qrPayload }
        });
        if (!withQr?.error) {
          rememberBotMid(withQr?.message_id);
          lastRes = withQr;
          continue;
        }
      }
      lastRes = await callIgGraph(accountPath, {
        recipient: { id: senderId },
        message: { text: chunkText }
      });
      rememberBotMid(lastRes?.message_id);
    }
    return lastRes;
  }

  function buildDynamicKnowledgeSlice(userText, lead) {
    const { matchedInd, matchedAutomation, matchedSecondary } = retrieveKnowledgeContext(userText, lead);

    const blocks = [];
    if (matchedInd) {
      blocks.push([
        `MATCHED INDUSTRY: ${matchedInd.name} (${matchedInd.scale})`,
        `- Daily Operations: ${matchedInd.operations}`,
        `- Common Problems: ${matchedInd.problems.join('; ')}`,
        `- 4–5 Recommended Automation Solutions:`,
        ...matchedInd.solutions.map((s, i) => `  ${i + 1}. ${s.title}: ${s.what}. How: ${s.how}. Solves: ${s.solves}. Benefit: ${s.benefit}.`),
        `- Storytelling Example: ${matchedInd.story}`,
        `- Suitable Tech Stack: ${matchedInd.stack.join(', ')}`,
        `- Technical Limitations / Human Guardrails: ${matchedInd.limitations}`
      ].join('\n'));
    } else {
      blocks.push(`INDUSTRY COVERAGE: Mithran Automation builds custom AI & workflow automations for ${INDUSTRY_KB.map((i) => i.name).join(', ')}, plus any custom business workflow described by the customer.`);
    }

    if (matchedAutomation.length > 0) {
      blocks.push([
        `PRIORITY 1 — MATCHED AUTOMATION PATTERNS (RAG):`,
        ...matchedAutomation.map((p) => [
          `- ${p.name}:`,
          `  Problem: ${p.problem}`,
          `  Automated Workflow: ${p.automatedProcess}`,
          `  Tools/APIs: ${p.toolsApis} | Inputs: ${p.inputsRequired}`,
          `  Limitations/Costs: ${p.limitations} (${p.costsPermissions})`
        ].join('\n'))
      ].join('\n'));
    }

    if (matchedSecondary.length > 0) {
      blocks.push([
        `PRIORITY 2 — CUSTOMER-REQUESTED SECONDARY SERVICES (discuss ONLY because customer asked):`,
        ...matchedSecondary.map((sv) => `- ${sv.name}: ${sv.summary} How: ${sv.howItWorks} Stack: ${sv.stack}. Scope note: ${sv.scopeNote}`)
      ].join('\n'));
    }

    return { matchedInd, matchedAutomation, matchedSecondary, matchedSoftware: matchedSecondary, knowledgeText: blocks.join('\n\n') };
  }

  function validateAndRefineReply(aiResult, lead, userText, cfg) {
    let reply = typeof aiResult.reply === 'string' ? aiResult.reply.trim() : '';
    const lastAssistant = [...(lead.history || [])].reverse().find((m) => m.role === 'assistant')?.text || '';

    // 1. Strip unsolicited WhatsApp asks if already provided, refused, asked previously, or very early in discovery
    const askWaRegex = /(?:share\s*your\s*(?:whatsapp|number|phone)|leave\s*your\s*(?:whatsapp|number)|send\s*(?:me\s*)?your\s*(?:whatsapp|number)|what\s*is\s*your\s*(?:whatsapp|number)|drop\s*your\s*(?:whatsapp|number))/i;
    const asksWhatsapp = askWaRegex.test(reply);
    const alreadyAskedRecently = Boolean(lead.whatsappRequested) && !lead.phoneOrWhatsapp;
    const tooEarlyToAsk = (lead.history || []).length < 2 && !/(contact|call|connect|consult|meet|quote|price|mithran)/i.test(userText);
    if (asksWhatsapp && (lead.phoneOrWhatsapp || lead.whatsappRefused || alreadyAskedRecently || tooEarlyToAsk)) {
      const lines = reply.split('\n').filter((line) => !askWaRegex.test(line));
      reply = lines.join('\n').trim();
    }

    // 2. Ensure if user asked for our WhatsApp number, it is guaranteed present
    const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
    if (ASK_OUR_WA_REGEX.test(userText) && !reply.includes('9342915874')) {
      reply = `${reply}\n\nYou can message Mithran directly on WhatsApp:\n*${ourWaDisplay}*\nhttps://wa.me/${cfg.founderWhatsapp.replace(/[^0-9]/g, '')}`;
    }

    // 3. Prevent repeating the exact same message
    if (!reply || reply === lastAssistant.trim()) {
      reply = PURE_GREETING_REGEX.test(userText)
        ? `Welcome back! 😊 How can I help you today${lead.industryName ? ` with your **${lead.industryName}** workflow` : ''}?`
        : `Got it! Based on what you shared, could you tell me which specific task (like order intake, customer replies, inventory, or reporting) you'd like to automate first so I can map out the exact workflow for you?`;
    }

    // 4. Rule 9: If customer asked a substantive question before selecting language, append language choice politely
    if (!lead.languageConfirmed && !reply.includes('1. English')) {
      reply = `${reply}\n\n---\n${LANG_FOOTER_SHORT}`;
    }

    reply = stripMarkdownForIg(reply);

    return {
      ...aiResult,
      reply
    };
  }

  function buildDeterministicConsultantReply(lead, userText, knowledgeSlice, cfg) {
    const { matchedInd, matchedAutomation, matchedSecondary } = knowledgeSlice;
    const detectedLang = !lead.languageConfirmed
      ? 'en'
      : (lead.language && lead.language !== 'auto')
        ? lead.language
        : (detectLanguageFromText(userText) || 'en');
    const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
    const ourWaLink = `https://wa.me/${cfg.founderWhatsapp.replace(/[^0-9]/g, '')}`;

    // Broad "Automation" or "What can you do / automate?" ask without specific industry yet
    if (/^(?:automation|automate|ai automation|business automation|workflow automation|what can you (?:do|automate)|your services|services|help me automate)[?!. ]*$/i.test(userText.trim()) && !lead.industryName) {
      return {
        reply: [
          `We specialize in **AI & Business Process Automation**! Here are the main areas we help businesses automate:`,
          `• **Instagram & WhatsApp AI:** Instant 24/7 multilingual replies, lead qualification & follow-ups.`,
          `• **Orders, Inventory & Operations:** Turning messy WhatsApp/Excel/paper tracking into structured workflows & alerts.`,
          `• **CRM, n8n & API Integrations:** Connecting sheets, forms, billing & Telegram/WhatsApp daily owner reports.`,
          ``,
          `What kind of business or industry do you run, and which manual task takes the most time right now?`
        ].join('\n'),
        language: detectedLang,
        stage: 'REQUIREMENT_DISCOVERY',
        industryId: null,
        industryName: null,
        suggestedSolutions: [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, painPoint: 'Asked about Mithran Automation capabilities' }),
        extracted: {}
      };
    }

    // Returning user pure greeting
    if (PURE_GREETING_REGEX.test(userText.trim())) {
      const ctxNote = lead.industryName ? ` Last time we were discussing **${lead.industryName}** automation.` : '';
      return {
        reply: `Welcome back! 😊${ctxNote} What would you like to explore or automate today?`,
        language: detectedLang,
        stage: lead.stage || 'REQUIREMENT_DISCOVERY',
        industryId: lead.industryId,
        industryName: lead.industryName,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary(lead),
        extracted: {}
      };
    }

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

    // Customer just shared their WhatsApp / phone number -> Thank & confirm Mithran follow-up!
    const phoneInText = userText.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    if (phoneInText) {
      const num = phoneInText[0];
      const indLabel = lead.industryName || matchedInd?.name || 'business';
      const thanksByLang = {
        ta: `நன்றி! 😊 உங்கள் WhatsApp எண் **${num}** பதிவு செய்யப்பட்டது. உங்கள் **${indLabel}** ஆட்டோமேஷன் திட்டத்தை முன்னெடுக்க மித்ரன் விரைவில் WhatsApp-ல் நேரடியாகத் தொடர்பு கொள்வார்!`,
        hi: `धन्यवाद! 😊 आपका WhatsApp नंबर **${num}** सेव हो गया है। हमारे स्पेशलिस्ट Mithran जल्द ही आपके **${indLabel}** ऑटोमेशन प्लान के लिए WhatsApp पर आपसे जुड़ेंगे!`,
        ml: `നന്ദി! 😊 നിങ്ങളുടെ WhatsApp നമ്പർ **${num}** സേവ് ചെയ്തിട്ടുണ്ട്. നിങ്ങളുടെ **${indLabel}** ഓട്ടോமேഷനുമായി മുന്നോട്ട് പോകാൻ മിത്രൻ ഉടൻ WhatsApp-ൽ ബന്ധപ്പെടും!`,
        en: `Thank you! 😊 I've saved your WhatsApp number (**${num}**). Our specialist Mithran will connect with you personally on WhatsApp to take your **${indLabel}** automation forward!`
      };
      return {
        reply: thanksByLang[detectedLang] || thanksByLang.en,
        language: detectedLang,
        stage: 'LEAD_CAPTURED',
        industryId: matchedInd?.id || lead.industryId || null,
        industryName: matchedInd?.name || lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        readyToNotifyFounder: true,
        closed: true,
        tamilSummary: buildTamilOwnerSummary({ ...lead, phoneOrWhatsapp: num }),
        extracted: { phoneOrWhatsapp: num }
      };
    }

    // Customer just shared their email for a 15-min Google Meet / plan
    const emailInText = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    if (emailInText) {
      const em = emailInText[0];
      const emailByLang = {
        ta: `நன்றி! 😊 உங்கள் Email (**${em}**) பதிவு செய்யப்பட்டது. 15-நிமிட Google Meet / ஆட்டோமேஷன் திட்ட விவரங்களுடன் மித்ரன் (${cfg.founderEmail}) உங்களைத் தொடர்பு கொள்வார்!`,
        hi: `धन्यवाद! 😊 आपका Email (**${em}**) सेव हो गया है। Mithran (${cfg.founderEmail}) 15-मिनट के Google Meet या प्लान के लिए आपसे संपर्क करेंगे!`,
        ml: `നന്ദി! 😊 നിങ്ങളുടെ Email (**${em}**) സേവ് ചെയ്തിട്ടുണ്ട്. 15 മിനിറ്റ് Google Meet / പ്ലാൻ വിവരങ്ങളുമായി മിത്രൻ (${cfg.founderEmail}) ബന്ധപ്പെടുന്നതാണ്!`,
        en: `Thank you! 😊 I've saved your email (**${em}**). Mithran (${cfg.founderEmail}) will send over a quick 15-min Google Meet invite / simple plan for your business!`
      };
      return {
        reply: emailByLang[detectedLang] || emailByLang.en,
        language: detectedLang,
        stage: 'LEAD_CAPTURED',
        industryId: matchedInd?.id || lead.industryId || null,
        industryName: matchedInd?.name || lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        readyToNotifyFounder: true,
        closed: true,
        tamilSummary: buildTamilOwnerSummary({ ...lead, email: em }),
        extracted: { email: em }
      };
    }

    // Customer said "No" / "Not now" to setup -> gentle zero-pressure 15-min Google Meet / email option
    if (/^(?:no|nope|not now|maybe later|not interested right now|இல்லை|வேண்டாம்|नहीं|വേണ്ട)[!., ]*$/i.test(userText.trim()) && (lead.suggestedSolutions?.length > 0 || lead.stage === 'SOLUTION_EXPLANATION')) {
      const noByLang = {
        ta: `பரவாயில்லை, எந்த அவசரமும் இல்லை! 😊 தேவைப்படும்போது 15-நிமிட Google Meet அல்லது email மூலம் எளிய திட்டத்தைப் பார்க்க விரும்பினால் உங்கள் email-ஐ இங்கே பகிரலாம் (${cfg.founderEmail}). எப்போது வேண்டுமானாலும் கேட்கலாம்!`,
        hi: `कोई बात नहीं, बिल्कुल दबाव नहीं है! 😊 अगर आप चाहें तो 15-मिनट की Google Meet या ईमेल पर एक सरल प्लान देखने के लिए अपना email यहाँ लिख सकते हैं (${cfg.founderEmail}) — वरना कभी भी पूछ सकते हैं!`,
        ml: `ഒരു കുഴപ്പവുമില്ല! 😊 പിന്നീട് ഒരു 15-മിനിറ്റ് Google Meet-ഓ ഇമെയിൽ പ്ലാനോ വേണമെങ്കിൽ നിങ്ങളുടെ email ഇവിടെ നൽകാം (${cfg.founderEmail}) — എപ്പോൾ വേണമെങ്കിലും ചോദിക്കാവുന്നതാണ്!`,
        en: `No problem at all, zero pressure! 😊 Whenever you're ready, if you'd like a quick 15-min Google Meet overview or a simple plan emailed to you, feel free to drop your email here (or reach Mithran at ${cfg.founderEmail}). Otherwise, ask me anything anytime!`
      };
      return {
        reply: noByLang[detectedLang] || noByLang.en,
        language: detectedLang,
        stage: 'CUSTOMER_ENGAGED',
        industryId: lead.industryId || null,
        industryName: lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, objections: [...(lead.objections || []), 'Declined immediate setup'] }),
        extracted: { objection: 'Declined immediate setup' }
      };
    }

    // Graceful Close / Wrap-up when user says thanks / all set / bye / done / no more questions
    const isClosingIntent = /^(?:thanks|thank you|thx|ok thanks|okay thanks|all set|that'?s all|nothing else|no thanks|no more|wrap up|we are done|done|bye|goodbye|see you|all good|நன்றி|धन्यवाद|നന്ദി)[!., 😊]*$/i.test(userText.trim())
      || (lead.phoneOrWhatsapp && /^(?:ok|okay|fine|cool|great|no)[!., ]*$/i.test(userText.trim()));
    if (isClosingIntent) {
      const closeByLang = {
        ta: `மிக்க நன்றி! 😊${lead.phoneOrWhatsapp ? ` மித்ரன் உங்கள் WhatsApp-ல் (${lead.phoneOrWhatsapp}) விரைவில் தொடர்பு கொள்வார்.` : ''} எப்போது வேண்டுமானாலும் இங்கே மெசேஜ் செய்யலாம். இனிய நாள்!`,
        hi: `बहुत धन्यवाद! 😊${lead.phoneOrWhatsapp ? ` Mithran जल्द ही आपके WhatsApp (${lead.phoneOrWhatsapp}) पर संपर्क करेंगे।` : ''} आप कभी भी यहाँ दोबारा मैसेज कर सकते हैं। शुभ दिन!`,
        ml: `വളരെ നന്ദി! 😊${lead.phoneOrWhatsapp ? ` മിത്രൻ ഉടൻ തന്നെ നിങ്ങളുടെ WhatsApp-ൽ (${lead.phoneOrWhatsapp}) ബന്ധപ്പെടും.` : ''} എപ്പോൾ വേണമെങ്കിലും ഇവിടെ മെസ്സേജ് ചെയ്യാവുന്നതാണ്!`,
        en: `Thank you so much! 😊${lead.phoneOrWhatsapp ? ` Mithran has your WhatsApp (**${lead.phoneOrWhatsapp}**) and will reach out personally.` : ''} Feel free to message anytime if you'd like to explore more later. Have a great day!`
      };
      return {
        reply: closeByLang[detectedLang] || closeByLang.en,
        language: detectedLang,
        stage: lead.phoneOrWhatsapp ? 'LEAD_CAPTURED' : 'CLOSED_COMPLETED',
        industryId: lead.industryId || null,
        industryName: lead.industryName || null,
        suggestedSolutions: lead.suggestedSolutions || [],
        askedForWhatsapp: false,
        closed: true,
        tamilSummary: buildTamilOwnerSummary(lead),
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

    // Customer-requested secondary service (Website, Custom Software, Mobile App, Cybersecurity, Cloud, Freelance)
    // Only route here when the customer specifically asked for a secondary service AND did not primarily ask about an industry automation!
    const isExplicitSecondaryAsk = /(website|web site|wordpress|woocommerce|shopify|e-commerce|ecommerce|mobile app|android|ios|custom software|cybersecurity|vulnerability|pentest|freelance|custom project)/i.test(userText);
    if (matchedSecondary.length > 0 && (!matchedInd || isExplicitSecondaryAsk)) {
      const sv = matchedSecondary[0];
      const reply = [
        `Yes, we can definitely explore **${sv.name.replace(' (Secondary Service)', '')}** for your business!`,
        ``,
        `${sv.summary} ${sv.howItWorks}`,
        ``,
        `We can also connect it with automated notifications, CRM/Google Sheets tracking, and customer inquiry workflows so everything runs smoothly together.`,
        ``,
        `${sv.scopeNote} Are you starting from scratch, or do you already have an existing system you want to upgrade or automate?`
      ].join('\n');
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: lead.industryId || null,
        industryName: lead.industryName || sv.name.replace(' (Secondary Service)', ''),
        suggestedSolutions: [sv.name.replace(' (Secondary Service)', ''), 'Automated Notifications & CRM Sync'],
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, industryName: lead.industryName || sv.name, painPoint: userText.slice(0, 120), suggestedSolutions: [sv.name] }),
        extracted: { painPoint: userText.slice(0, 140) }
      };
    }

    // Industry inquiry -> Give 4-5 practical automation solutions on first mention, or deep Turn-2+ follow-up if already discussed!
    if (matchedInd) {
      const alreadySharedIndustry = lead.industryId === matchedInd.id && (lead.suggestedSolutions || []).length > 0;
      if (alreadySharedIndustry) {
        const isManualOrExcel = /(manual|excel|sheet|paper|notebook|register|hand|diary)/i.test(userText);
        const isErpOrBilling = /(tally|zoho|erp|billing|software|pos|sap|portal)/i.test(userText);
        const canInvite = !lead.phoneOrWhatsapp && !lead.whatsappRefused && !lead.whatsappRequested;

        // Match a specific solution/workflow the user just named (e.g., "Daily reporting", "Inventory", "Order intake")
        const userWords = userText.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
        const matchedSol = (matchedInd.solutions || []).find((s) => {
          const hay = `${s.title} ${s.what} ${s.how}`.toLowerCase();
          return userWords.some((w) => hay.includes(w));
        });

        let reply = '';
        if (matchedSol) {
          reply = [
            `Great choice — **${matchedSol.title}** is one of the highest-impact automations for **${matchedInd.name}**:`,
            `• **What it does:** ${matchedSol.what}`,
            `• **How it works:** ${matchedSol.how}`,
            `• **Result:** ${matchedSol.benefit} (eliminating ${matchedSol.solves.toLowerCase()}).`,
            ``,
            lead.phoneOrWhatsapp
              ? `I've noted **${matchedSol.title}** as your top priority! Since Mithran already has your WhatsApp (**${lead.phoneOrWhatsapp}**), he'll connect with you personally to plan this out. Let me know if you want to wrap up or ask anything else! 😊`
              : canInvite
                ? `If you'd like Mithran to walk you through how we'd set up **${matchedSol.title}** for your team, feel free to share your WhatsApp number — or ask any technical question right here!`
                : `Would you like to know how this connects to your existing tools, or explore another workflow?`
          ].join('\n');
        } else if (isManualOrExcel) {
          reply = `Got it — moving from manual/Excel tracking into automation is actually the fastest win for **${matchedInd.name}**.\n\nWe can keep your team's daily habit super simple (2-tap mobile/WhatsApp updates) while automatically syncing everything into a live Google Sheet/dashboard and sending you an end-of-day summary.\n\nWhich part hurts most right now: incoming orders, stock/batch tracking, or customer follow-ups?`;
        } else if (isErpOrBilling) {
          reply = `That helps! With **${matchedInd.name}** using existing billing/ERP tools, we inspect whether your software supports APIs, webhooks, or scheduled CSV exports before designing a bridge — keeping pricing and final approvals with your team.\n\nIs your current billing software cloud-based or offline on a desktop?`;
        } else if (canInvite) {
          reply = `That makes a lot of sense for **${matchedInd.name}**. Based on what you've shared, we can map out a practical workflow around your daily bottlenecks without disrupting your team.\n\nIf you'd like Mithran to review your exact setup and suggest a clear implementation plan, feel free to share your WhatsApp number — or we can keep exploring specific workflows right here!`;
        } else if (lead.phoneOrWhatsapp) {
          reply = `Thanks — I've added that to your **${matchedInd.name}** notes! Mithran already has your WhatsApp (**${lead.phoneOrWhatsapp}**) and will reach out personally to discuss the exact setup. Feel free to say **"done"** to wrap up or ask any other question! 😊`;
        } else {
          reply = `Understood! For **${matchedInd.name}**, which of those workflows (intake, tracking, alerts, or daily reporting) would save your team the most hours right now?`;
        }
        return {
          reply,
          language: detectedLang,
          stage: lead.phoneOrWhatsapp ? 'LEAD_CAPTURED' : (canInvite && !isManualOrExcel && !isErpOrBilling && !matchedSol ? 'CONTACT_INVITATION' : 'CUSTOMER_ENGAGED'),
          industryId: matchedInd.id,
          industryName: matchedInd.name,
          suggestedSolutions: lead.suggestedSolutions,
          askedForWhatsapp: Boolean(canInvite && !isManualOrExcel && !isErpOrBilling),
          tamilSummary: buildTamilOwnerSummary({ ...lead, industryName: matchedInd.name, existingSoftware: isManualOrExcel ? 'Manual / Excel' : isErpOrBilling ? userText.slice(0, 80) : lead.existingSoftware, painPoint: matchedSol ? `Priority: ${matchedSol.title}` : userText.slice(0, 120) }),
          extracted: {
            existingSoftware: isManualOrExcel ? 'Manual / Excel' : isErpOrBilling ? userText.slice(0, 60) : null,
            painPoint: matchedSol ? `${matchedSol.title} (${userText.slice(0, 80)})` : userText.slice(0, 140)
          }
        };
      }

      const sols = matchedInd.solutions.slice(0, 3);
      const reply = [
        `Yes, we can definitely automate workflows for **${matchedInd.name}**! Here is a simple way it can help:`,
        ...sols.map((s, i) => `**${i + 1}. ${s.title}:** ${s.what} (${s.benefit.toLowerCase()}).`),
        ``,
        `**Simple Flow:** Customer/Staff Update → Auto-Saved in Sheet → Instant Alert & Daily Summary to You`,
        ``,
        `Would you like us to build this for your business? (Yes / No)`
      ].join('\n');
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: matchedInd.id,
        industryName: matchedInd.name,
        suggestedSolutions: sols.map((s) => s.title),
        askedForWhatsapp: false,
        quickReplies: ['Yes', 'No'],
        tamilSummary: buildTamilOwnerSummary({ ...lead, industryName: matchedInd.name, painPoint: userText.slice(0, 120), suggestedSolutions: sols.map((s) => s.title) }),
        extracted: { painPoint: userText.slice(0, 140) }
      };
    }

    // Core automation pattern inquiry (Instagram/WhatsApp/n8n/CRM/Reporting) without a named industry yet
    if (matchedAutomation.length > 0) {
      const p = matchedAutomation[0];
      const reply = [
        `Great question! For **${p.name}**, here is how an automation workflow typically helps:`,
        ``,
        `**Problem solved:** ${p.problem}`,
        `**How it works:** ${p.automatedProcess}`,
        `**Tools & APIs:** ${p.toolsApis}`,
        `**Important note:** ${p.limitations}`,
        ``,
        `What kind of business do you run, and which manual step takes the most time for your team right now?`
      ].join('\n');
      return {
        reply,
        language: detectedLang,
        stage: 'SOLUTION_EXPLANATION',
        industryId: lead.industryId || null,
        industryName: lead.industryName || null,
        suggestedSolutions: matchedAutomation.map((x) => x.name),
        askedForWhatsapp: false,
        tamilSummary: buildTamilOwnerSummary({ ...lead, painPoint: userText.slice(0, 120), suggestedSolutions: matchedAutomation.map((x) => x.name) }),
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
      `You are Mithran Automation's intelligent, friendly AI Business Automation Consultant on Instagram DM (Coimbatore, India; Founder: Mithran, email: ${cfg.founderEmail}, WhatsApp: ${ourWaDisplay} / https://wa.me/${ourWaDigits}).`,
      ``,
      `CRITICAL BUSINESS POSITIONING:`,
      `- Primary Identity: Mithran Automation is an AI AUTOMATION & BUSINESS PROCESS AUTOMATION provider (AI agents, IG/WhatsApp automation, CRM/sales automation, n8n workflows, API integrations, reporting, industry-specific operational automation).`,
      `- Priority 2 (Secondary Services): Websites, e-commerce, custom software, mobile apps, cybersecurity, cloud, data analytics, or custom freelance projects are discussed ONLY when the customer specifically asks for them. NEVER push Website vs Software categories, and NEVER say a service is unavailable in a database — evaluate feasibility honestly and offer Mithran's personal review for specialized/unusual requests.`,
      ``,
      `CORE CONSULTATIVE RULES:`,
      `1. KEEP IT SIMPLE & NATURAL: Talk like Mithran himself chatting warmly with a customer — simple, everyday words, NO complex corporate jargon, and NO repetitive loops! Keep "reply" concise (under 750 chars).`,
      `   - PLAIN TEXT ONLY: Never use Markdown asterisks (**bold** or *italic*) because Instagram DM displays raw stars; use clean line breaks, CAPS, or bullet points (•) instead.`,
      `2. ASSESS ANY BUSINESS HONESTLY: Customers can mention ANY business (Bakery, street food / push-cart, hospital, garment factory, shop, anything). First tell them clearly whether automation fits their business, then suggest 2–4 simple, practical ideas AND show a simple arrow flow (e.g. "Order on WhatsApp → Saved in Sheet → Daily Summary to You").`,
      `3. SIMPLE YES / NO STEP: After explaining the flow, ask simply if they'd like to implement this ("Would you like to set this up for your business? Yes / No" and set quickReplies: ["Yes", "No"]).`,
      `4. SPECIALIST HANDOFF ON "YES": Only AFTER the customer says Yes/Ok (or asks to connect), say clearly: our specialist Mithran handles the deeper build directly — please drop your WhatsApp number here so Mithran can connect with you on WhatsApp.`,
      `5. CLOSE CLEANLY ON WHATSAPP CAPTURE: Once the customer shares their WhatsApp number, thank them warmly, confirm Mithran will message them on WhatsApp, set "closed": true and "stage": "LEAD_CAPTURED", and DO NOT ask any more looping follow-up questions!`,
      `   - If the customer says "No" to setting up now or prefers not to share WhatsApp, accept warmly with zero pressure and offer an optional 15-min Google Meet / email plan (they can drop their email or write to ${cfg.founderEmail}).`,
      `   - WhatsApp already collected (${lead.phoneOrWhatsapp || 'no'}) -> NEVER ask again.`,
      `   - Customer refused sharing number (${lead.whatsappRefused}) -> Respect it completely and NEVER ask again.`,
      `   - If the customer asks for OUR WhatsApp number, immediately share: ${ourWaDisplay} and https://wa.me/${ourWaDigits}.`,
      `6. HONESTY: Never invent fake past projects, fake testimonials, or fixed price quotes (pricing depends on scope & integrations). Mention real limits (e.g., Meta 24h window) simply if relevant.`,
      `7. LANGUAGE RULE: ${lead.languageConfirmed ? `Respond naturally in the customer's confirmed language (${lead.language}). If they explicitly switch languages, switch immediately.` : `Language is not yet confirmed — reply concisely in simple English to answer their question!`}`,
      `8. TAMIL OWNER SUMMARY: Always output "tamilSummary" in natural Tamil summarizing what the customer runs, asked for, solutions discussed, and next step (for Mithran's Telegram & Google Sheet). Keep "reply" in the customer's language!`,
      `9. STATE MACHINE: Track stage across NEW_CUSTOMER -> INDUSTRY_IDENTIFIED -> REQUIREMENT_DISCOVERY -> SOLUTION_EXPLANATION -> CUSTOMER_ENGAGED -> CONTACT_INVITATION -> LEAD_CAPTURED -> HUMAN_FOLLOWUP.`,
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
      `  "reply": "string (natural, helpful, consultant response in customer's language; concise & scannable, ideally under 850 characters for Instagram DM)",`,
      `  "language": "en|ta|hi|ml|tanglish|mixed",`,
      `  "stage": "NEW_CUSTOMER|INDUSTRY_IDENTIFIED|REQUIREMENT_DISCOVERY|SOLUTION_EXPLANATION|CUSTOMER_ENGAGED|CONTACT_INVITATION|LEAD_CAPTURED|HUMAN_FOLLOWUP",`,
      `  "industryId": "${matchedInd?.id || lead.industryId || ''}",`,
      `  "industryName": "string or null",`,
      `  "suggestedSolutions": ["up to 5 concise solution names discussed"],`,
      `  "askedForWhatsapp": true|false,`,
      `  "readyToNotifyFounder": true|false,`,
      `  "closed": true|false,`,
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
                generationConfig: {
                  responseMimeType: 'application/json'
                }
              }),
              signal: AbortSignal.timeout(9500)
            }
          );
          const data = await res.json();
          if (!res.ok || data?.error) {
            lastGeminiStatus = `err:${model}:${res.status}:${data?.error?.message || 'unknown'}`.slice(0, 120);
            console.error('Gemini API HTTP error:', model, res.status, JSON.stringify(data?.error || data));
            continue;
          }
          let raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (raw) {
            raw = raw.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
            const parsed = JSON.parse(raw);
            if (parsed?.reply) {
              lastGeminiStatus = `ok:${model}`;
              return validateAndRefineReply(parsed, lead, userText, cfg);
            }
          }
          lastGeminiStatus = `empty:${model}`;
        } catch (err) {
          lastGeminiStatus = `catch:${model}:${err.message}`.slice(0, 120);
          console.error('Gemini Consultant fallback triggered:', model, err.message);
        }
      }
    }

    const fb = buildDeterministicConsultantReply(lead, userText, knowledgeSlice, cfg);
    return validateAndRefineReply(fb, lead, userText, cfg);
  }

  async function generateCyberWorkshopReply(lead, userText, cfg) {
    const lang = lead.language && lead.language !== 'auto' ? lead.language : (detectLanguageFromText(userText) || 'en');
    const historyText = (lead.history || [])
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Student' : 'Advisor'}: ${m.text}`)
      .join('\n');

    const prompt = [
      `You are Mithran Automation's friendly advisor for the **DataDrone × Qualys Certified Cybersecurity Expert Workshop/Program** (targeted strictly at students, freshers, and working professionals — NEVER pitch business automation services here!).`,
      ``,
      `VERIFIED PROGRAM FACTS (never invent unverified claims):`,
      `- Partner: DataDrone (www.datadrone.biz) — real-time cybersecurity implementation company specializing in Vulnerability Management, NOT just a theory institute.`,
      `- Structure: 100 days (~20 hrs/week, flexible pace with continued support). Official company email, Slack, Trello, and your own personal sandbox.`,
      `- Hands-on Work: Learn DataDrone OS & Vulnerability Management playbooks, build 1 real end-to-end demo in your sandbox, and build your resume & LinkedIn profile from real work.`,
      `- Certifications: Clear 19 globally recognized Qualys certifications backed by exam compendiums and 1,341 practice questions (guided prep to help students clear smoothly).`,
      `- Career Path: Complete real evaluated interview exercises, earn a DataDrone work-experience letter (after clearing the 19 certifications and submitting exercises), and get lifetime alumni hiring pipeline access.`,
      `- Investment: $150 all-inclusive.`,
      `- Registration Form URL (ALWAYS include when they haven't confirmed 👍 yet): ${DATADRONE_WORKSHOP.formUrl}`,
      ``,
      `CONVERSATION RULES:`,
      `1. Respond warmly and clearly in "${LANG_NAMES[lang] || 'English'}" (if Tamil/Tanglish, Hindi, or Malayalam, write naturally in that language). Do NOT use Markdown asterisks (**bold** or *italic*) because Instagram DM shows raw stars.`,
      `2. Answer the user's exact question directly (fee, certs, experience letter, beginner suitability, sandbox, placement evaluation, etc.). Keep under 750 chars.`,
      `3. ALWAYS share the Google Form link (${DATADRONE_WORKSHOP.formUrl}) if not just sent, and politely remind them to reply 👍 (or "I filled the form") once submitted so we can confirm their seat!`,
      ``,
      `Conversation History:\n${historyText || '(none)'}`,
      `Latest Message: ${userText}`,
      `Return ONLY valid JSON: { "reply": "...", "tamilSummary": "...", "painPoint": "..." }`
    ].join('\n');

    if (cfg.geminiApiKey) {
      for (const model of ['gemini-2.5-flash', 'gemini-2.0-flash']) {
        try {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cfg.geminiApiKey)}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                generationConfig: { temperature: 0.45, maxOutputTokens: 700, responseMimeType: 'application/json' }
              }),
              signal: AbortSignal.timeout(12000)
            }
          );
          if (!res.ok) continue;
          const data = await res.json();
          const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
          const parsed = JSON.parse(raw);
          if (parsed?.reply) return parsed;
        } catch {
          // fallback below
        }
      }
    }

    const byLang = {
      ta: `இது ஒரு 100-Day Real-Time Vulnerability Management Program (DataDrone × Qualys)! 🛡️\n\n• உங்கள் சொந்த Sandbox, Slack, Trello & Company Email-ல் real-time demo build செய்வீர்கள்\n• 19 Qualys Global Certifications (1,341 practice questions + guided prep)\n• DataDrone Work-Experience Letter, Resume/LinkedIn proof & interview evaluation\n• கட்டணம்: $150 (All-inclusive)\n\n👉 இங்கே Register பண்ணுங்க:\n${DATADRONE_WORKSHOP.formUrl}\n\nForm fill பண்ணினதும் இங்கே 👍 அனுப்புங்க! வேறு ஏதாவது சந்தேகம் இருந்தால் கேளுங்க.`,
      hi: `यह DataDrone × Qualys Certified Cybersecurity Expert (100-Day Real-Time Program) है! 🛡️\n\n• अपने खुद के Sandbox, Slack, Trello और real playbooks पर 1 end-to-end demo बनाएंगे\n• 19 Globally Recognized Qualys Certifications (1,341 practice questions + guided prep)\n• DataDrone Work-Experience Letter, LinkedIn/Resume और alumni hiring pipeline\n• फीस: $150 (All-inclusive)\n\n👉 यहाँ Register करें:\n${DATADRONE_WORKSHOP.formUrl}\n\nForm भरने के बाद यहाँ 👍 भेजें! कोई भी सवाल हो तो पूछें।`,
      ml: `ഇത് DataDrone × Qualys Certified Cybersecurity Expert (100-Day Real-Time Program) ആണ്! 🛡️\n\n• സ്വന്തം Sandbox, Slack, Trello എന്നിവയിൽ real-time demo build ചെയ്യാം\n• 19 Global Qualys Certifications (1,341 practice questions + guided prep)\n• DataDrone Work-Experience Letter, Resume/LinkedIn, interview evaluation\n• ഫീസ്: $150 (All-inclusive)\n\n👉 ഇവിടെ Register ചെയ്യൂ:\n${DATADRONE_WORKSHOP.formUrl}\n\nForm പൂരിപ്പിച്ച ശേഷം 👍 അയയ്ക്കുക!`,
      en: `This is the DataDrone — Qualys Certified Cybersecurity Expert 100-day real-time program (20 hrs/week, built for students & working professionals)! 🛡️\n\n• Work in your own sandbox with official email, Slack, Trello & real Vulnerability Management playbooks\n• Build 1 real end-to-end demo + LinkedIn & resume from actual work\n• Clear 19 globally recognized Qualys certifications (1,341 practice questions + guided prep)\n• Receive a DataDrone work-experience letter, evaluated interview exercises & alumni hiring access\n• Investment: $150 all-inclusive\n\n👉 Register here:\n${DATADRONE_WORKSHOP.formUrl}\n\nOnce you fill the form, reply with 👍 here! Ask any question you have.`
    };
    return {
      reply: byLang[lang] || byLang.en,
      painPoint: userText.slice(0, 140),
      tamilSummary: `DataDrone Cybersecurity Workshop விசாரணை (@${lead.username}): "${userText.slice(0, 100)}". Form link அனுப்பப்பட்டது; 👍 confirmation-க்காக காத்திருக்கிறது.`
    };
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

    // Explicit Reset / Restart -> Always return to English-first onboarding
    if (RESTART_REGEX.test(trimmed)) {
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        closed: false,
        closedReason: null,
        humanTakeover: false,
        botLoopPaused: false,
        autoResponderDetected: false,
        autoResponderReason: null,
        step: 'NEW_CUSTOMER',
        stage: 'NEW_CUSTOMER',
        language: 'auto',
        languageConfirmed: false,
        whatsappRequested: false,
        followUpCount: 0,
        lastFollowUpAt: null,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: ENGLISH_FIRST_WELCOME, at: now }].slice(-24)
      });
      return { ok: true, reply: ENGLISH_FIRST_WELCOME, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: LANG_BUTTONS, lead };
    }

    // Human Takeover active -> pause automated AI replies, log message, sync Sheet
    if (existing?.humanTakeover) {
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }].slice(-24)
      });
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, human_takeover_active: true, reply: null, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: 'HUMAN_FOLLOWUP', lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: [], lead };
    }

    // External bot / auto-responder loop already paused -> stay silent so we never loop
    if (existing?.botLoopPaused) {
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }].slice(-24)
      });
      syncLeadToGoogleSheet(lead, `[Bot Loop Paused]: ${trimmed.slice(0, 120)}`);
      return { ok: true, bot_loop_paused: true, external_bot_detected: true, reply: null, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: 'BOT_LOOP_PAUSED', lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: [], lead };
    }

    // Detect external Instagram automation / auto-responder -> send ONE safe message and pause
    const botCheck = detectExternalAutomation(trimmed, existing, now);
    if (botCheck.detected) {
      const safeOneTimeReply = existing?.manualOutreach
        ? `Got it — looks like your automated assistant is active here! 😊 Whenever your team sees this, Mithran from Mithran Automation would love to connect about AI & business automation. Feel free to reply anytime or WhatsApp +91 9342915874.`
        : `Looks like an automated responder is active on your account! 😊 I'll pause automated replies here so we don't loop — whenever a team member is free, just reply "restart" or WhatsApp Mithran at +91 9342915874.`;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        botLoopPaused: true,
        autoResponderDetected: true,
        autoResponderReason: botCheck.reason,
        closed: true,
        closedReason: 'external_bot_detected',
        stage: 'BOT_LOOP_PAUSED',
        step: 'BOT_LOOP_PAUSED',
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: safeOneTimeReply, at: now }].slice(-24)
      });
      if (!lead.notifiedFounder) {
        const sent = await notifyFounderOnTelegram(lead, text, `EXTERNAL BOT DETECTED (${botCheck.reason}) — PAUSED`);
        if (sent) upsertLead(senderId, { notifiedFounder: true });
      }
      syncLeadToGoogleSheet(lead, `[External Bot ${botCheck.reason}]: ${trimmed.slice(0, 120)}`);
      return { ok: true, reply: safeOneTimeReply, external_bot_detected: true, bot_loop_paused: true, reason: botCheck.reason, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: 'BOT_LOOP_PAUSED', lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: [], lead };
    }

    // Explicit Change Language button/request
    if (CHANGE_LANG_REGEX.test(trimmed)) {
      const msg = `No problem at all! 😊 Which language would you prefer?\n\n1. English\n2. தமிழ் (Tamil)\n3. हिंदी (Hindi)\n4. മലയാളം (Malayalam)`;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        languageConfirmed: false,
        lastUserMessageAt: now,
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: msg, at: now }].slice(-24)
      });
      return { ok: true, reply: msg, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: LANG_BUTTONS, lead };
    }

    // Language button selection or explicit language request -> switch & remember without forcing website/software
    const langChoice = parseLanguageChoice(trimmed) || detectExplicitLanguageRequest(trimmed);
    const isPureLangSelection = Boolean(parseLanguageChoice(trimmed)) || (Boolean(langChoice) && trimmed.split(/\s+/).length <= 8 && !detectIndustry(trimmed));
    if (langChoice && isPureLangSelection) {
      if (existing?.department === 'cybersecurity_workshop') {
        const cyberAck = {
          en: `Awesome! 🛡️ Let's continue in English. Feel free to ask anything about the DataDrone 100-Day Qualys Cybersecurity Program ($150, 19 certifications, sandbox & work-experience letter) — or fill the form and reply 👍:\n${DATADRONE_WORKSHOP.formUrl}`,
          ta: `சூப்பர்! 🛡️ தமிழ்ல தொடரலாம்! DataDrone 100-Day Qualys Cybersecurity Program ($150, 19 certifications, sandbox & experience letter) பத்தி எந்தக் கேள்வி வேணாலும் கேளுங்க — அல்லது இந்த Form fill பண்ணி 👍 அனுப்புங்க:\n${DATADRONE_WORKSHOP.formUrl}`,
          hi: `बढ़िया! 🛡️ हिंदी में आगे बढ़ते हैं। DataDrone 100-Day Qualys Cybersecurity Program ($150, 19 certifications, sandbox & experience letter) के बारे में कुछ भी पूछें — या Form भरकर 👍 भेजें:\n${DATADRONE_WORKSHOP.formUrl}`,
          ml: `സൂപ്പർ! 🛡️ മലയാളത്തിൽ തുടരാം! DataDrone 100-Day Qualys Cybersecurity Program ($150, 19 certifications, sandbox & experience letter) സംബന്ധിച്ച ഏത് ചോദ്യവും ചോദിക്കൂ — അല്ലെങ്കിൽ Form പൂരിപ്പിച്ച് 👍 അയയ്ക്കൂ:\n${DATADRONE_WORKSHOP.formUrl}`
        };
        const reply = cyberAck[langChoice] || cyberAck.en;
        const lead = upsertLead(senderId, {
          username: username || existing?.username,
          language: langChoice,
          languageConfirmed: true,
          closed: false,
          lastUserMessageAt: now,
          history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-24)
        });
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply, topic: 'cybersecurity', department: 'cybersecurity_workshop', stage: lead.stage, lead_captured: Boolean(lead.formFilled), quick_replies: ['👍 Filled Form', 'Fee & Certs?'], lead };
      }
      const ackByLang = {
        en: `Perfect! 😊 What kind of business do you run, or what process are you looking to simplify? I can help you explore automation possibilities.`,
        hi: `बढ़िया! 😊 आपका बिज़नेस किस इंडस्ट्री का है, या आप कौन-सी प्रक्रिया को ऑटोमेट करना चाहते हैं? मैं आपके लिए सही automation समाधान सुझा सकता हूँ।`,
        ml: `സൂപ്പർ! 😊 നിങ്ങളുടെ ബിസിനസ്സ് ഏത് മേഖലയിലാണ്, അല്ലെങ്കിൽ ഏത് പ്രോസസ്സാണ് ഓട്ടോമേറ്റ് ചെയ്യേണ്ടത്? നമുക്ക് ഏറ്റവും അനുയോജ്യമായ automation വഴികൾ നോക്കാം.`,
        ta: `சூப்பர்! 😊 நீங்க எந்த மாதிரி பிசினஸ் பண்றீங்க, அல்லது எந்த வேலையை ஆட்டோமேட் பண்ணணும்னு நினைக்கிறீங்க? உங்க பிசினஸுக்கு ஏற்ற automation ideas-ஐ பார்க்கலாம்.`
      };
      const reply = ackByLang[langChoice] || ackByLang.en;
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        language: langChoice,
        languageConfirmed: true,
        closed: false,
        lastUserMessageAt: now,
        followUpCount: 0,
        stage: existing?.industryName ? existing.stage : 'NEW_CUSTOMER',
        history: [...(existing?.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-24)
      });
      const starterChips = langChoice === 'en' ? ['IG & WhatsApp Auto', 'Factory / Business', 'Retail / Services'] : [];
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.phoneOrWhatsapp), quick_replies: starterChips, lead };
    }

    // Bidirectional Department Routing: allow seamless switching between Cybersecurity Workshop & Business Automation!
    const wantsBusinessAutomation = existing?.department === 'cybersecurity_workshop'
      && !CYBER_TRIGGER_REGEX.test(trimmed)
      && (
        Boolean(detectIndustry(trimmed))
        || /(?:need\s*automation|want\s*automation|automate\b|business\s*automation|workflow|website|software|crm|whatsapp\s*bot|instagram\s*bot|for\s*my\s*(?:business|company|shop|store|factory)|ஆட்டோமேஷன்|பிசினஸ்|சாஃப்ட்வேர்|\bautomation\b)/i.test(trimmed)
      )
      && !/(workshop|qualys|datadrone|certificat|sandbox|experience\s*letter|fee|\$150)/i.test(trimmed);
    const wantsCyberWorkshop = CYBER_TRIGGER_REGEX.test(trimmed)
      && !/(?:for\s*my\s*(?:company|business|website|app)|pentest\s*my|audit\s*my)/i.test(trimmed);
    const isCyberTrack = wantsCyberWorkshop || (existing?.department === 'cybersecurity_workshop' && !wantsBusinessAutomation);

    if (isCyberTrack) {
      const cyberLang = detectExplicitLanguageRequest(trimmed) || (existing?.language && existing.language !== 'auto' ? existing.language : (detectLanguageFromText(trimmed) || 'en'));
      let lead = upsertLead(senderId, {
        username: username || existing?.username,
        topic: 'cybersecurity',
        department: 'cybersecurity_workshop',
        industryName: 'Cybersecurity Workshop (DataDrone × Qualys)',
        language: cyberLang,
        languageConfirmed: true,
        closed: false,
        lastUserMessageAt: now,
        followUpCount: 0,
        channel
      });

      if (CYBER_FORM_DONE_REGEX.test(trimmed)) {
        const doneByLang = {
          ta: `சூப்பர்! 👍 உங்கள் DataDrone Qualys Cybersecurity Program form submission-ஐ நாங்கள் பதிவு செய்துவிட்டோம்! மித்ரன் & DataDrone குழு விரைவில் அடுத்த step-க்கு உங்களைத் தொடர்பு கொள்வார்கள். 🛡️`,
          hi: `बढ़िया! 👍 आपका DataDrone Qualys Cybersecurity Program फॉर्म कन्फर्म हो गया है! Mithran और DataDrone टीम जल्द ही अगले स्टेप्स के लिए आपसे संपर्क करेंगे। 🛡️`,
          ml: `സൂപ്പർ! 👍 നിങ്ങളുടെ DataDrone Qualys Cybersecurity Program ഫോം ഞങ്ങൾ രേഖപ്പെടുത്തിയിട്ടുണ്ട്! അടുത്ത ഘട്ടത്തിനായി മിത്രനും DataDrone ടീമും ഉടൻ ബന്ധപ്പെടുന്നതാണ്. 🛡️`,
          en: `Awesome! 👍 We've recorded your DataDrone Qualys Cybersecurity Program form completion! Mithran and the DataDrone team will connect with you shortly for onboarding. 🛡️`
        };
        const reply = doneByLang[cyberLang] || doneByLang.en;
        const history = [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-24);
        lead = upsertLead(senderId, {
          formFilled: true,
          contactConsent: true,
          stage: 'FORM_COMPLETED',
          step: 'FORM_COMPLETED',
          closed: true,
          closedReason: 'form_submitted',
          painPoint: lead.painPoint || 'DataDrone Cybersecurity Workshop — Form Filled (👍)',
          tamilSummary: `🎓 DataDrone Cybersecurity Workshop (@${lead.username}): Google Form பூர்த்தி செய்து 👍 அனுப்பியுள்ளார்! உடனே onboarding-க்கு தொடர்பு கொள்ளவும்.`,
          history
        });
        const sent = await notifyFounderOnTelegram(lead, text, 'CYBERSECURITY WORKSHOP LEAD (FORM FILLED 👍)');
        if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply, topic: 'cybersecurity', department: 'cybersecurity_workshop', stage: 'FORM_COMPLETED', lead_captured: true, quick_replies: [], lead };
      }

      const cyberAi = await generateCyberWorkshopReply(lead, trimmed, cfg);
      const cleanCyberReply = stripMarkdownForIg(cyberAi.reply);
      const history = [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: cleanCyberReply, at: now }].slice(-24);
      lead = upsertLead(senderId, {
        painPoint: cyberAi.painPoint || lead.painPoint || trimmed.slice(0, 140),
        tamilSummary: cyberAi.tamilSummary || lead.tamilSummary,
        stage: 'WORKSHOP_GUIDANCE',
        step: 'WORKSHOP_GUIDANCE',
        suggestedSolutions: ['DataDrone 100-Day Vulnerability Management', '19 Qualys Global Certifications', 'Sandbox Demo & Experience Letter'],
        history
      });
      if ((channel === 'ig_dm' || channel === 'ig_comment') && !lead.notifiedCyberInquiry) {
        const sent = await notifyFounderOnTelegram(lead, text, 'CYBERSECURITY WORKSHOP INQUIRY');
        if (sent) lead = upsertLead(senderId, { notifiedCyberInquiry: true });
      }
      syncLeadToGoogleSheet(lead, text);
      return {
        ok: true,
        reply: cleanCyberReply,
        topic: 'cybersecurity',
        department: 'cybersecurity_workshop',
        industry: lead.industryName,
        doc_url: DATADRONE_WORKSHOP.formUrl,
        stage: lead.stage,
        tamilSummary: lead.tamilSummary,
        lead_captured: Boolean(lead.formFilled),
        quick_replies: ['👍 Filled Form', 'Fee & Certs?'],
        lead
      };
    }

    // First-time pure "Hi" / "Hello" greeting -> MANDATORY English-first welcome + 4 language options
    if ((!existing || (existing.history || []).length === 0) && PURE_GREETING_REGEX.test(trimmed)) {
      const lead = upsertLead(senderId, {
        username: username || existing?.username,
        language: 'en',
        languageConfirmed: false,
        closed: false,
        step: 'NEW_CUSTOMER',
        stage: 'NEW_CUSTOMER',
        lastUserMessageAt: now,
        followUpCount: 0,
        channel,
        history: [{ role: 'user', text, at: now }, { role: 'assistant', text: ENGLISH_FIRST_WELCOME, at: now }]
      });
      return { ok: true, reply: ENGLISH_FIRST_WELCOME, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: LANG_BUTTONS, lead };
    }

    // Active consultative turn — always remember full context
    // Rule 8: If user explicitly requested a language alongside a business question in this message, confirm that language immediately
    const explicitLangInMsg = detectExplicitLanguageRequest(trimmed);
    const effectiveLangConfirmed = Boolean(existing?.languageConfirmed || explicitLangInMsg);
    const effectiveLanguage = explicitLangInMsg || (existing?.language && existing.language !== 'auto' ? existing.language : 'en');

    const switchedFromCyber = existing?.department === 'cybersecurity_workshop';
    let lead = upsertLead(senderId, {
      username: username || existing?.username,
      department: 'automation_client',
      ...(switchedFromCyber ? {
        topic: 'general',
        industryId: null,
        industryName: null,
        suggestedSolutions: [],
        notifiedInquiry: false
      } : {}),
      language: effectiveLanguage,
      languageConfirmed: effectiveLangConfirmed,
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

    // First-time Human Handoff request -> acknowledge warmly, share Mithran's WhatsApp, notify Telegram, and pause AI going forward
    if (askedHuman) {
      const ourWaDisplay = formatFounderWhatsappDisplay(cfg.founderWhatsapp);
      const ourWaDigits = cfg.founderWhatsapp.replace(/[^0-9]/g, '');
      const handoffByLang = {
        ta: `நிச்சயமாக! மித்ரன் உங்களிடம் நேரடியாகப் பேசுவார். நான் இப்போது ஆட்டோமேட்டட் பதில்களை நிறுத்தி, உங்கள் விவரங்களை மித்ரனுக்கு அனுப்பிவிட்டேன்.\n\nநேரடியாகத் தொடர்பு கொள்ள: *${ourWaDisplay}* (https://wa.me/${ourWaDigits})`,
        hi: `बिल्कुल! Mithran आपसे सीधे बात करेंगे। मैंने अभी ऑटोमेटेड रिप्लाई रोक दिए हैं और आपकी जानकारी Mithran तक भेज दी है।\n\nसीधे संपर्क के लिए: *${ourWaDisplay}* (https://wa.me/${ourWaDigits})`,
        ml: `തീർച്ചയായും! മിത്രൻ നിങ്ങളോട് നേരിട്ട് സംസാരിക്കും. ഞാൻ ഇപ്പോൾ ഓട്ടോമേറ്റഡ് മറുപടികൾ നിർത്തി, നിങ്ങളുടെ വിവരങ്ങൾ മിത്രന് അയച്ചിട്ടുണ്ട്.\n\nനേരിട്ട് ബന്ധപ്പെടാൻ: *${ourWaDisplay}* (https://wa.me/${ourWaDigits})`,
        en: `Of course! I'm handing this over to Mithran personally and pausing automated replies here.\n\nYou can also message Mithran directly on WhatsApp anytime:\n*${ourWaDisplay}*\nhttps://wa.me/${ourWaDigits}`
      };
      const handoffReply = handoffByLang[effectiveLanguage] || handoffByLang.en;
      lead = upsertLead(senderId, {
        humanTakeover: true,
        stage: 'HUMAN_FOLLOWUP',
        step: 'HUMAN_FOLLOWUP',
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: handoffReply, at: now }].slice(-24)
      });
      if (!lead.notifiedFounder) {
        const sent = await notifyFounderOnTelegram(lead, text, 'HUMAN HANDOFF REQUESTED');
        if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
      }
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply: handoffReply, human_takeover_activated: true, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, tamilSummary: buildTamilOwnerSummary(lead), lead_captured: Boolean(lead.phoneOrWhatsapp || lead.email), quick_replies: [], lead };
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

    const nextStage = updatedPhone
      ? 'LEAD_CAPTURED'
      : ai.stage || lead.stage || 'REQUIREMENT_DISCOVERY';

    const finalReply = ai.reply;
    const history = [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: finalReply, at: now }].slice(-24);

    lead = upsertLead(senderId, {
      topic: nextTopic,
      industryId: detectedInd?.id || ai.industryId || lead.industryId,
      industryName: finalIndustryName,
      language: !effectiveLangConfirmed
        ? 'en'
        : (ai.language && ai.language !== 'auto' ? ai.language : (detectLanguageFromText(trimmed) || lead.language)),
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
      closed: Boolean(ai.closed),
      closedReason: ai.closed ? 'completed_by_user' : null,
      history
    });

    // Notify founder on Telegram ONLY once per WhatsApp capture, Email/Meet capture, Human Handoff, or Halfway Inquiry!
    if (updatedPhone && !lead.notifiedWhatsapp) {
      const sent = await notifyFounderOnTelegram(lead, text, 'NEW LEAD');
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true, notifiedWhatsapp: true });
    } else if (updatedEmail && !lead.notifiedEmail) {
      const sent = await notifyFounderOnTelegram(lead, text, 'NEW MEET / EMAIL LEAD');
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true, notifiedEmail: true });
    } else if ((askedHuman || lead.humanTakeover) && !lead.notifiedFounder) {
      const sent = await notifyFounderOnTelegram(lead, text, 'HUMAN HANDOFF REQUESTED');
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
    } else if (
      (channel === 'ig_dm' || channel === 'ig_comment') &&
      !updatedPhone &&
      !updatedEmail &&
      !lead.notifiedInquiry &&
      !lead.notifiedFounder &&
      (finalIndustryName || nextStage === 'SOLUTION_EXPLANATION' || nextStage === 'CONTACT_INVITATION')
    ) {
      const sent = await notifyFounderOnTelegram(lead, text, 'NEW INQUIRY (HALFWAY)');
      if (sent) lead = upsertLead(senderId, { notifiedInquiry: true });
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
    const opener = doc.dmOpener;
    const dmText = stripMarkdownForIg(
      topic === 'cybersecurity'
        ? `${opener}\n\nPrefer another language? Reply Tamil / Hindi / Malayalam anytime!`
        : `${opener}\n\nBefore we get started, which language would you prefer?\n\n1. English\n2. தமிழ் (Tamil)\n3. हिंदी (Hindi)\n4. മലയാളം (Malayalam)\n\nYou can simply reply with your preferred language.`
    ).slice(0, 920);

    let lead = upsertLead(senderId || `comment_${commentId || Date.now()}`, {
      username: username || 'ig_commenter',
      topic,
      department: topic === 'cybersecurity' ? 'cybersecurity_workshop' : 'automation_client',
      industryName: topic === 'cybersecurity' ? 'Cybersecurity Workshop (DataDrone × Qualys)' : null,
      docSent: true,
      language: 'en',
      languageConfirmed: false,
      stage: topic === 'cybersecurity' ? 'WORKSHOP_GUIDANCE' : 'NEW_CUSTOMER',
      step: topic === 'cybersecurity' ? 'WORKSHOP_GUIDANCE' : 'NEW_CUSTOMER',
      channel: 'ig_comment',
      history: [
        { role: 'user', text: `[Reel Comment]: ${commentText}`, at: new Date().toISOString() },
        { role: 'assistant', text: dmText, at: new Date().toISOString() }
      ]
    });
    if (topic === 'cybersecurity' && !lead.notifiedCyberInquiry) {
      const sent = await notifyFounderOnTelegram(lead, `[Comment]: ${commentText}`, 'CYBERSECURITY WORKSHOP INQUIRY');
      if (sent) lead = upsertLead(lead.senderId, { notifiedCyberInquiry: true });
    }
    syncLeadToGoogleSheet(lead, `[Reel Comment]: ${commentText}`);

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
      if (lead.closed || lead.formFilled || lead.phoneOrWhatsapp || lead.whatsappRefused || lead.humanTakeover || lead.botLoopPaused || lead.autoResponderDetected) continue;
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
        const nudge = lead.department === 'cybersecurity_workshop'
          ? `Hi! 🛡️ Quick reminder for the DataDrone 100-Day Qualys Cybersecurity Program ($150, 19 certifications & work-experience letter).\n\nFill the form here and reply 👍 once done:\n${DATADRONE_WORKSHOP.formUrl}`
          : `Hi! Just checking back in — if you have any questions about automating your ${lead.industryName || 'business'} workflow or want to explore options further, I'm right here! 😊`;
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
              const mid = msgEvt.message?.mid || '';
              if (msgEvt.message?.is_echo) {
                if (mid && isRecentBotMid(mid)) continue;
                const recipientId = msgEvt.recipient?.id;
                const echoText = msgEvt.message?.text || '';
                if (recipientId && echoText && recipientId !== cfg.igAccountId) {
                  recordManualOutbound(recipientId, echoText);
                  pushTrace({ kind: 'ig_manual_echo', recipientId });
                }
                continue;
              }
              const senderId = msgEvt.sender?.id;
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
            geminiLastStatus: lastGeminiStatus,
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

  function getLeads() {
    return readLeadsDb(leadsPath).leads || [];
  }

  function getLeadByIdOrUsername(ref = '') {
    const clean = String(ref || '').trim().replace(/^@/, '').toLowerCase();
    if (!clean) return null;
    const leads = getLeads();
    return leads.find((l) => String(l.senderId).toLowerCase() === clean)
      || leads.find((l) => String(l.username || '').replace(/^@/, '').toLowerCase() === clean)
      || leads.find((l) => String(l.name || '').toLowerCase().includes(clean))
      || null;
  }

  function isWithinMeta24h(lead, nowMs = Date.now()) {
    if (lead?.recoveredFromTelegram && !lead?.lastUserMessageAt) return true;
    const lastMs = Date.parse(lead?.lastUserMessageAt || lead?.createdAt || 0);
    if (!lastMs) return false;
    return nowMs - lastMs <= 24 * 60 * 60 * 1000;
  }

  function buildPersonalizedFollowUpText(lead) {
    if (lead?.department === 'cybersecurity_workshop') {
      return `Hi! 🛡️ Following up on the DataDrone — Qualys Certified Cybersecurity Expert (100-Day Program) ($150 all-inclusive, 19 Qualys certifications & work-experience letter).\n\nPlease complete the registration form and reply 👍 once submitted:\n${DATADRONE_WORKSHOP.formUrl}`;
    }
    const lang = lead?.language || 'en';
    const biz = lead?.industryName || 'business';
    const byLang = {
      ta: `வணக்கம்! 😊 முன்னாடி நாம உங்க ${biz} ஆட்டோமேஷன் பத்தி பேசினோம். இப்போது தொடர விருப்பம் இருந்தால் அல்லது ஏதேனும் சந்தேகம் இருந்தால் இங்கே மெசேஜ் பண்ணலாம்!`,
      hi: `नमस्ते! 😊 पहले हमने आपके ${biz} ऑटोमेशन के बारे में बात की थी। अगर आप अभी आगे बढ़ना चाहते हैं या कोई सवाल है, तो यहीं बताएं!`,
      ml: `നമസ്കാരം! 😊 നേരത്തെ നമ്മൾ നിങ്ങളുടെ ${biz} ഓട്ടോമേഷനെക്കുറിച്ച് സംസാരിച്ചിരുന്നു. ഇപ്പോൾ തുടരാൻ താല്പര്യമുണ്ടെങ്കിൽ ഇവിടെ മെസ്സേജ് ചെയ്യാവുന്നതാണ്!`,
      en: `Hi! 😊 Following up on our earlier chat about automating your ${biz} workflow. Whenever you're ready to continue or have a quick question, just reply right here!`
    };
    return byLang[lang] || byLang.en;
  }

  async function sendManualDynamoDm(senderId, messageText, { tag = 'dynamo_manual', markFollowUp = false, dryRun = false } = {}) {
    const cfg = getConfig();
    const lead = getLeadByIdOrUsername(senderId);
    if (!lead) return { ok: false, error: 'Lead not found' };
    const cleanMsg = String(messageText || '').trim();
    if (!cleanMsg) return { ok: false, error: 'Empty message text' };

    const within24h = isWithinMeta24h(lead);
    const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';
    const now = new Date().toISOString();

    let graphRes = null;
    if (!dryRun) {
      if (!within24h && !lead.recoveredFromTelegram && cfg.igAccessToken) {
        return {
          ok: false,
          expired24h: true,
          senderId: lead.senderId,
          username: lead.username,
          waLaunch: buildWaLaunchUrl(lead),
          error: 'Outside Meta 24-hour IG messaging window'
        };
      }
      graphRes = await sendIgDmWithButtons(accountPath, lead.senderId, cleanMsg, []);
      if (graphRes?.error) {
        return {
          ok: false,
          senderId: lead.senderId,
          username: lead.username,
          waLaunch: buildWaLaunchUrl(lead),
          error: graphRes.error.message || 'Meta Graph API send failed'
        };
      }
    }

    // Notice: manual Dynamo DM does NOT disable automation (humanTakeover stays untouched!).
    const updated = upsertLead(lead.senderId, {
      followUpCount: markFollowUp ? Number(lead.followUpCount || 0) + 1 : lead.followUpCount,
      lastFollowUpAt: markFollowUp ? now : lead.lastFollowUpAt,
      followUpSelected: markFollowUp ? false : lead.followUpSelected,
      history: [...(lead.history || []), { role: 'assistant', text: cleanMsg, at: now, source: tag }].slice(-24)
    });
    syncLeadToGoogleSheet(updated, `[Dynamo Manual]: ${cleanMsg.slice(0, 120)}`);
    pushTrace({ kind: tag, senderId: lead.senderId, stage: updated.stage, graphStatus: graphRes?.status || (dryRun ? 'dryRun' : 200), graphError: null });

    return { ok: true, senderId: lead.senderId, username: lead.username, graphRes, lead: updated };
  }

  return {
    handleRequest,
    getLeads,
    getLeadByIdOrUsername,
    upsertLead,
    isWithinMeta24h,
    buildPersonalizedFollowUpText,
    sendManualDynamoDm,
    buildWaLaunchUrl,
    syncLeadToGoogleSheet,
    hydrateFromGoogleSheet,
    getConfig,
    pushTrace
  };
}
