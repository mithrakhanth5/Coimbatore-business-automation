/**
 * Deep Industry Intelligence Playbook for Mithran Automations AI Founder.
 * Covers 17 Small-Scale & Large-Scale industries with domain pains,
 * automated workflows, discovery questions, and 15-min Google Meet hooks.
 */

export const INDUSTRY_KB = [
  {
    id: 'mandi',
    docTopic: 'mandi',
    scale: 'Small-Scale',
    name: 'Coconut, Copra & Agri-Mandi Wholesalers',
    keywords: /(coco|mandi|copra|kopra|tender|agri|apmc|dehusking|தேங்காய்|இளநீர்|கொப்பரை|തേങ്ങ|മണ്ടി|मंडी|नारियल)/i,
    pains: ['5:30 AM rate-inquiry calls', 'notebook farm loading slips', 'untracked empty gunny sacks', 'overdue shop credit', 'tender coconut spoilage'],
    workflow: ['6:00 AM one-click WhatsApp rate broadcast to 200+ buyers', 'mobile farm-gate count entry with instant farmer slip', 'pre-dispatch sack & credit gate', 'FIFO oldest-batch alerts'],
    questions: ['How many weekly loads or buyers do you supply?', 'Which mandi city do you operate from?'],
    meetHook: 'In a 15-min Google Meet, I can walk you through a live 6:00 AM rate-broadcast + sack/credit tracker built for coconut mandis.'
  },
  {
    id: 'jewellery',
    docTopic: 'jewellery',
    scale: 'Small-Scale',
    name: 'Boutique Jewellery & Bridal Showrooms',
    keywords: /(jewel|gold|sparkle|bridal|necklace|karigar|artisan|muhurtham|ornament|நகை|தங்கம்|ആഭരണം|സ്വർണ്ണം|गहन|ज्वेल|सोना)/i,
    pains: ['slow Instagram Reel DM replies', 'missed Muhurtham bridal delivery dates', 'untracked karigar workbench status', 'scattered advance & repair notes'],
    workflow: ['Instant Reel Comment-to-Catalog DM', 'unified Bridal Order card (Salesperson -> Designer -> Karigar -> QC)', 'overdue milestone pings', 'verified ready-for-pickup WhatsApp update'],
    questions: ['Do you handle mostly custom bridal orders, ready-stock, or repairs?', 'How many branches or karigars do you coordinate with?'],
    meetHook: 'Let’s do a quick 15-min Google Meet — I’ll show you how showrooms track every bridal order from sketch to velvet box without karigar follow-up chaos.'
  },
  {
    id: 'masala_fmcg',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Masala, Spices & FMCG Repackers / Wholesalers',
    keywords: /(masala|spice|chilli|turmeric|fmcg|kirana|repack|dealer|distributor|மசாலா|மளிகை|മസാല|मसाला)/i,
    pains: ['casual WhatsApp dealer text/voice orders', 'manual re-typing into GST billing', 'inactive dealers silently dropping off'],
    workflow: ['WhatsApp order parsing into structured SKUs', 'stock & dealer credit check', '1-click GST bill draft', 'LR transport update + 15-day reorder nudge'],
    questions: ['How many active dealers or SKUs do you supply weekly?', 'Do dealers send orders mostly on WhatsApp or phone calls?'],
    meetHook: 'In a 15-min Google Meet, I can demo turning messy dealer WhatsApp messages into clean GST order drafts automatically.'
  },
  {
    id: 'tea',
    docTopic: 'tea',
    scale: 'Small-Scale',
    name: 'D2C Tea, Coffee & Organic Food Brands',
    keywords: /(tea|chai|coffee|estate|plantation|organic|nilgiri|munnar|oorga|தேயிலை|காபி|തേയില|കാപ്പി|चाय)/i,
    pains: ['split website, Instagram, and wholesale orders', 'repetitive grade & gifting questions', 'manual invoice and courier tracking'],
    workflow: ['Unified Website + IG + WhatsApp order hub', 'verified AI product concierge', '6-stage wholesale pipeline with human rate sign-off', 'instant tracking & stalled-order founder alerts'],
    questions: ['Do you sell mostly retail/D2C, bulk wholesale, or corporate gifting?', 'Which estate or city are you based in?'],
    meetHook: 'Let’s hop on a 15-min Google Meet so I can show you our live unified Tea order desk and verified AI concierge.'
  },
  {
    id: 'clinics',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Clinics, Dental, Skin & Diagnostic Centres',
    keywords: /(clinic|dental|dentist|skin|derma|doctor|diagnostic|lab|pathology|scan|patient|மருத்துவம்|கிளினிக்|ക്ലിനിക്|डॉक्टर|क्लिनिक)/i,
    pains: ['missed peak-hour appointment calls', 'patient no-shows', 'repeated "is my report ready?" WhatsApp messages'],
    workflow: ['24/7 WhatsApp/IG appointment slot intake', 'automated pre-visit reminders', 'signed lab-report ready notifications', 'post-visit Google review nudges'],
    questions: ['How many doctors or daily walk-ins/appointments do you manage?', 'Are no-shows or reception call load your bigger headache?'],
    meetHook: 'In a 15-min Google Meet, I can show you a zero-friction WhatsApp appointment & report-status assistant tailored for clinics.'
  },
  {
    id: 'salons_gyms',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Salons, Spas, Gyms & Coaching Institutes',
    keywords: /(salon|spa|beauty|parlour|gym|fitness|yoga|coaching|tuition|academy|trainer|சலூன்|ஜிம்|സലൂൺ|जिम)/i,
    pains: ['Instagram ad leads going cold due to late replies', 'forgotten monthly membership renewals', 'unorganized trial bookings'],
    workflow: ['10-second IG/WA ad-lead qualification', '1-click trial/appointment booking', 'automated 7-day & expiry-day renewal reminders', 'past-member reactivation'],
    questions: ['How many Instagram or WhatsApp inquiries do you get weekly?', 'Is new lead conversion or monthly renewal tracking harder right now?'],
    meetHook: 'Let’s do a 15-min Google Meet — I’ll show you how instant IG DM qualification turns ad clicks into booked walk-ins.'
  },
  {
    id: 'auto_hardware',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Auto Spare Parts, Hardware & Electrical Shops',
    keywords: /(spare|auto|garage|mechanic|hardware|electrical|pipe|paint|bearing|tools|உதிரிபாகம்|ഹാർഡ്‌വെയർ|हार्डवेयर)/i,
    pains: ['blurry part photos on WhatsApp waiting hours for quotes', 'missed follow-ups while checking racks', 'repeated packing status calls'],
    workflow: ['Structured part-photo & vehicle quote intake', '1-screen counter pricing queue', 'instant itemized proforma quote', 'ready-for-pickup alert to mechanic/driver'],
    questions: ['How many WhatsApp quote requests do your counter staff handle daily?', 'Do you sell mostly to mechanics, contractors, or retail walk-ins?'],
    meetHook: 'In 15 minutes on Google Meet, I can map how to cut your WhatsApp part-quote turnaround down to minutes.'
  },
  {
    id: 'real_estate',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Real Estate Brokers, Interior Designers & Builders',
    keywords: /(real estate|property|plot|villa|apartment|flat|builder|interior|architect|site visit|நிலம்|வீடு|റിയൽ എസ്റ്റേറ്റ്|प्रॉपर्टी)/i,
    pains: ['unanswered PRICE/DETAILS Reel comments', 'sales team calling low-budget window-shoppers', 'hot numbers buried in DM requests'],
    workflow: ['Reel Comment-to-Brochure DM', '3-question area/budget/timeline qualification', 'instant Telegram/WA alert for warm leads', 'Google Maps site-visit reminder'],
    questions: ['Do you sell residential plots/apartments or interior design projects?', 'How many inquiries come from Instagram Reels or ads each week?'],
    meetHook: 'Let’s connect for a 15-min Google Meet — I’ll show you our live Reel-to-Site-Visit qualifier that alerts your team only on qualified buyers.'
  },
  {
    id: 'resorts_travel',
    docTopic: 'general',
    scale: 'Small-Scale',
    name: 'Travel Agencies, Resorts & Homestays',
    keywords: /(resort|hotel|homestay|cottage|villa stay|travel|tour|package|ooty|kodaikanal|wayanad|booking|ரிசார்ட்|ഹോംസ്റ്റേ|रिसॉर्ट)/i,
    pains: ['late-night DM tariff questions lost to competitors', 'repeating room rules & Google Maps pins 50 times a day'],
    workflow: ['24/7 date & guest-count capture', 'instant room/itinerary guide DM', 'manager availability & advance alert', 'automated pre-arrival check-in kit'],
    questions: ['How many rooms or tour packages do you manage?', 'Do most direct booking inquiries arrive on Instagram or WhatsApp?'],
    meetHook: 'In a 15-min Google Meet, I can show you how resorts capture late-night direct bookings on IG/WhatsApp with zero OTA commission.'
  },
  {
    id: 'textiles_garments',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'Spinning Mills, Textile & Garment Manufacturers',
    keywords: /(textile|garment|spinning|mill|fabric|knitting|dyeing|stitching|tiruppur|apparel|export po|துணி|நூற்பாலை|ടെക്സ്റ്റൈൽ|कपड़ा)/i,
    pains: ['buyer POs scattered across 6 job-work WhatsApp groups', 'delayed dyeing/stitching bottleneck discovery', 'manual buyer status emails'],
    workflow: ['Unified master PO tracker per style/lot', '2-tap department stage check-ins', 'automatic delay/exception escalation', 'merchandiser-approved buyer progress digest'],
    questions: ['Do you manage in-house units, job-work dyeing/stitching, or export POs?', 'How many active styles or lots run at once?'],
    meetHook: 'Let’s schedule a 15-min Google Meet to map a single-screen PO & job-work exception tracker for your merchandisers.'
  },
  {
    id: 'foundries_cnc',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'Foundries, CNC Machining & Pump/Motor Manufacturers',
    keywords: /(foundry|casting|cnc|machining|pump|motor|valve|engineering|rfq|oem|factory|வார்ப்படம்|പമ്പ്|फैक्ट्री)/i,
    pains: ['slow engineering RFQ costing turnaround', 'dealer warranty calls & spare-part delays', 'unflagged machining bottlenecks'],
    workflow: ['Structured RFQ & drawing ticket intake', 'WhatsApp dealer warranty & spare-part desk', 'dispatch invoice + test-certificate bundle', 'SLA escalation alerts'],
    questions: ['Is RFQ quotation speed or dealer warranty/spare support your bigger priority?', 'How many dealers or OEM buyers do you serve?'],
    meetHook: 'In 15 minutes on Google Meet, I can show you how factories speed up RFQ tracking and dealer warranty tickets.'
  },
  {
    id: 'tea_estates_large',
    docTopic: 'tea',
    scale: 'Large-Scale',
    name: 'Large Tea Plantations, Coffee Estates & Export Houses',
    keywords: /(green leaf|muster roll|orthodox|ctc|auction|tea factory|export house|tea board|broker)/i,
    pains: ['paper division muster rolls & green-leaf registers', 'manual auction/export lot sheets', 'late visibility on division yield drops'],
    workflow: ['Mobile division leaf & plucking sync', 'factory batch-to-grade ledger', 'approved broker/buyer lot alerts', 'executive anomaly dashboard'],
    questions: ['How many estate divisions or factories are you coordinating?', 'Are you focused on auction lots or direct export buyers?'],
    meetHook: 'Let’s do a 15-min Google Meet so I can show you how estate-to-export lot tracking eliminates register delays.'
  },
  {
    id: 'multi_branch_jewellery',
    docTopic: 'jewellery',
    scale: 'Large-Scale',
    name: 'Multi-Branch Jewellery Chains',
    keywords: /(branches|multi branch|chain|showrooms|head office|central workshop)/i,
    pains: ['no unified promoter view across 3–10 branches', 'lost tracking on inter-branch repairs', 'inconsistent IG/WA inquiry handling'],
    workflow: ['Central brand AI concierge routing to nearest branch', 'cross-branch repair & karigar SLA tracker', 'verified rate-lock audit', 'daily promoter digest'],
    questions: ['How many showroom branches do you operate right now?', 'Is central lead routing or cross-branch karigar tracking more urgent?'],
    meetHook: 'In a 15-min Google Meet, I can walk your team through a unified promoter command dashboard across all branches.'
  },
  {
    id: 'hospitals',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'Multi-Specialty Hospitals & Lab Chains',
    keywords: /(hospital|multispecialty|opd|ipd|cardiology|ortho|health checkup|medical center|மருத்துவமனை|ആശുപത്രി|अस्पताल)/i,
    pains: ['patient drop-offs across departments', 'overloaded call centers', 'missed post-discharge & chronic refill follow-ups'],
    workflow: ['Multilingual specialty AI triage & branch routing', 'health-checkup & OP booking intake', 'fasting prep & signed report alerts', 'chronic refill loop'],
    questions: ['How many departments or branches does your hospital/lab run?', 'What is your daily patient inquiry volume on WhatsApp/Instagram?'],
    meetHook: 'Let’s set up a 15-min Google Meet to show how multilingual specialty routing cuts reception load without giving clinical advice.'
  },
  {
    id: 'logistics_fmcg',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'FMCG Distributors, Cold-Chain & Logistics Fleets',
    keywords: /(logistics|fleet|cold chain|pod|proof of delivery|transport|truck|van|beat|warehouse|godown|லாரி|ലോജിസ്റ്റിക്സ്|लॉजिस्टिक्स)/i,
    pains: ['morning beat order chaos before van cutoff', 'missing driver POD signed bills delaying cash', 'shipping to overdue credit accounts'],
    workflow: ['Beat-wise retailer WhatsApp ordering', 'pre-dispatch credit gate', 'driver POD photo synced to invoice ID', 'cold-chain expiry FIFO picking'],
    questions: ['How many delivery beats/vehicles or daily retailer bills do you handle?', 'Is driver POD collection or beat order capture slowing cashflow most?'],
    meetHook: 'In 15 minutes on Google Meet, I can demo WhatsApp driver POD capture + pre-dispatch credit gates.'
  },
  {
    id: 'dairy_poultry',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'Dairy, Poultry & Food Processing Plants',
    keywords: /(dairy|milk|poultry|broiler|egg|hatchery|food processing|chilling|crate|பால்|கோழி|പാൽ|डेयरी)/i,
    pains: ['morning farmer collection register errors', 'farmer calls checking fat/SNF & payouts', 'cold-storage spoilage & lost plastic crates'],
    workflow: ['Collection center mobile shift sync', 'instant farmer WhatsApp/SMS shift receipt', 'cold-storage FIFO batch alerts', 'distributor crate ledger'],
    questions: ['How many collection centers, farmers, or distributors do you manage?', 'Are farmer payout slips or cold-storage FIFO & crate tracking your priority?'],
    meetHook: 'Let’s do a 15-min Google Meet — I’ll show you instant farmer collection slips and FIFO cold-storage alerts.'
  },
  {
    id: 'colleges_edtech',
    docTopic: 'general',
    scale: 'Large-Scale',
    name: 'Private Colleges, Universities & EdTech Chains',
    keywords: /(college|university|school|admission|student|campus|edtech|course|degree|engineering|கல்லூரி|കോളേജ്|कॉलेज)/i,
    pains: ['thousands of peak-season admission DMs unanswered', 'counselors repeating hostel/fee FAQs 200 times daily', 'applicant drop-off before submitting documents'],
    workflow: ['24/7 multilingual AI admissions counselor', 'department-specific prospectus DM', 'document & eligibility checklist', 'warm handoff to assigned counselor'],
    questions: ['How many admission inquiries do you handle during peak months?', 'Which languages do parents/students usually message in?'],
    meetHook: 'In a 15-min Google Meet, I can demo a 24/7 multilingual admissions counselor that delivers prospectuses and pre-qualifies students.'
  }
];

export function detectIndustry(text = '', hint = '') {
  const hay = `${text} ${hint}`.trim();
  if (!hay) return null;
  for (const ind of INDUSTRY_KB) {
    if (ind.keywords.test(hay)) return ind;
  }
  return null;
}

export function getIndustryById(id) {
  return INDUSTRY_KB.find((i) => i.id === id) || null;
}
