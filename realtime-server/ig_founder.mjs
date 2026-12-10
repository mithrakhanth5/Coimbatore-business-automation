import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { INDUSTRY_KB, detectIndustry, getIndustryById } from './industry_kb.mjs';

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
      founderEmail: (process.env.FOUNDER_EMAIL || 's.mithrakhanth@gmail.com').trim(),
      googleSheetWebhookUrl: (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim(),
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
        industryId: patch.industryId || null,
        industryName: patch.industryName || null,
        language: 'auto',
        step: 'lang_select',
        closed: false,
        closedReason: null,
        lastUserMessageAt: now,
        followUpCount: 0,
        lastFollowUpAt: null,
        painPoint: null,
        monthlyScale: null,
        phoneOrWhatsapp: null,
        email: null,
        preferredDateTime: null,
        meetRequested: false,
        docSent: false,
        stage: 'discovering',
        notifiedFounder: false,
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

  const LANG_BUTTONS = ['1. English', '2. Hindi', '3. Malayalam', '4. Tamil', 'Reset Chat'];
  const MEET_BUTTONS = ['Yes, Book Meet', 'No, WhatsApp Only', 'Change Language'];
  const LANG_NAMES = { en: 'English', hi: 'Hindi', ml: 'Malayalam', ta: 'Tamil' };
  const RESTART_REGEX = /^(hi|hello|hey|restart|reset|reset chat|start|start over|new|menu|vanakkam|namaskaram|namaste)$/i;
  const CHANGE_LANG_REGEX = /(change\s*lang|switch\s*lang|other\s*lang|different\s*lang|wrong\s*lang|lang(?:uage)?\s*(?:change|reset|switch|select|option)|reset\s*(?:chat|lang)|restart|start\s*over|speak\s+(?:tamil|hindi|malayalam|english)|talk\s+in\s+(?:tamil|hindi|malayalam|english)|மொழி|भाषा|ഭാഷ)/i;
  const SIX_HOURS_MS = 6 * 60 * 60 * 1000;
  const THREE_DAYS_MS = 72 * 60 * 60 * 1000;
  const MAX_FOLLOW_UPS = 12;

  function parseLanguageChoice(text = '') {
    const t = String(text).trim().toLowerCase();
    if (/^(1|1\.|1\.)/.test(t) || /\b(english|eng|en)\b/.test(t)) return 'en';
    if (/^(2|2\.)/.test(t) || /(hindi|हिन्दी|हिंदी)/.test(t)) return 'hi';
    if (/^(3|3\.)/.test(t) || /(malayalam|മലയാളം)/.test(t)) return 'ml';
    if (/^(4|4\.)/.test(t) || /(tamil|தமிழ்)/.test(t)) return 'ta';
    return null;
  }

  function localizedStrings(lang = 'en', founderEmail = 's.mithrakhanth@gmail.com') {
    const map = {
      en: {
        welcome: `Hey friend! 😊 Welcome to Mithran Automations.\n\nWhich language are you comfortable in?\n1️⃣ English\n2️⃣ Hindi\n3️⃣ Malayalam\n4️⃣ Tamil`,
        industryAsk: `Awesome, let's chat in English! 😊\n\nTell me two quick things, friend:\n• What business or industry do you run?\n• What daily task do you want to automate?`,
        meetAskEmail: `Awesome, let's set up your 15-min Google Meet! 🙌\n\nPlease reply with:\n1. Your preferred Date & Time (e.g. Tomorrow 4 PM)\n2. Your Email ID (for the Meet invite)\n3. Your WhatsApp number (if not shared yet)`,
        meetAskTimeOnly: (email) => `Got your Email (${email})! 📧\n\nWhich Date & Time works best for our 15-min Google Meet?\n(e.g. Tomorrow 11 AM, Tomorrow 4 PM, or Flexible)`,
        meetAskEmailOnly: (dt) => `Noted your time (${dt})! 📅\n\nNow type your Email ID so Mithran (${founderEmail}) can send the Google Meet invite!`,
        closedMeet: (email, dt) => `All set, friend! 🎉\n\n📧 Email: ${email}\n📅 Time: ${dt || 'Flexible (Mithran will confirm)'}\n\nMithran (${founderEmail}) will send your 15-min Google Meet invite and connect on WhatsApp shortly.\n\nClosing this chat for now — tap "Reset Chat" anytime! 😊`,
        askWaOnly: `No problem at all, friend! 👍\n\nYou don't need a Meet — we can handle your automation services directly on WhatsApp.\n📱 Please drop your WhatsApp number here so Mithran can message you!`,
        closedNoMeet: (wa) => `Confirmed, friend! 👍\n\n📱 WhatsApp: ${wa}\n\nMithran will connect with you directly on WhatsApp to get your automation services started.\n\nClosing this chat for now — tap "Reset Chat" anytime! 😊`,
        alreadyClosed: `We're all wrapped up here, friend! 😊\n\nWhenever you want to start a fresh chat, tap "Reset Chat" below.`,
        followUp: (step) => step === 'lang_select'
          ? `Hey friend! 😊 Just checking in — pick a language whenever you're ready:\n1️⃣ English  2️⃣ Hindi  3️⃣ Malayalam  4️⃣ Tamil`
          : `Hey friend! 👋 Just checking in — share your industry or WhatsApp number whenever you're free, and we'll help simplify your daily work!`,
        followUpTimeout: `Hey friend, looks like you're busy right now so I'll close this chat for now! 😊\n\nType "Restart" anytime you want to pick back up.`
      },
      hi: {
        welcome: `नमस्ते दोस्त! 😊 Mithran Automations में आपका स्वागत है।\n\nआप किस भाषा में बात करना पसंद करेंगे?\n1️⃣ English\n2️⃣ Hindi\n3️⃣ Malayalam\n4️⃣ Tamil`,
        industryAsk: `बढ़िया दोस्त, हम हिंदी में बात करते हैं! 😊\n\nबस 2 बातें बताइए:\n• आपका बिजनेस किस इंडस्ट्री का है?\n• आप रोज़ का कौन-सा काम ऑटोमेट करना चाहते हैं?`,
        meetAskEmail: `बहुत बढ़िया दोस्त! 🙌 Mithran (${founderEmail}) के साथ 15 मिनट की Google Meet सेट करते हैं।\n\nकृपया यहाँ लिखें:\n1. आपकी सुविधा के अनुसार तारीख और समय (जैसे कल शाम 4 बजे)\n2. आपकी सही Email ID (Meet इनवाइट के लिए)\n3. आपका WhatsApp नंबर (अगर अभी नहीं दिया है)`,
        meetAskTimeOnly: (email) => `आपकी Email (${email}) मिल गई! 📧\n\n15 मिनट की Google Meet के लिए कौन-सी तारीख और समय ठीक रहेगा? (जैसे कल सुबह 11 बजे या शाम 4 बजे)`,
        meetAskEmailOnly: (dt) => `समय नोट कर लिया (${dt})! 📅\n\nअब अपनी Email ID लिख दें ताकि Mithran (${founderEmail}) Meet का इनवाइट भेज सकें!`,
        closedMeet: (email, dt) => `सब पक्का दोस्त! 🎉\n\n📧 Email: ${email}\n📅 समय: ${dt || 'Flexible'}\n\nMithran (${founderEmail}) जल्द ही Google Meet लिंक भेजेंगे और WhatsApp पर बात करेंगे।\n\nअभी यह चैट बंद कर रहा हूँ — दोबारा शुरू करने के लिए "Reset Chat" दबाएं! 😊`,
        askWaOnly: `कोई बात नहीं दोस्त! 👍\n\nMeet की ज़रूरत नहीं — आप हमारी सभी ऑटोमेशन सेवाएं सीधे WhatsApp पर ले सकते हैं।\n📱 कृपया अपना WhatsApp नंबर यहाँ लिखें ताकि Mithran आपसे बात कर सकें!`,
        closedNoMeet: (wa) => `पक्का दोस्त! 👍\n\n📱 WhatsApp: ${wa}\n\nMithran सीधे आपके WhatsApp पर जुड़कर आपकी ऑटोमेशन सेवा शुरू करेंगे।\n\nअभी चैट बंद कर रहा हूँ — कभी भी दोबारा बात करने के लिए "Reset Chat" दबाएं! 😊`,
        alreadyClosed: `हमारी बात पूरी हो चुकी है दोस्त! 😊\n\nनई चैट के लिए नीचे "Reset Chat" दबाएं।`,
        followUp: (step) => step === 'lang_select'
          ? `नमस्ते दोस्त! 😊 अपनी भाषा चुनें:\n1️⃣ English  2️⃣ Hindi  3️⃣ Malayalam  4️⃣ Tamil`
          : `नमस्ते दोस्त! 👋 जब भी समय मिले अपना बिजनेस और WhatsApp नंबर बताएं, हम मदद के लिए तैयार हैं!`,
        followUpTimeout: `दोस्त, लगता है आप अभी व्यस्त हैं, इसलिए अभी चैट बंद कर रहा हूँ। 😊\n\nजब भी समय मिले "Restart" लिखकर वापस आएं!`
      },
      ml: {
        welcome: `ഹായ് സുഹൃത്തേ! 😊 Mithran Automations-ലേക്ക് സ്വാഗതം.\n\nഏത് ഭാഷയിലാണ് സംസാരിക്കാൻ ഇഷ്ടം?\n1️⃣ English\n2️⃣ Hindi\n3️⃣ Malayalam\n4️⃣ Tamil`,
        industryAsk: `സൂപ്പർ സുഹൃത്തേ, നമുക്ക് മലയാളത്തിൽ സംസാരിക്കാം! 😊\n\nരണ്ട് ചെറിയ കാര്യങ്ങൾ പറയൂ:\n• നിങ്ങളുടെ ബിസിനസ്സ് ഏത് മേഖലയിലാണ്?\n• ദിവസവും എന്ത് വർക്കാണ് ഓട്ടോമേറ്റ് ചെയ്യേണ്ടത്?`,
        meetAskEmail: `അടിപൊളി സുഹൃത്തേ! 🙌 മിത്രനുമായി (${founderEmail}) 15 മിനിറ്റ് Google Meet സെറ്റ് ചെയ്യാം.\n\nദയവായി ഇവ അയക്കൂ:\n1. നിങ്ങൾക്ക് സൗകര്യപ്രദമായ തീയതിയും സമയവും (ഉദാ: നാളെ 4 PM)\n2. നിങ്ങളുടെ Email ID (Meet ഇൻവൈറ്റ് അയക്കാൻ)\n3. WhatsApp നമ്പർ (തന്നിട്ടില്ലെങ്കിൽ)`,
        meetAskTimeOnly: (email) => `Email (${email}) കിട്ടി! 📧\n\n15 മിനിറ്റ് Google Meet-ന് നിങ്ങൾക്ക് സൗകര്യമുള്ള തീയതിയും സമയവും ഏതാണ്?`,
        meetAskEmailOnly: (dt) => `സമയം നോട്ട് ചെയ്തു (${dt})! 📅\n\nഇനി Email ID കൂടി അയക്കൂ — മിത്രൻ (${founderEmail}) ഉടൻ Meet ഇൻവൈറ്റ് അയക്കും!`,
        closedMeet: (email, dt) => `എല്ലാം സെറ്റ് സുഹൃത്തേ! 🎉\n\n📧 Email: ${email}\n📅 സമയം: ${dt || 'Flexible'}\n\nമിത്രൻ (${founderEmail}) ഉടൻ Google Meet ഇൻവൈറ്റും WhatsApp മെസ്സേജും അയക്കും.\n\nതൽക്കാലം ചാറ്റ് ക്ലോസ് ചെയ്യുന്നു — വീണ്ടും തുടങ്ങാൻ "Reset Chat" ടാപ്പ് ചെയ്യൂ! 😊`,
        askWaOnly: `ഒരു കുഴപ്പവുമില്ല സുഹൃത്തേ! 👍\n\nMeet ഇല്ലാതെ തന്നെ നിങ്ങൾക്ക് എല്ലാ ഓട്ടോമേഷൻ സർവീസുകളും WhatsApp വഴി ലഭിക്കും.\n📱 മിത്രന് ബന്ധപ്പെടാൻ നിങ്ങളുടെ WhatsApp നമ്പർ ഇവിടെ അയക്കൂ!`,
        closedNoMeet: (wa) => `കൺഫേംഡ് സുഹൃത്തേ! 👍\n\n📱 WhatsApp: ${wa}\n\nമിത്രൻ നേരിട്ട് WhatsApp-ൽ ബന്ധപ്പെട്ട് സർവീസ് സ്റ്റാർട്ട് ചെയ്യും.\n\nതൽക്കാലം ചാറ്റ് ക്ലോസ് ചെയ്യുന്നു — വീണ്ടും സംസാരിക്കാൻ "Reset Chat" ടാപ്പ് ചെയ്യൂ! 😊`,
        alreadyClosed: `നമ്മുടെ സംസാരം പൂർത്തിയായി സുഹൃത്തേ! 😊\n\nപുതിയ ചാറ്റിനായി "Reset Chat" ടാപ്പ് ചെയ്യൂ.`,
        followUp: (step) => step === 'lang_select'
          ? `ഹായ് സുഹൃത്തേ! 😊 ഭാഷ തിരഞ്ഞെടുക്കൂ:\n1️⃣ English  2️⃣ Hindi  3️⃣ Malayalam  4️⃣ Tamil`
          : `ഹായ് സുഹൃത്തേ! 👋 ഫ്രീ ആകുമ്പോൾ ബിസിനസ്സും WhatsApp നമ്പറും ഷെയർ ചെയ്യൂ!`,
        followUpTimeout: `സുഹൃത്തേ, ഇപ്പോൾ തിരക്കിലാണെന്ന് തോന്നുന്നു, അതിനാൽ ഈ ചാറ്റ് ക്ലോസ് ചെയ്യുന്നു. 😊\n\nഎപ്പോൾ വേണമെങ്കിലും "Restart" അയക്കൂ!`
      },
      ta: {
        welcome: `ஹாய் நண்பா! 😊 Mithran Automations-க்கு வாங்க.\n\nஉங்களுக்கு எந்த மொழி வசதியா இருக்கும்?\n1️⃣ English\n2️⃣ Hindi\n3️⃣ Malayalam\n4️⃣ Tamil`,
        industryAsk: `சூப்பர் நண்பா, தமிழ்லயே பேசலாம்! 😊\n\nசின்னதா 2 விஷயம் சொல்லுங்க:\n• நீங்க எந்த பிசினஸ் பண்றீங்க?\n• தினமும் எந்த வேலையை ஆட்டோமேட் பண்ண நினைக்கிறீங்க?`,
        meetAskEmail: `சூப்பர் நண்பா! 🙌 மித்ரனோட (${founderEmail}) ஒரு சின்ன 15 நிமிஷம் Google Meet பிக்ஸ் பண்ணலாம்.\n\nதயவுசெய்து இங்கே அனுப்புங்க:\n1. உங்களுக்கு வசதியான தேதி & நேரம் (உதா: நாளை மாலை 4 PM)\n2. உங்க Email ID (Meet இன்வைட் அனுப்ப)\n3. WhatsApp நம்பர் (இன்னும் தரலைன்னா)`,
        meetAskTimeOnly: (email) => `உங்க Email (${email}) கிடைச்சது! 📧\n\n15 நிமிஷம் Google Meet-க்கு உங்களுக்கு எந்த தேதி & நேரம் வசதியா இருக்கும்?`,
        meetAskEmailOnly: (dt) => `நேரம் நோட் பண்ணிட்டேன் (${dt})! 📅\n\nஇப்போ உங்க Email ID-யை அனுப்புங்க — மித்ரன் (${founderEmail}) Meet இன்வைட் அனுப்புவார்!`,
        closedMeet: (email, dt) => `எல்லாம் செட் நண்பா! 🎉\n\n📧 Email: ${email}\n📅 நேரம்: ${dt || 'Flexible'}\n\nமித்ரன் (${founderEmail}) சீக்கிரமே Google Meet இன்வைட் அனுப்பி WhatsApp-லயும் பேசுவார்.\n\nஇப்போ இந்த சாட்டை முடிக்கிறேன் — திரும்ப பேச "Reset Chat" தட்டுங்க! 😊`,
        askWaOnly: `ஒரு பிரச்சனையும் இல்ல நண்பா! 👍\n\nMeet இல்லாமலே உங்களுக்கு தேவையான ஆட்டோமேஷன் சர்வீஸ் எல்லாமே WhatsApp வழியா கிடைக்கும்.\n📱 மித்ரன் நேரடியா பேச உங்க WhatsApp நம்பரை இங்க அனுப்புங்க!`,
        closedNoMeet: (wa) => `கன்ஃபார்ம் நண்பா! 👍\n\n📱 WhatsApp: ${wa}\n\nமித்ரன் நேரடியா உங்க WhatsApp நம்பருக்கு மெசேஜ் பண்ணி சர்வீஸை ஸ்டார்ட் பண்ணுவார்.\n\nஇப்போ சாட்டை முடிக்கிறேன் — திரும்ப பேச "Reset Chat" தட்டுங்க! 😊`,
        alreadyClosed: `நம்ம பேச்சு முடிஞ்சது நண்பா! 😊\n\nபுதுசா ஆரம்பிக்க கீழே உள்ள "Reset Chat" தட்டுங்க.`,
        followUp: (step) => step === 'lang_select'
          ? `ஹாய் நண்பா! 😊 உங்களுக்கு வசதியான மொழியை தேர்ந்தெடுங்க:\n1️⃣ English  2️⃣ Hindi  3️⃣ Malayalam  4️⃣ Tamil`
          : `ஹாய் நண்பா! 👋 ஃப்ரீ ஆகுறப்போ உங்க பிசினஸ் & WhatsApp நம்பரை அனுப்புங்க, நாம ஈஸியா செட் பண்ணிடலாம்!`,
        followUpTimeout: `நண்பா, இப்போ பிஸியா இருக்கீங்க போல — அதனால சாட்டை இப்போ க்ளோஸ் பண்றேன். 😊\n\nஎப்ப வேணாலும் "Restart" அனுப்பி திரும்ப வரலாம்!`
      }
    };
    return map[lang] || map.en;
  }

  async function syncLeadToGoogleSheet(lead, latestMessage = '') {
    const cfg = getConfig();
    if (!cfg.googleSheetWebhookUrl) return false;
    try {
      const res = await fetch(cfg.googleSheetWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updatedAt: lead.updatedAt,
          senderId: lead.senderId,
          username: lead.username,
          name: lead.name,
          businessName: lead.businessName,
          industryName: lead.industryName,
          topic: lead.topic,
          city: lead.city,
          painPoint: lead.painPoint,
          monthlyScale: lead.monthlyScale,
          phoneOrWhatsapp: lead.phoneOrWhatsapp,
          email: lead.email,
          preferredDateTime: lead.preferredDateTime,
          meetRequested: lead.meetRequested,
          stage: lead.stage,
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

  async function notifyFounderOnTelegram(lead, latestMessage) {
    const cfg = getConfig();
    if (!cfg.founderTelegramChatId) return false;
    const summary = [
      `🔥 *New Instagram Lead — Mithran Automations*`,
      `• *Client:* ${lead.name || lead.username} (@${lead.username})`,
      `• *Company:* ${lead.businessName || 'Pending'} (${lead.city || 'City TBD'})`,
      `• *Industry:* ${lead.industryName || (DOC_CATALOG[lead.topic] || DOC_CATALOG.general).title}`,
      `• *Pain Point:* ${lead.painPoint || 'Exploring workflow'}`,
      `• *WhatsApp / Phone:* ${lead.phoneOrWhatsapp || 'Pending'}`,
      `• *Email ID (Google Meet):* ${lead.email || 'Pending'}`,
      `• *Preferred Date/Time:* ${lead.preferredDateTime || 'Flexible / TBD'}`,
      `• *15-min Sync:* ${lead.meetRequested ? `READY (Invite from ${cfg.founderEmail})` : 'WhatsApp Only'}`,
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

  async function generateFounderReply(lead, userText, docUrl) {
    const cfg = getConfig();
    const doc = DOC_CATALOG[lead.topic] || DOC_CATALOG.general;
    const ind = getIndustryById(lead.industryId) || detectIndustry(userText, lead.industryName || '');
    const historyText = (lead.history || [])
      .slice(-8)
      .map((m) => `${m.role === 'user' ? 'Client' : 'Mithran (Founder)'}: ${m.text}`)
      .join('\n');

    const industryContext = ind
      ? [
          `Matched Industry Playbook: ${ind.name} (${ind.scale})`,
          `- Common Pains: ${ind.pains.join('; ')}`,
          `- End-to-End Workflows: ${ind.workflow.join(' -> ')}`,
          `- Smart Discovery Questions: ${ind.questions.join(' | ')}`,
          `- 15-min Google Meet Pitch: ${ind.meetHook}`
        ].join('\n')
      : `Supported Industries (17 total): ${INDUSTRY_KB.map((x) => x.name).join(', ')}.`;

    const langLabel = LANG_NAMES[lead.language] || 'English';
    const prompt = [
      `You are Mithran's friendly automation buddy on Instagram DM (Mithran Automations, Coimbatore; founder email: ${cfg.founderEmail}).`,
      `CRITICAL TONE & LANGUAGE: Talk like a warm, helpful human friend! Strictly reply in ${langLabel} (${lead.language === 'hi' ? 'Hindi Devanagari/Hinglish' : lead.language === 'ml' ? 'natural Malayalam' : lead.language === 'ta' ? 'natural friendly Tamil' : 'friendly clear English'}).`,
      `Conversation State Machine (current step: ${lead.step}):`,
      `1. If step is "industry_ask" or industry/expectation is unclear: warmly ask what industry/business they run and what manual pain they expect to solve.`,
      `2. Once you know their industry & expectation: give 1-2 short, practical automation ideas tailored to their industry, then ask them to leave their WhatsApp number so Mithran can reach out, AND warmly pitch a quick 15-min Google Meet sync (ask them to tap Yes or No).`,
      `3. Never invent fixed pricing or fake client metrics. Keep replies short (2-4 friendly sentences max) with zero unsolicited URLs (includeDoc: false).`,
      ``,
      industryContext,
      ``,
      `Known lead profile:`,
      `- Username: @${lead.username}`,
      `- Language Chosen: ${langLabel}`,
      `- Name: ${lead.name || 'unknown'}`,
      `- Company: ${lead.businessName || 'unknown'}`,
      `- Industry: ${lead.industryName || ind?.name || lead.topic}`,
      `- City: ${lead.city || 'unknown'}`,
      `- Pain/Expectation: ${lead.painPoint || 'unknown'}`,
      `- WhatsApp: ${lead.phoneOrWhatsapp || 'unknown'}`,
      `- Email ID: ${lead.email || 'unknown'}`,
      ``,
      `Recent conversation:`,
      historyText || '(Start of conversation)',
      `Latest Client DM: """${userText}"""`,
      ``,
      `Respond ONLY with valid JSON:`,
      `{`,
      `  "reply": "string (friendly buddy DM reply strictly in ${langLabel})",`,
      `  "language": "${lead.language === 'auto' ? 'en' : lead.language}",`,
      `  "topic": "tea|jewellery|mandi|general",`,
      `  "industryId": "${ind?.id || lead.industryId || ''}",`,
      `  "includeDoc": false,`,
      `  "extracted": {`,
      `    "name": "string or null",`,
      `    "businessName": "string or null",`,
      `    "city": "string or null",`,
      `    "painPoint": "string or null",`,
      `    "monthlyScale": "string or null",`,
      `    "phoneOrWhatsapp": "string or null",`,
      `    "email": "string or null",`,
      `    "meetRequested": true|false`,
      `  },`,
      `  "readyToNotifyFounder": true|false`,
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

    // Localized buddy fallback (works in EN, HI, ML, TA even during Gemini spikes)
    const phoneMatch = userText.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    const emailMatch = userText.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const l = lead.language && LANG_NAMES[lead.language] ? lead.language : 'en';
    const ideaIntro = {
      en: ind ? `Got it, friend! For ${ind.name}, here's a quick automation idea:\n⚡ ${ind.workflow[0]}\n⚡ ${ind.workflow[1] || 'Instant status updates'}` : `Got it, friend! Here's how we can help:\n⚡ Auto-reply to IG & WhatsApp inquiries\n⚡ Organize daily orders with zero manual chasing`,
      hi: ind ? `समझ गया दोस्त! ${ind.name} के लिए एक बढ़िया आइडिया:\n⚡ ${ind.workflow[0]}\n⚡ रोज़ के फॉलो-अप और अलर्ट ऑटोमेटिक` : `समझ गया दोस्त! हम यह ऑटोमेट कर सकते हैं:\n⚡ WhatsApp/Instagram के तुरंत जवाब\n⚡ ऑर्डर और फॉलो-अप का आसान सिस्टम`,
      ml: ind ? `മനസ്സിലായി സുഹൃത്തേ! ${ind.name}-ന് ഒരു അടിപൊളി ഐഡിയ:\n⚡ ${ind.workflow[0]}\n⚡ ഡെയ്ലി അപ്‌ഡേറ്റുകൾ ഓട്ടോമാറ്റിക് ആയി ലഭിക്കും` : `മനസ്സിലായി സുഹൃത്തേ! നമുക്ക് ഇവ ഓട്ടോമേറ്റ് ചെയ്യാം:\n⚡ WhatsApp/Instagram എൻക്വയറികൾക്ക് ഉടൻ മറുപടി\n⚡ ഡെയ്ലി വർക്കും ഓർഡർ ട്രാക്കിംഗും`,
      ta: ind ? `சூப்பர் நண்பா! ${ind.name}-க்கு ஒரு சின்ன ஆட்டோமேஷன் ஐடியா:\n⚡ ${ind.workflow[0]}\n⚡ தினசரி அப்டேட் & அலர்ட்ஸ் ஆட்டோமேட்டிக்கா போகும்` : `புரிஞ்சுது நண்பா! இதை நாம ஈஸியா ஆட்டோமேட் பண்ணலாம்:\n⚡ WhatsApp/Instagram மெசேஜ்களுக்கு உடனடி பதில்\n⚡ தினசரி ஆர்டர் & ஃபாலோ-அப் ட்ராக்கிங்`
    };
    const askWaAndMeet = {
      en: `Next step:\n📱 Drop your WhatsApp number so Mithran can message you directly.\n📅 Want a quick 15-min Google Meet? (We'll ask your convenient Date & Time!)`,
      hi: `अगला कदम:\n📱 अपना WhatsApp नंबर यहाँ लिखें ताकि Mithran सीधे बात कर सकें।\n📅 क्या 15 मिनट की Google Meet रखें? (अपनी सुविधा का समय बता सकते हैं!)`,
      ml: `അടുത്ത സ്റ്റെപ്പ്:\n📱 മിത്രന് ബന്ധപ്പെടാൻ നിങ്ങളുടെ WhatsApp നമ്പർ അയക്കൂ.\n📅 15 മിനിറ്റ് Google Meet വേണോ? (നിങ്ങൾക്ക് സൗകര്യമുള്ള സമയത്ത് വെക്കാം!)`,
      ta: `அடுத்த ஸ்டெப்:\n📱 மித்ரன் நேரடியா பேச உங்க WhatsApp நம்பரை அனுப்புங்க.\n📅 15 நிமிஷம் Google Meet போடலாமா? (உங்களுக்கு வசதியான நேரத்தில் வெக்கலாம்!)`
    };

    const reply = `${ideaIntro[l]}\n\n${askWaAndMeet[l]}`;
    return {
      reply,
      language: l,
      topic: ind?.docTopic || lead.topic,
      industryId: ind?.id || lead.industryId || null,
      includeDoc: false,
      extracted: {
        name: null,
        businessName: null,
        city: null,
        painPoint: lead.painPoint || userText.slice(0, 120),
        monthlyScale: null,
        phoneOrWhatsapp: phoneMatch ? phoneMatch[0] : null,
        email: emailMatch ? emailMatch[0] : null,
        meetRequested: false
      },
      readyToNotifyFounder: Boolean(phoneMatch)
    };
  }

  async function processFounderDM({ senderId, username, text, baseUrl, topicHint = '', channel = 'ig_dm' }) {
    const cfg = getConfig();
    const now = new Date().toISOString();
    const existing = readLeadsDb(leadsPath).leads.find((l) => l.senderId === String(senderId));
    const trimmed = String(text || '').trim();

    // Handle closed conversations: stay closed unless user explicitly restarts or asks to change language
    if (existing?.closed) {
      if (RESTART_REGEX.test(trimmed) || CHANGE_LANG_REGEX.test(trimmed)) {
        const welcome = `Hey friend! 😊 Happy to reset! Pick the language you're most comfortable in:\n\n1. English\n2. Hindi\n3. Malayalam\n4. Tamil`;
        const lead = upsertLead(senderId, {
          closed: false,
          closedReason: null,
          step: 'lang_select',
          stage: 'discovering',
          language: 'auto',
          followUpCount: 0,
          lastFollowUpAt: null,
          lastUserMessageAt: now,
          history: [...(existing.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: welcome, at: now }].slice(-20)
        });
        return { ok: true, reply: welcome, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: LANG_BUTTONS, lead };
      }
      const l = existing.language && LANG_NAMES[existing.language] ? existing.language : 'en';
      const closedMsg = localizedStrings(l, cfg.founderEmail).alreadyClosed;
      const lead = upsertLead(senderId, {
        history: [...(existing.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: closedMsg, at: now }].slice(-20)
      });
      return { ok: true, reply: closedMsg, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(lead.email || lead.phoneOrWhatsapp), quick_replies: ['Reset Chat'], lead };
    }

    // Mid-conversation: if user asks to change language or reset, immediately give language + Reset buttons
    if (existing && (existing.step || 'lang_select') !== 'lang_select' && CHANGE_LANG_REGEX.test(trimmed)) {
      const resetMsg = `No worries at all, friend! 😊 Let's switch it up — choose your preferred language below (or tap Reset Chat):`;
      const lead = upsertLead(senderId, {
        language: 'auto',
        step: 'lang_select',
        stage: 'discovering',
        followUpCount: 0,
        lastUserMessageAt: now,
        history: [...(existing.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: resetMsg, at: now }].slice(-20)
      });
      return { ok: true, reply: resetMsg, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: LANG_BUTTONS, lead };
    }

    // Active user message resets follow-up counter
    let lead = upsertLead(senderId, {
      username: username || existing?.username,
      lastUserMessageAt: now,
      followUpCount: 0,
      channel
    });

    const step = lead.step || 'lang_select';
    const langChoice = parseLanguageChoice(trimmed);

    // Step 1: Initial Language Selection (1. English, 2. Hindi, 3. Malayalam, 4. Tamil)
    if (!existing || step === 'lang_select') {
      if (langChoice) {
        const msg = localizedStrings(langChoice, cfg.founderEmail).industryAsk;
        lead = upsertLead(senderId, {
          language: langChoice,
          step: 'industry_ask',
          stage: 'engaged',
          history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: msg, at: now }].slice(-20)
        });
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply: msg, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: [], lead };
      }
      const welcome = localizedStrings('en', cfg.founderEmail).welcome;
      lead = upsertLead(senderId, {
        step: 'lang_select',
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: welcome, at: now }].slice(-20)
      });
      return { ok: true, reply: welcome, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: LANG_BUTTONS, lead };
    }

    const activeLang = lead.language && LANG_NAMES[lead.language] ? lead.language : 'en';
    const str = localizedStrings(activeLang, cfg.founderEmail);
    const phoneMatch = trimmed.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/);
    const emailMatch = trimmed.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
    const detectedInd = detectIndustry(trimmed, topicHint) || (lead.industryId ? getIndustryById(lead.industryId) : null);
    const dateTimeRegex = /(\b(today|tomorrow|tonight|morning|afternoon|evening|flexible|monday|tuesday|wednesday|thursday|friday|saturday|sunday|mon|tue|wed|thu|fri|sat|sun)\b|\b\d{1,2}(?::\d{2})?\s*(?:am|pm)\b|\b\d{1,2}[/-]\d{1,2}\b|நாளை|இன்று|மாலை|காலை|कल|आज|शाम|सुबह|നാളെ|ഇന്ന്)/i;
    const cleanedForDt = trimmed.replace(emailMatch?.[0] || '', '').replace(phoneMatch?.[0] || '', '').replace(/yes,?\s*book\s*meet/i, '').trim();
    const dtMatch = dateTimeRegex.test(cleanedForDt) ? cleanedForDt.slice(0, 80) : null;
    const updatedDateTime = dtMatch || lead.preferredDateTime;
    const updatedPhone = phoneMatch ? phoneMatch[0] : lead.phoneOrWhatsapp;

    // WhatsApp-only path waiting for phone number
    if (step === 'whatsapp_only_wait') {
      if (phoneMatch) {
        const reply = str.closedNoMeet(phoneMatch[0]);
        lead = upsertLead(senderId, {
          phoneOrWhatsapp: phoneMatch[0],
          meetRequested: false,
          closed: true,
          closedReason: 'completed_whatsapp_only',
          step: 'closed',
          stage: 'closed',
          history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
        });
        if (!lead.notifiedFounder) {
          const sent = await notifyFounderOnTelegram(lead, text);
          if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
        }
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: true, quick_replies: ['Reset Chat'], lead };
      }
      const reply = str.askWaOnly;
      lead = upsertLead(senderId, {
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
      });
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: ['Change Language'], lead };
    }

    // Waiting solely for convenient Date & Time after email was already captured
    if (step === 'meet_time_ask' && !emailMatch) {
      const slot = dtMatch || trimmed.slice(0, 80);
      const reply = str.closedMeet(lead.email, slot);
      lead = upsertLead(senderId, {
        phoneOrWhatsapp: updatedPhone,
        preferredDateTime: slot,
        meetRequested: true,
        closed: true,
        closedReason: 'completed_meet',
        step: 'closed',
        stage: 'meet_booked',
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
      });
      const sent = await notifyFounderOnTelegram(lead, text);
      if (sent) lead = upsertLead(senderId, { notifiedFounder: true, notifiedEmail: true });
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: true, quick_replies: ['Reset Chat'], lead };
    }

    // Email captured -> Check if Date/Time is also known; if yes close & book Meet, else ask convenient Date/Time
    if (emailMatch) {
      const updatedEmail = emailMatch[0];
      if (updatedDateTime) {
        const reply = str.closedMeet(updatedEmail, updatedDateTime);
        lead = upsertLead(senderId, {
          topic: detectedInd?.docTopic || lead.topic,
          industryId: detectedInd?.id || lead.industryId,
          industryName: detectedInd?.name || lead.industryName,
          phoneOrWhatsapp: updatedPhone,
          email: updatedEmail,
          preferredDateTime: updatedDateTime,
          meetRequested: true,
          closed: true,
          closedReason: 'completed_meet',
          step: 'closed',
          stage: 'meet_booked',
          history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
        });
        if (!lead.notifiedEmail) {
          const sent = await notifyFounderOnTelegram(lead, text);
          if (sent) lead = upsertLead(senderId, { notifiedFounder: true, notifiedEmail: true });
        }
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: true, quick_replies: ['Reset Chat'], lead };
      }
      const reply = str.meetAskTimeOnly(updatedEmail);
      lead = upsertLead(senderId, {
        topic: detectedInd?.docTopic || lead.topic,
        industryId: detectedInd?.id || lead.industryId,
        industryName: detectedInd?.name || lead.industryName,
        phoneOrWhatsapp: updatedPhone,
        email: updatedEmail,
        meetRequested: true,
        step: 'meet_time_ask',
        stage: 'qualified',
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
      });
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: true, quick_replies: ['Tomorrow 11 AM', 'Tomorrow 4 PM', 'Flexible'], lead };
    }

    // Step 3/4: Meet Yes / No handling
    const saidNo = /\b(no|nope|later|not now|whatsapp only|no meet|illa|venda|nahi|vendam)\b/i.test(trimmed) || /^no,?\s*whatsapp/i.test(trimmed);
    const saidYes = /\b(yes|ok|okay|sure|book|meet|sari|seri|aama|haan|athe)\b/i.test(trimmed) || /^yes,?\s*book/i.test(trimmed);

    if ((step === 'idea_whatsapp_meet' || step === 'email_for_meet') && saidNo) {
      if (updatedPhone) {
        const reply = str.closedNoMeet(updatedPhone);
        lead = upsertLead(senderId, {
          phoneOrWhatsapp: updatedPhone,
          meetRequested: false,
          closed: true,
          closedReason: 'completed_whatsapp_only',
          step: 'closed',
          stage: 'closed',
          history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
        });
        if (!lead.notifiedFounder) {
          const sent = await notifyFounderOnTelegram(lead, text);
          if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
        }
        syncLeadToGoogleSheet(lead, text);
        return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: true, quick_replies: ['Reset Chat'], lead };
      }
      const reply = str.askWaOnly;
      lead = upsertLead(senderId, {
        meetRequested: false,
        step: 'whatsapp_only_wait',
        stage: 'engaged',
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
      });
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: false, quick_replies: ['Change Language'], lead };
    }

    if ((step === 'idea_whatsapp_meet' || step === 'email_for_meet') && (saidYes || (step === 'email_for_meet' && dtMatch))) {
      const reply = dtMatch && !saidYes ? str.meetAskEmailOnly(dtMatch) : str.meetAskEmail;
      lead = upsertLead(senderId, {
        phoneOrWhatsapp: updatedPhone,
        preferredDateTime: updatedDateTime,
        meetRequested: true,
        step: 'email_for_meet',
        stage: updatedPhone ? 'qualified' : lead.stage,
        history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: reply, at: now }].slice(-20)
      });
      if (phoneMatch && !lead.notifiedFounder) {
        const sent = await notifyFounderOnTelegram(lead, text);
        if (sent) lead = upsertLead(senderId, { notifiedFounder: true });
      }
      syncLeadToGoogleSheet(lead, text);
      return { ok: true, reply, topic: lead.topic, industry: lead.industryName, doc_url: buildDocUrl(baseUrl, lead.topic), stage: lead.stage, lead_captured: Boolean(updatedPhone), quick_replies: ['Change Language'], lead };
    }

    // Step 2: Industry & Expectation -> Friendly Automation Idea + WhatsApp + Yes/No Meet Buttons
    const docUrl = buildDocUrl(baseUrl, lead.topic);
    const ai = await generateFounderReply(lead, text, docUrl);
    const ext = ai.extracted || {};
    const extractedPhone = ext.phoneOrWhatsapp || updatedPhone;
    const finalInd = getIndustryById(ai.industryId || lead.industryId) || detectedInd;
    const nextTopic = ai.topic && DOC_CATALOG[ai.topic] ? ai.topic : (finalInd?.docTopic || lead.topic);
    const finalReply = typeof ai.reply === 'string' ? ai.reply : String(ai.reply || str.industryAsk);

    lead = upsertLead(senderId, {
      topic: nextTopic,
      industryId: finalInd?.id || lead.industryId,
      industryName: finalInd?.name || lead.industryName,
      name: ext.name || lead.name,
      businessName: ext.businessName || lead.businessName,
      city: ext.city || lead.city,
      painPoint: ext.painPoint || lead.painPoint || trimmed.slice(0, 140),
      monthlyScale: ext.monthlyScale || lead.monthlyScale,
      phoneOrWhatsapp: extractedPhone,
      step: 'idea_whatsapp_meet',
      stage: extractedPhone ? 'qualified' : 'engaged',
      history: [...(lead.history || []), { role: 'user', text, at: now }, { role: 'assistant', text: finalReply, at: now }].slice(-20)
    });

    if (extractedPhone && !lead.notifiedFounder) {
      const sent = await notifyFounderOnTelegram(lead, text);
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
      lead_captured: Boolean(lead.phoneOrWhatsapp || lead.businessName),
      quick_replies: MEET_BUTTONS,
      lead
    };
  }

  async function runFollowUpsNow({ nowMs = Date.now(), forceDryRun = false } = {}) {
    const cfg = getConfig();
    const db = readLeadsDb(leadsPath);
    const actions = [];
    const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';

    for (const lead of db.leads) {
      if (lead.closed || lead.step === 'closed') continue;
      if (lead.channel !== 'ig_dm' && !forceDryRun) continue;

      const firstTouchMs = Date.parse(lead.lastUserMessageAt || lead.createdAt || 0);
      const lastTouchMs = Date.parse(lead.lastFollowUpAt || lead.lastUserMessageAt || lead.createdAt || 0);
      if (!lastTouchMs || nowMs - lastTouchMs < SIX_HOURS_MS) continue;

      const l = lead.language && LANG_NAMES[lead.language] ? lead.language : 'en';
      const str = localizedStrings(l, cfg.founderEmail);
      const currentCount = Number(lead.followUpCount || 0);
      const elapsedSinceUser = nowMs - firstTouchMs;

      if (currentCount >= MAX_FOLLOW_UPS || elapsedSinceUser >= THREE_DAYS_MS) {
        const bye = str.followUpTimeout;
        const updated = upsertLead(lead.senderId, {
          closed: true,
          closedReason: 'follow_up_timeout',
          step: 'closed',
          stage: 'closed_timeout',
          history: [...(lead.history || []), { role: 'assistant', text: bye, at: new Date(nowMs).toISOString() }].slice(-20)
        });
        if (!forceDryRun) await sendIgDmWithButtons(accountPath, lead.senderId, bye, []);
        syncLeadToGoogleSheet(updated, '[Auto-closed after 3 days]');
        actions.push({ senderId: lead.senderId, action: 'closed_timeout' });
      } else {
        const nudge = str.followUp(lead.step || 'lang_select');
        const nextCount = currentCount + 1;
        const qr = (lead.step || 'lang_select') === 'lang_select' ? LANG_BUTTONS : [];
        upsertLead(lead.senderId, {
          followUpCount: nextCount,
          lastFollowUpAt: new Date(nowMs).toISOString(),
          history: [...(lead.history || []), { role: 'assistant', text: nudge, at: new Date(nowMs).toISOString() }].slice(-20)
        });
        if (!forceDryRun) await sendIgDmWithButtons(accountPath, lead.senderId, nudge, qr);
        actions.push({ senderId: lead.senderId, action: 'follow_up', followUpCount: nextCount });
      }
    }
    return actions;
  }

  // Check every 15 minutes for incomplete leads needing 6-hour follow-ups (max 3 days)
  const followUpTimer = setInterval(() => {
    runFollowUpsNow().catch((err) => console.error('Follow-up scheduler error:', err.message));
  }, 15 * 60 * 1000);
  if (typeof followUpTimer.unref === 'function') followUpTimer.unref();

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
              const text = msgEvt.message?.quick_reply?.payload || msgEvt.postback?.payload || msgEvt.message?.text || msgEvt.postback?.title;
              if (!senderId || !text) continue;
              const t0 = Date.now();
              const out = await processFounderDM({ senderId, text, baseUrl, channel: 'ig_dm' });
              const accountPath = cfg.igAccountId ? `${cfg.igAccountId}/messages` : 'me/messages';
              const gRes = await sendIgDmWithButtons(accountPath, senderId, out.reply, out.quick_replies || []);
              pushTrace({ kind: 'ig_dm', senderId, step: out.lead?.step, ms: Date.now() - t0, graphStatus: gRes?.status || null, graphError: gRes?.error?.message || null });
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
      const headers = ['Updated At', 'Sender ID', 'IG Username', 'Name', 'Company', 'Industry', 'City', 'Pain Point', 'Scale', 'WhatsApp', 'Email ID', 'Preferred Date/Time', 'Google Meet', 'Stage', 'Channel'];
      const rows = (db.leads || []).map((l) => [
        l.updatedAt, l.senderId, l.username ? '@' + l.username : '', l.name, l.businessName,
        l.industryName || l.topic, l.city, l.painPoint, l.monthlyScale, l.phoneOrWhatsapp,
        l.email, l.preferredDateTime, l.meetRequested ? 'YES' : 'WhatsApp Only', l.stage, l.channel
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
