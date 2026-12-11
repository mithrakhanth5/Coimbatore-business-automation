/**
 * Mithran Automations 2.0 — Dynamic Industry & Software Services Knowledge Base.
 * Only matched industry + software slices are retrieved per message to keep
 * Gemini responses fast, grounded, and deeply consultative.
 */

export const INDUSTRY_KB = [
  {
    id: 'food_manufacturing',
    docTopic: 'general',
    scale: 'Large-Scale / SME',
    name: 'Food Manufacturing & Packaged FMCG',
    keywords: /(food|masala|spice|flour|atta|snacks|bakery|fmcg|repack|packaging|fssai|mill|dairy|poultry|உணவு|மசாலா|ഭക്ഷ്യ|फूड|मसाला)/i,
    operations: 'Raw material intake, batch milling/blending/packing, FSSAI QA checks, godown FIFO storage, distributor ordering, van dispatch, and GST billing.',
    problems: ['WhatsApp/voice distributor orders re-typed manually into Excel/billing', 'Older stock expiring behind fresh batches', 'Missing driver POD bills delaying collections', 'QA & batch logs stuck in paper registers'],
    solutions: [
      { title: 'Production & Batch Tracking', what: 'Automated daily batch output & shift logging', how: 'Supervisors tap batch count & machine status on mobile, syncing live to a central sheet/dashboard', solves: 'Paper register delays and shift mismatches', benefit: 'Clear daily output vs target visibility' },
      { title: 'Inventory & FIFO Expiry Alerts', what: 'Raw material low-stock & finished-goods FIFO monitoring', how: 'Tracks manufacturing dates per batch and flags older cartons before new stock is loaded', solves: 'Hidden godown spoilage and sudden raw-material stockouts', benefit: 'Lower expiry write-offs and steady production' },
      { title: 'Distributor Order Management', what: 'Structured WhatsApp/IG dealer order intake', how: 'Parses casual dealer messages into clean SKU + pack-size drafts and checks overdue credit before dispatch', solves: 'Order entry errors and shipping to overdue accounts', benefit: 'Faster van loading and fewer billing mistakes' },
      { title: 'Human QA & Dispatch Sign-Off Gate', what: 'Digital FSSAI batch, weight & seal checklist', how: 'QA lead verifies batch quality in 2 taps before dispatch clearance and driver POD photo sync', solves: 'Unverified dispatches and missing delivery proofs', benefit: 'Stronger compliance and faster POD-to-cash' },
      { title: 'Automated Daily Reporting', what: 'End-of-day plant, dispatch & collection digest', how: 'Summarizes batches packed, pending orders, and overdue balances automatically to owner Telegram/WhatsApp', solves: 'Waiting till night for manual Excel reconciliation', benefit: 'Real-time owner control without micromanaging' }
    ],
    story: 'Imagine receiving 80 distributor WhatsApp orders every morning while packing teams track batches on paper. A connected workflow can capture incoming dealer orders, check stock & credit limits, flag older FIFO batches first, and send an end-of-day summary automatically — while your QA team still signs off every batch.',
    stack: ['WhatsApp Cloud API / IG API', 'Google Sheets / PostgreSQL', 'n8n / Node.js', 'Tally/Zoho Export'],
    limitations: 'Requires human QA sign-off for food safety; legacy offline billing software without APIs may sync via CSV/scheduled import.'
  },
  {
    id: 'garment_textile',
    docTopic: 'general',
    scale: 'Large-Scale / Export',
    name: 'Garment & Textile Manufacturing',
    keywords: /(garment|textile|apparel|t-shirt|tshirt|tiruppur|spinning|knitting|dyeing|stitching|cutting|export po|fabric|துணி|நூற்பாலை|ടെക്സ്റ്റൈൽ|गार्मेंट|कपड़ा)/i,
    operations: 'Buyer PO intake, fabric procurement, cutting, stitching, job-work dyeing/printing, inline QC, packing, and export container dispatch.',
    problems: ['PO updates scattered across 6 department WhatsApp groups', 'Stitching bottlenecks discovered too late near shipment deadline', 'Defective pieces stalling packing teams', 'Merchandisers chasing job-work units manually'],
    solutions: [
      { title: 'Production Stage Tracking', what: 'Unified PO tracker across Cutting → Stitching → QC → Packing', how: 'Floor supervisors log batch milestones on a tablet or mobile screen', solves: 'Disconnected paper slips and blind spots between departments', benefit: 'Know the exact stage of any 10,000-piece order in seconds' },
      { title: 'Delay & Bottleneck Alerts', what: 'Automatic stall notifications to floor managers', how: 'If stitching or dyeing output lags behind deadline pace, an alert is sent immediately', solves: 'Last-minute panic before buyer shipment dates', benefit: 'Early corrective action before deadlines slip' },
      { title: 'Defect & Rework Task Routing', what: 'Structured QC hold & rework assignment', how: 'When an inspector flags seam/fabric defects, a rework task is assigned with human acknowledgment', solves: 'Defective batches sitting unnoticed while packing waits', benefit: 'Cleaner handoffs between stitching and QC' },
      { title: 'Owner Command Dashboard', what: 'Single live view of active POs, bottlenecks & shipment readiness', how: 'Aggregates floor updates into one readable dashboard & evening summary', solves: 'Calling 5 department heads for status updates', benefit: 'Clear export readiness across all lines' },
      { title: 'Human QC & Buyer Update Workflow', what: 'Verified quality sign-off followed by packing/dispatch updates', how: 'Inspector signs off QC; merchandiser approves buyer progress digests', solves: 'Delayed buyer communication', benefit: 'Higher overseas buyer confidence' }
    ],
    story: 'Imagine a 10,000-T-shirt export order moving from cutting to packing. If stitching slows down and notes stay on paper, packing waits blindly. With a connected workflow, a tablet update logs milestones, flags delays instantly, routes QC rework tasks, and shows shipment readiness on one screen after human QC approval.',
    stack: ['Web Dashboard (React/HTML)', 'Node.js / n8n', 'WhatsApp/Telegram Alerts', 'Google Sheets / SQL DB'],
    limitations: 'Quality approval must remain human-verified; factory-floor adoption works best with simple 2-tap Tamil/local-language screens.'
  },
  {
    id: 'jewellery_retail',
    docTopic: 'jewellery',
    scale: 'Small & Multi-Branch',
    name: 'Jewellery Showrooms & Bridal Boutiques',
    keywords: /(jewel|gold|sparkle|bridal|necklace|karigar|artisan|muhurtham|ornament|hallmark|நகை|தங்கம்|ആഭരണം|സ്വർണ്ണം|गहन|ज्वेल|सोना)/i,
    operations: 'Instagram/walk-in inquiries, bridal custom orders, karigar workbench tracking, old-gold exchange, repairs, gold chit schemes, and hallmark QC.',
    problems: ['Late replies to Instagram Reel price/catalog inquiries', 'Missed Muhurtham bridal delivery dates', 'Karigar progress lost between notebooks and calls', 'Scattered repair & chit payment follow-ups'],
    solutions: [
      { title: 'Instagram & WhatsApp Bridal Concierge', what: 'Instant Reel Comment-to-DM catalog & appointment booking', how: 'Replies in Tamil/English/Malayalam/Hindi, answers customization FAQs, and books showroom/video slots', solves: 'Cold Instagram leads lost overnight', benefit: 'More qualified bridal walk-ins' },
      { title: 'Unified Bridal Order Tracker', what: 'Digital card linking Salesperson → Designer → Karigar → QC → Bride', how: 'Tracks sketch approval, gold weight, advance, and Muhurtham date in one record', solves: 'Miscommunication between showroom and workshop', benefit: 'Zero missed wedding delivery dates' },
      { title: 'Karigar Milestone Alerts', what: 'Automatic deadline reminders before wax/setting/polish dates slip', how: 'Alerts workshop manager ahead of due dates', solves: 'Last-minute scrambling with artisans', benefit: 'Predictable custom order turnaround' },
      { title: 'Repair & Gold Chit Reminders', what: 'Photo-logged repair tickets & polite monthly scheme due nudges', how: 'Logs repair photo + promised date and notifies customer automatically when ready', solves: 'Lost repair slips and forgotten chit installments', benefit: 'Stronger repeat customer trust' },
      { title: 'Owner Multi-Branch Command View', what: 'Central dashboard of pending bridal orders, overdue karigar jobs & advances', how: 'Compiles branch statuses into one daily promoter summary', solves: 'Calling branch managers every evening', benefit: 'Full showroom visibility across branches' }
    ],
    story: 'Imagine a bride inquiring about a custom haram on Instagram at 10 PM. Instead of waiting till next afternoon, she gets helpful details immediately. Once booked, her order moves cleanly from designer sketch to karigar with deadline alerts — and after your manager verifies final weight and hallmark QC, she gets a verified pickup message.',
    stack: ['Meta Instagram API', 'WhatsApp Cloud API', 'Custom Web Tracker / CRM', 'Google Sheets / PostgreSQL'],
    limitations: 'Gold rates, making charges, discounts, and final QC weight checks must always be verified by staff.'
  },
  {
    id: 'agriculture_mandi',
    docTopic: 'mandi',
    scale: 'Wholesale / Estates',
    name: 'Agriculture, Coconut Mandi & Tea/Coffee Estates',
    keywords: /(agri|coco|mandi|copra|tender|tea|chai|coffee|estate|plantation|farm|farmer|grain|dehusking|தேங்காய்|இளநீர்|தேயிலை|തേങ്ങ|മണ്ടി|തേയില|मंडी|नारियल|चाय|खेती)/i,
    operations: '5:30 AM daily rate updates, farm-gate collection & weighing, farmer settlement slips, empty sack/crate tracking, FIFO perishable stock, and wholesale dispatch.',
    problems: ['5:30 AM rate-inquiry phone flood', 'Notebook loading errors causing farmer disputes', 'Empty gunny sacks & shop credit stuck untracked', 'Older tender/produce spoiling behind fresh loads'],
    solutions: [
      { title: 'One-Click Morning Rate Broadcast', what: '6:00 AM automated rate card delivery to 200+ buyers', how: 'Owner updates Grade A, Medium, Copra, or Tea grades once; system broadcasts formatted WhatsApp cards', solves: '20+ repetitive early-morning phone calls', benefit: 'Peaceful mornings and faster buyer orders' },
      { title: 'Farm-Gate Mobile Intake Slips', what: 'Digital count/weight entry at the farm or estate division', how: 'Loader/supervisor enters farmer ID, grade & count on mobile; instant settlement slip is generated', solves: 'Handwritten calculation errors and disputes', benefit: 'Accurate, transparent farmer payouts' },
      { title: 'Sack / Crate & Credit Hold Gate', what: 'Automatic balance & empty-sack check before new dispatch', how: 'Shows overdue cash and pending sacks to owner before approving the next load', solves: 'Silent credit leaks and missing sacks', benefit: 'Tighter cashflow and lower container loss' },
      { title: 'Perishable FIFO Stock Alerts', what: 'Oldest-batch priority alerts for tender coconut / green leaf', how: 'Tracks arrival dates and alerts staff to clear older lots first', solves: 'Spoilage hidden behind newer arrivals', benefit: 'Less waste and fresher deliveries' },
      { title: 'Unified Wholesale & Export Desk', what: 'Central order hub for local mandi, D2C, and export lots', how: 'Syncs lot sheets, GST invoice drafts, and broker/buyer dispatch alerts', solves: 'Scattered order sheets and delayed lot updates', benefit: 'Faster broker and buyer coordination' }
    ],
    story: 'Imagine starting your morning without 25 rate-inquiry calls. You update today’s coconut or tea grades once at 6 AM, every regular trader receives it on WhatsApp, farm loading slips calculate payouts automatically, and before any new truck leaves, overdue sacks or credit are flagged for your approval.',
    stack: ['WhatsApp API', 'Mobile Web Form', 'Google Sheets / SQL DB', 'Telegram Owner Alerts'],
    limitations: 'Weighbridge or physical grade inspection remains human-entered unless hardware scales support serial/API output.'
  },
  {
    id: 'retail_wholesale',
    docTopic: 'general',
    scale: 'SME / Multi-Store',
    name: 'Retail & Wholesale Trade',
    keywords: /(retail|wholesale|shop|supermarket|store|trader|dealer|b2b|kirana|hardware|spare|electrical|கடை|மொத்த|റീട്ടെയിൽ|होलसेल|दुकान)/i,
    operations: 'Walk-in & WhatsApp inquiries, daily stock checks, vendor POs, dealer quotations, credit follow-ups, and GST billing.',
    problems: ['Mechanics/dealers waiting hours for WhatsApp stock & price quotes', 'Slow manual entry of bulk orders into billing', 'Dead stock sitting unnoticed while fast items run out', 'Uncollected dealer dues'],
    solutions: [
      { title: 'Fast WhatsApp Quote & Order Intake', what: 'Structured quote/order organizer for dealer messages & part photos', how: 'Captures item/photo/quantity cleanly into a counter queue for rapid pricing', solves: 'Buried WhatsApp chats and lost daily quotes', benefit: 'Faster quote turnaround wins more repeat orders' },
      { title: 'Inventory & Low-Stock Alerts', what: 'Real-time SKU tracking and reorder level pings', how: 'Syncs sales/dispatch updates and notifies owner before fast-moving SKUs hit zero', solves: 'Stockouts and over-ordering slow items', benefit: 'Balanced working capital' },
      { title: 'Automated Payment & Credit Reminders', what: 'Polite scheduled due reminders on WhatsApp', how: 'Tracks invoice due dates and sends owner-approved reminders automatically', solves: 'Awkward manual chasing of overdue accounts', benefit: 'Healthier cash collection cycle' },
      { title: 'Ready-for-Pickup & Dispatch Updates', what: 'Instant customer ping when material is packed', how: 'Staff marks order packed; buyer gets bill/pickup message automatically', solves: 'Repeated "Is my order ready?" calls', benefit: 'Less counter phone distraction' },
      { title: 'Daily Sales & Margin Dashboard', what: 'Evening summary of top SKUs, pending quotes & receivables', how: 'Pulls daily billing exports into a clean owner dashboard', solves: 'Blind spots across counters or godowns', benefit: 'Better purchasing decisions' }
    ],
    story: 'Imagine 40 retailers or mechanics messaging your counter on WhatsApp each morning. Instead of scrolling through messy chats, every request lands in one clean queue, staff tap prices to send an itemized quote, and once packed, the buyer gets an instant pickup alert.',
    stack: ['WhatsApp API', 'Custom Web Queue / CRM', 'Inventory DB', 'Tally / Zoho / GST Export'],
    limitations: 'Exact pricing and discount approvals stay with counter staff; integration with legacy desktop billing depends on export/API access.'
  },
  {
    id: 'ecommerce',
    docTopic: 'general',
    scale: 'D2C / Online Brands',
    name: 'E-Commerce & D2C Brands',
    keywords: /(ecommerce|e-commerce|shopify|woocommerce|online store|d2c|cart|cod|rto|shipping|courier|parcel|வெப்சைட்|ഓൺലൈൻ|ई-कॉमर्स)/i,
    operations: 'Product catalog & storefront, Instagram ad/DM lead capture, COD verification, order fulfillment, courier tracking, and returns/RTO management.',
    problems: ['High COD cancellation / RTO losses', 'Repeated "Where is my order?" DMs', 'Abandoned carts going unrecovered', 'Split inventory across website, IG, and marketplaces'],
    solutions: [
      { title: 'Instagram Comment-to-Product & Checkout DM', what: 'Turn Reel commenters into direct storefront buyers', how: 'Auto-DMs product link, sizing/shade help, and answers FAQs 24/7', solves: 'Lost impulse buyers on viral Reels', benefit: 'Higher social-to-checkout conversion' },
      { title: 'COD Order Confirmation Bot', what: 'Automated WhatsApp COD confirmation before dispatch', how: 'Sends 1-tap Confirm/Cancel message on WhatsApp to filter fake/impulse COD orders', solves: 'Costly courier RTO returns', benefit: 'Cleaner fulfillment and lower shipping waste' },
      { title: 'Automated Order & Courier Tracking', what: 'Proactive Shipped / Out-for-Delivery WhatsApp updates', how: 'Connects store/courier webhooks to send live tracking links automatically', solves: 'Customer support flooded with tracking tickets', benefit: 'Happier repeat buyers' },
      { title: 'Abandoned Cart Recovery Flow', what: 'Friendly WhatsApp/IG nudge for incomplete checkouts', how: 'Answers product doubts and helps buyer complete checkout', solves: 'Silent drop-offs at payment', benefit: 'Recovers lost storefront revenue' },
      { title: 'Custom Storefront & Admin Dashboard', what: 'High-converting Shopify/WooCommerce/custom store + analytics', how: 'Unifies orders, stock, returns, and ad attribution in one place', solves: 'Slow or rigid legacy websites', benefit: 'Full brand & data ownership' }
    ],
    story: 'Imagine a customer sees your Reel, comments for price, gets an instant product link in DM, places a COD order, and confirms it in 1 tap on WhatsApp — cutting fake RTO shipments while tracking updates go out automatically.',
    stack: ['Shopify / WooCommerce / Next.js', 'Instagram + WhatsApp API', 'Shiprocket / Delhivery Webhooks', 'n8n / Node.js'],
    limitations: 'Courier tracking automation depends on courier partner webhook/API availability.'
  },
  {
    id: 'healthcare',
    docTopic: 'general',
    scale: 'Clinics & Hospitals',
    name: 'Healthcare, Clinics, Dental & Hospitals',
    keywords: /(health|hospital|clinic|dental|dentist|skin|derma|doctor|lab|diagnostic|patient|opd|pharmacy|மருத்துவ|கிளினிக்|ആശുപത്രി|ക്ലിനിക്|अस्पताल|क्लिनिक)/i,
    operations: 'Patient inquiry triage, doctor slot booking, appointment reminders, diagnostic sample/report delivery, and post-visit follow-ups.',
    problems: ['Peak-hour missed phone calls', 'Empty doctor slots from patient no-shows', 'Receptionists answering "Is my report ready?" all day', 'Patients routed to wrong departments'],
    solutions: [
      { title: '24/7 Multilingual Appointment Booking', what: 'WhatsApp & Instagram slot booking across doctors/departments', how: 'Collects specialty, preferred branch, date/time & patient contact naturally', solves: 'Missed calls during busy OPD hours', benefit: 'Higher slot utilization' },
      { title: 'Pre-Visit & Fasting Prep Reminders', what: 'Automated evening-before & 2-hour-before alerts', how: 'Sends location pin, timing, and lab prep notes automatically', solves: 'Forgetful patient no-shows', benefit: 'Smoother clinic schedules' },
      { title: 'Signed Lab-Report Ready Alerts', what: 'Instant patient ping when lab/scan report is signed off', how: 'Once lab team approves report, patient gets pickup/portal notice', solves: 'Repeated reception status calls', benefit: 'Lighter front-desk load' },
      { title: 'Specialty Triage & Branch Routing', what: 'Smart department routing for multi-specialty hospitals', how: 'Routes Cardiology, Ortho, Dental, or Health Checkup inquiries to the right desk', solves: 'Call-center bottlenecks', benefit: 'Faster patient guidance' },
      { title: 'Post-Visit Care & Review Loop', what: 'Follow-up check-ins, refill reminders & feedback links', how: 'Sends polite post-visit messages and Google review links', solves: 'Lost patient retention', benefit: 'Stronger clinic reputation' }
    ],
    story: 'Imagine patients booking dental or OPD slots via WhatsApp in Tamil, Malayalam, Hindi, or English at 11 PM, receiving an automatic reminder with your Google Maps pin next morning, and getting notified the moment their signed lab report is ready.',
    stack: ['WhatsApp/IG API', 'Appointment Calendar / HMS API', 'n8n / Node.js', 'PostgreSQL / Google Sheets'],
    limitations: 'AI strictly handles non-clinical scheduling, routing, and admin FAQs — never medical diagnosis or clinical advice.'
  },
  {
    id: 'education',
    docTopic: 'general',
    scale: 'Colleges, Schools & Coaching',
    name: 'Education, Colleges & Coaching Institutes',
    keywords: /(edu|college|university|school|coaching|tuition|academy|course|admission|student|campus|degree|கல்லூரி|பள்ளி|കോളേജ്|സ്കൂൾ|कॉलेज|स्कूल)/i,
    operations: 'Admission lead intake, prospectus delivery, eligibility & fee FAQs, campus visit scheduling, document collection, and fee reminders.',
    problems: ['Thousands of peak-season Instagram/ad inquiries unanswered', 'Counselors repeating identical hostel/fee answers 200 times daily', 'Student drop-off before document submission', 'Manual fee due chasing'],
    solutions: [
      { title: '24/7 Multilingual Admissions Counselor', what: 'Instant IG/WA answers on courses, eligibility, hostel & campus', how: 'Replies in English, Tamil, Malayalam & Hindi and shares verified course facts', solves: 'Overloaded admissions desks in peak season', benefit: 'Zero cold admission inquiries' },
      { title: 'Department Prospectus Auto-DM', what: 'Sends exact course brochure & syllabus on keyword/interest', how: 'Maps student interest (Engineering, MBA, Arts, NEET) to matching brochure', solves: 'Manual PDF sending by counselors', benefit: 'Faster student engagement' },
      { title: 'Document & Eligibility Checklist', what: 'Pre-qualifies marksheet readiness, city & parent phone', how: 'Collects structured applicant data before counselor call', solves: 'Counselors spending hours on unqualified calls', benefit: 'Higher counseling conversion' },
      { title: 'Campus Visit & Counseling Booking', what: 'Schedules parent-student visits or 15-min video syncs', how: 'Captures preferred slot, email & WhatsApp and alerts assigned counselor', solves: 'Missed walk-in follow-ups', benefit: 'Organized admission pipeline' },
      { title: 'Student Fee & Attendance Alerts', what: 'Automated term-fee reminders & parent notices', how: 'Sends polite schedule & fee alerts from approved institute records', solves: 'Delayed collections and missed circulars', benefit: 'Smoother administration' }
    ],
    story: 'Imagine 500 students commenting on your admission Reel in one week. Every student immediately receives the exact department prospectus in their preferred language, answers 3 eligibility questions, and gets routed directly to the right counselor with their parent’s contact.',
    stack: ['Instagram + WhatsApp API', 'CRM / Admissions DB', 'Google Sheets / Portal', 'Automated Email/Calendar'],
    limitations: 'Official seat offers, scholarships, and fee concessions must always be issued by human admissions staff.'
  },
  {
    id: 'logistics',
    docTopic: 'general',
    scale: 'Fleets, Couriers & Warehouses',
    name: 'Logistics, Transport & Cold-Chain',
    keywords: /(logistic|transport|fleet|truck|lorry|van|courier|warehouse|godown|cold chain|pod|dispatch|லாரி|ലോജിസ്റ്റിക്സ്|लॉजिस्टिक्स|ट्रांसपोर्ट)/i,
    operations: 'Booking & LR creation, beat/route planning, vehicle dispatch, Proof of Delivery (POD) collection, cold-chain monitoring, and transporter billing.',
    problems: ['Drivers forgetting signed POD bills, delaying invoicing', 'Customers calling repeatedly for truck ETA', 'Cold-chain/warehouse expiry missed', 'Manual trip-sheet reconciliation'],
    solutions: [
      { title: 'Driver WhatsApp POD Photo Sync', what: 'Instant Proof-of-Delivery attachment to invoice ID', how: 'Driver sends photo of signed LR/bill on WhatsApp; system logs & matches it automatically', solves: 'Missing paper PODs holding up client payments', benefit: 'Faster billing and cash collection' },
      { title: 'Automated Dispatch & ETA Alerts', what: 'Proactive LR number & dispatch messages to consignees', how: 'Triggers WhatsApp alert when vehicle departs with driver/LR details', solves: 'Constant "Where is my lorry?" phone calls', benefit: 'Happier B2B clients' },
      { title: 'Beat & Load Booking Intake', what: 'Structured WhatsApp booking desk for regular consignors', how: 'Collects pickup, drop, weight & material type cleanly', solves: 'Messy phone/WhatsApp booking errors', benefit: 'Cleaner daily route planning' },
      { title: 'Warehouse FIFO & Space Dashboard', what: 'Rack/batch age alerts and bay readiness view', how: 'Highlights oldest pallets/cold-chain lots first', solves: 'Godown bottlenecks and expiry losses', benefit: 'Better warehouse utilization' },
      { title: 'Trip Expense & Invoice Automation', what: 'Digital trip-sheet & freight bill drafting', how: 'Aggregates diesel, toll & POD status for accounts review', solves: 'End-of-month trip reconciliation headaches', benefit: 'Clear per-trip profitability' }
    ],
    story: 'Imagine every truck driver snapping a photo of the signed delivery bill on WhatsApp the moment unloading finishes — it attaches straight to the invoice, accounts bills the client the same day, and clients stop calling for LR updates.',
    stack: ['WhatsApp API', 'OCR / Structured Form', 'Fleet/Warehouse Dashboard', 'Accounting/ERP Export'],
    limitations: 'Live GPS tracking requires integration with your existing GPS hardware vendor API.'
  },
  {
    id: 'real_estate',
    docTopic: 'general',
    scale: 'Builders, Brokers & Interiors',
    name: 'Real Estate, Builders & Interior Design',
    keywords: /(real estate|property|plot|villa|apartment|flat|builder|interior|architect|site visit|நிலம்|வீடு|റിയൽ എസ്റ്റേറ്റ്|प्रॉपर्टी|रियल एस्टेट)/i,
    operations: 'Instagram/portal lead generation, brochure & floor-plan sharing, budget/location qualification, site-visit scheduling, and payment milestone follow-ups.',
    problems: ['Reel PRICE/DETAILS comments unanswered for days', 'Sales reps calling window-shoppers with mismatched budgets', 'Missed site-visit confirmations', 'Client progress updates delayed during construction/interiors'],
    solutions: [
      { title: 'Reel Comment → Instant Brochure & Plan DM', what: 'Automatic floor plan & location link delivery on comment', how: 'Sends project overview DM within seconds of someone commenting PRICE or PLAN', solves: 'Leads going cold on property Reels', benefit: 'Captures peak buyer curiosity' },
      { title: 'Smart Budget & Area Qualifier', what: 'Friendly 3-question buyer qualification in EN/TA/ML/HI', how: 'Asks preferred location, unit type/budget, and buying timeline naturally', solves: 'Sales team wasting hours on mismatch calls', benefit: 'Reps call only qualified buyers' },
      { title: 'Site Visit Booking & Map Reminder', what: 'Automated slot scheduling + 3-hour pre-visit Maps reminder', how: 'Books visit slot, alerts closer on Telegram/WhatsApp, and sends pin to buyer', solves: 'Site-visit no-shows', benefit: 'Higher weekend site-visit turnout' },
      { title: 'CRM & Lead Pipeline Sync', what: 'Zero-leak Google Sheets / CRM tracking per project', how: 'Stores lead budget, source Reel, and follow-up status automatically', solves: 'Hot phone numbers buried in DM requests', benefit: 'Clean multi-agent follow-up' },
      { title: 'Construction / Interior Stage Updates', what: 'Milestone photo & payment-stage notifications to booked clients', how: 'Manager approves stage completion; buyer receives clean update', solves: 'Repeated client progress calls', benefit: 'Higher buyer trust and referrals' }
    ],
    story: 'Imagine launching a villa or interior Reel: 60 people comment "PRICE". Every commenter gets your project guide in seconds, answers budget and preferred area politely in DM, and only serious buyers with confirmed site-visit slots trigger instant Telegram alerts to your sales lead.',
    stack: ['Meta Instagram API', 'WhatsApp API', 'Google Sheets / Custom CRM', 'Calendar & Maps Links'],
    limitations: 'Legal documentation, RERA disclosures, and price negotiations remain strictly human-handled.'
  },
  {
    id: 'hospitality',
    docTopic: 'general',
    scale: 'Resorts, Hotels & Travel',
    name: 'Hospitality, Resorts, Hotels & Travel',
    keywords: /(hotel|resort|homestay|cottage|villa stay|travel|tour|package|ooty|munnar|wayanad|kodaikanal|room|ரிசார்ட்|ഹോംസ്റ്റേ|होटल|रिसॉर्ट)/i,
    operations: 'Room & package inquiries, tariff sharing, availability checks, booking holds, pre-arrival check-in kits, and post-stay reviews.',
    problems: ['Late-night DM tariff inquiries booking elsewhere by morning', 'Staff repeating tariffs, couple/family rules & map pins 50 times a day', 'High OTA commission dependence', 'Manual pre-arrival guest instructions'],
    solutions: [
      { title: '24/7 Multilingual Room & Package Concierge', what: 'Instant IG/WA answers on rooms, views, amenities & packages', how: 'Collects check-in/out dates, adult/kid count & room preference cleanly', solves: 'Lost late-night direct inquiries', benefit: 'More commission-free direct bookings' },
      { title: 'Tailored Photo & Tariff Deck Sender', what: 'Sends matching family, couple, or corporate itinerary guide', how: 'Shares clean package overview based on guest group', solves: 'Manual WhatsApp image forwarding', benefit: 'Faster guest decision-making' },
      { title: 'Booking Hold & Manager Alert', what: 'Instant availability check handoff to property manager', how: 'Pings manager on Telegram/WhatsApp with exact dates & guest contact', solves: 'Double-booking risk and slow response', benefit: 'Quick advance payment confirmation' },
      { title: 'Automated Check-In & Sightseeing Kit', what: 'Sends Google Maps route, check-in rules & local spots 24h before arrival', how: 'Triggers automatically once booking is confirmed', solves: 'Guests calling repeatedly for directions', benefit: 'Smoother arrival experience' },
      { title: 'Post-Checkout Review & Repeat Nudge', what: 'Thank-you message + Google Review link after checkout', how: 'Collects guest feedback before routing happy guests to public reviews', solves: 'Low review volume despite great stays', benefit: 'Stronger local search ranking' }
    ],
    story: 'Imagine a family messaging your resort on Instagram at 11:30 PM for weekend dates. They get room details immediately, share their dates and WhatsApp number, your manager confirms availability in the morning, and check-in directions arrive automatically before travel day.',
    stack: ['Instagram + WhatsApp API', 'Booking Calendar / Sheet', 'Telegram Manager Alerts', 'Custom Booking Website'],
    limitations: 'Live room-inventory sync requires API/iCal support from your channel manager or PMS.'
  },
  {
    id: 'finance',
    docTopic: 'general',
    scale: 'Advisory, Accounting & NBFC/Chits',
    name: 'Finance, Accounting, Tax & Chit/Loan Services',
    keywords: /(finance|loan|tax|gst|audit|ca|chartered|accounting|insurance|investment|chit|nbfc|emi|பணம்|ധനകാര്യ|फाइनेंस|लोन|टैक्स)/i,
    operations: 'Client inquiry intake, KYC/document checklist collection, GST/ITR deadline reminders, EMI/chit due nudges, and portfolio/compliance status.',
    problems: ['Chasing 100+ clients every month for GST bills and bank statements', 'Repetitive eligibility & document-list calls', 'Missed renewal/EMI reminders', 'Scattered client documents across WhatsApp chats'],
    solutions: [
      { title: 'Automated Document Collection Chaser', what: 'Monthly WhatsApp reminders for GST bills, TDS & statements', how: 'Tracks missing client docs and sends polite scheduled reminders until uploaded', solves: 'Last-day GST filing panic and manual chasing', benefit: 'On-time client submissions' },
      { title: '24/7 Eligibility & Document Checklist Bot', what: 'Answers loan, insurance, or registration document requirements', how: 'Collects client business type, income band & city cleanly', solves: 'Endless basic phone inquiries', benefit: 'Advisors talk to prepared clients' },
      { title: 'Consultation & Renewal Booking', what: '15-min review/tax-planning call scheduling with email & WhatsApp', how: 'Captures preferred slot and notifies advisor immediately', solves: 'Lost policy renewal or advisory leads', benefit: 'Higher client retention' },
      { title: 'Client Status & Compliance Dashboard', what: 'Live tracker of filed, pending & missing-doc clients', how: 'Updates cleanly as staff mark tasks complete', solves: 'Spreadsheet confusion during peak tax season', benefit: 'Clear firm capacity visibility' },
      { title: 'Secure Intake & Approval Controls', what: 'Consent-backed data logging with human advisor review', how: 'Never gives unauthorized financial/legal advice; routes sensitive files to verified channels', solves: 'Compliance risk from casual chat promises', benefit: 'Safe, audit-friendly client handling' }
    ],
    story: 'Imagine GST week without your staff calling 80 clients for purchase bills. Automated reminders go out on the 3rd and 7th, clients upload or confirm cleanly, and your dashboard highlights only the few pending accounts needing a personal call.',
    stack: ['WhatsApp API', 'Secure Cloud Storage / Portal', 'Google Sheets / SQL CRM', 'Calendar Sync'],
    limitations: 'Financial advice, underwriting, and statutory filings must always be executed by qualified human professionals.'
  },
  {
    id: 'construction',
    docTopic: 'general',
    scale: 'Contractors, Infra & Materials',
    name: 'Construction, Contracting & Building Materials',
    keywords: /(construct|contractor|civil|building|cement|steel|sand|bricks|renovation|site|boq|கட்டுமானம்|നിർമ്മാണം|कंस्ट्रक्शन|निर्माण)/i,
    operations: 'RFQ/BOQ inquiry intake, material indenting from sites, vendor POs, daily site progress & labour logs, and contractor stage billing.',
    problems: ['Site engineers calling/messaging scattered material indents', 'Delayed vendor quotes slowing site work', 'Daily labour & material logs stuck in site diaries', 'Unbilled extra work or missed stage payments'],
    solutions: [
      { title: 'Site Material Indent Mobile Desk', what: 'Structured WhatsApp/mobile material request from site engineers', how: 'Logs site name, item, quantity & urgency directly into procurement queue', solves: 'Verbal/forgotten cement & steel requests', benefit: 'Zero site stoppage from missed orders' },
      { title: 'Daily Site Progress & Labour Log', what: 'Evening photo + headcount + work-done sync from supervisors', how: 'Compiles site logs automatically into a clean owner dashboard', solves: 'Visiting every site just to know daily progress', benefit: 'Multi-site visibility from one screen' },
      { title: 'Vendor Quote & PO Tracker', what: 'Compares supplier quotes and tracks approved PO deliveries', how: 'Flags delayed deliveries before concreting/milestone dates', solves: 'Manual spreadsheet PO chasing', benefit: 'Better material cost control' },
      { title: 'Project Inquiry & BOQ Intake', what: 'Captures client plot size, city, budget & drawings on IG/WA', how: 'Qualifies new villa/commercial leads and books 15-min engineer sync', solves: 'Slow follow-up on renovation/build leads', benefit: 'More qualified project tenders' },
      { title: 'Stage-Payment Milestone Alerts', what: 'Tracks plinth, slab & plastering billing triggers', how: 'Alerts accounts & sends client-approved stage updates', solves: 'Delayed contractor invoicing', benefit: 'Steadier project cashflow' }
    ],
    story: 'Imagine managing 4 construction sites simultaneously: every evening site supervisors submit labour count + 3 photos on mobile, material indents go straight to procurement with your approval gate, and you see all 4 sites on one clean screen.',
    stack: ['WhatsApp API', 'Mobile Web Forms', 'Cloud Photo Storage', 'Project Tracker Dashboard'],
    limitations: 'Structural approvals, BOQ costing, and billing certifications remain strictly with your civil engineers.'
  },
  {
    id: 'automotive',
    docTopic: 'general',
    scale: 'Dealerships, Service & Spares',
    name: 'Automotive, Workshops, Dealerships & Spares',
    keywords: /(auto|car|bike|vehicle|workshop|service center|garage|showroom|tyre|battery|spare|கார்|வாகனம்|വാഹനം|ऑटो|कार|बाइक)/i,
    operations: 'Test-drive/vehicle inquiries, service bay booking, spare-part quotes, job-card status updates, and periodic service/insurance reminders.',
    problems: ['Customers calling repeatedly "Is my car/bike ready?"', 'Spare-part quote delays on WhatsApp', 'Missed 6-month service & insurance renewal revenue', 'Unorganized test-drive follow-ups'],
    solutions: [
      { title: 'Service Bay & Test-Drive Booking Bot', what: '24/7 WhatsApp/IG slot booking with vehicle model & issue capture', how: 'Assigns bay/advisor slot and sends workshop location pin', solves: 'Busy morning reception phones', benefit: 'Full service bays every day' },
      { title: 'Live Job-Card Status & Ready Alerts', what: 'Automatic WhatsApp update from Washing → QC → Ready for Delivery', how: 'Service advisor taps stage complete; customer gets bill & pickup alert', solves: 'Constant status phone calls', benefit: 'Higher CSI / customer satisfaction' },
      { title: 'Spare-Part Photo Quote Queue', what: 'Organizes mechanic/buyer part photos & chassis numbers cleanly', how: 'Counter staff price parts quickly and send itemized WhatsApp quotes', solves: 'Lost part inquiries in WhatsApp chats', benefit: 'Higher spare-part sales' },
      { title: 'Periodic Service & Insurance Reminders', what: 'Automated 6-month service & annual insurance renewal nudges', how: 'Tracks last service date and invites 1-tap booking', solves: 'Customers drifting to third-party garages', benefit: 'Predictable repeat workshop revenue' },
      { title: 'Showroom Lead Qualifier', what: 'Captures model interest, city, exchange & finance need on IG', how: 'Routes warm buyers straight to sales executives', solves: 'Cold social media ad inquiries', benefit: 'More showroom test drives' }
    ],
    story: 'Imagine a customer booking periodic car service on WhatsApp in 30 seconds, getting an automated "Inspection Complete — Ready for Pickup" message with invoice total at 4 PM, and receiving a friendly 6-month reminder automatically.',
    stack: ['WhatsApp + Instagram API', 'Service Job-Card Tracker', 'Google Sheets / DMS Sync', 'Telegram Advisor Alerts'],
    limitations: 'Diagnostic fault estimation and repair cost approvals must always be verified by your service advisor.'
  },
  {
    id: 'import_export',
    docTopic: 'general',
    scale: 'Exporters & Importers',
    name: 'Import & Export Houses',
    keywords: /(import|export|shipment|container|customs|freight|fob|cif|overseas|buyer|port|bill of lading|ஏற்றுமதி|ഇറക്കുമതി|एक्सपोर्ट|इम्पोर्ट)/i,
    operations: 'Overseas RFQ & sample dispatch, supplier sourcing, export documentation (PI/CI/PL/BL), container tracking, and multi-timezone buyer updates.',
    problems: ['Overseas buyers messaging across time zones with slow replies', 'Sample dispatches not followed up systematically', 'Missing export doc checklists delaying customs clearance', 'Manual container status updates'],
    solutions: [
      { title: '24/7 Multi-Timezone Buyer Concierge', what: 'Instant professional response to overseas inquiries on WA/IG/Web', how: 'Captures product spec, target port, MOQ/container volume & company email', solves: 'Lost international leads overnight', benefit: 'Responsive global first impression' },
      { title: 'Sample Dispatch & Follow-Up Tracker', what: 'Logs courier AWB and schedules polite buyer feedback nudges', how: 'Tracks sample delivery and alerts export manager when to follow up', solves: 'Expensive samples forgotten after shipping', benefit: 'Higher sample-to-PO conversion' },
      { title: 'Export Document Checklist Gate', what: 'Tracks PI, Commercial Invoice, Packing List, COO & BL readiness', how: 'Flags missing compliance docs before port cutoff dates', solves: 'Costly container detention or customs delays', benefit: 'Smoother port clearances' },
      { title: 'Supplier & Factory Consolidation Hub', what: 'Unifies supplier readiness across multiple domestic vendors', how: 'Logs vendor inspection & packing milestones on one dashboard', solves: 'Chasing 5 suppliers for one export shipment', benefit: 'On-time stuffing' },
      { title: 'Buyer Milestone & Shipment Digests', what: 'Drafts clean production & vessel status updates for approval', how: 'Export coordinator approves and sends cleanly', solves: 'Repetitive buyer status emails', benefit: 'Stronger long-term buyer retention' }
    ],
    story: 'Imagine a European or Middle East buyer inquiring at 2 AM IST. Your assistant captures their target port, container volume, and email professionally, logs the sample AWB, tracks every export document before port cutoff, and alerts you instantly on Telegram.',
    stack: ['Custom Export CRM / Portal', 'WhatsApp + Email Workflows', 'Courier/Port Tracking Webhooks', 'n8n / Node.js'],
    limitations: 'Customs declarations, HS codes, and banking/LC terms must always be verified by licensed CHA/export staff.'
  },
  {
    id: 'restaurants',
    docTopic: 'general',
    scale: 'Cafes, Cloud Kitchens & Restaurants',
    name: 'Restaurants, Cafes & Cloud Kitchens',
    keywords: /(restaurant|cafe|cloud kitchen|food delivery|catering|biryani|hotel food|table booking|menu|zomato|swiggy|உணவகம்|ഹോട്ടൽ|रेस्टोरेंट|कैफे)/i,
    operations: 'Table reservations, direct takeaway/WhatsApp orders, bulk catering inquiries, daily kitchen prep inventory, and guest review collection.',
    problems: ['Paying heavy aggregator commissions on repeat local diners', 'Slow replies to party/catering DM inquiries', 'Manual table booking confusion on weekends', 'Kitchen stockouts mid-service'],
    solutions: [
      { title: 'Direct WhatsApp Menu & Zero-Commission Ordering', what: 'Repeat diners order takeaway/direct delivery via WhatsApp', how: 'Shares clean menu, captures address/pickup time, and sends order straight to kitchen display/printer', solves: 'High 25–30% aggregator commissions on repeat customers', benefit: 'Higher margin per order' },
      { title: 'Table Reservation & Party Inquiry Bot', what: 'Instant IG/WA booking for tables, birthdays & corporate catering', how: 'Collects guest count, date/time, veg/non-veg preference & phone', solves: 'Missed weekend table & bulk catering leads', benefit: 'Fuller dining rooms and bulk orders' },
      { title: 'Reel Comment → Menu & Location DM', what: 'Foodies commenting LOCATION or MENU get instant map & offer', how: 'Turns viral food Reels directly into footfall', solves: 'Manual DM replies during rush hours', benefit: 'More weekend walk-ins' },
      { title: 'Daily Kitchen Par-Level Stock Alerts', what: 'Tracks key perishables & alerts manager before evening rush', how: 'Simple end-of-shift count flags low items for morning purchase', solves: 'Surprise mid-service menu stockouts', benefit: 'Smoother kitchen operations' },
      { title: 'QR Feedback & Google Review Loop', what: 'Captures diner feedback cleanly after meal/delivery', how: 'Resolves unhappy experiences privately and invites happy guests to Google Reviews', solves: 'Silent bad experiences hurting ratings', benefit: 'Stronger local rating' }
    ],
    story: 'Imagine a foodie watching your restaurant Reel, commenting "MENU", immediately getting your location pin & weekend special in DM, booking a table for 6, and leaving a 5-star review automatically after dining.',
    stack: ['Instagram + WhatsApp API', 'Direct Ordering Web Menu', 'POS / Kitchen Ticket Integration', 'Google Sheets / CRM'],
    limitations: 'Direct POS auto-printing requires an API-enabled POS or lightweight bridge printer.'
  },
  {
    id: 'professional_services',
    docTopic: 'general',
    scale: 'Agencies, Consultants & Legal/IT',
    name: 'Professional Services, Agencies & Consultants',
    keywords: /(agency|consultant|lawyer|legal|architect|marketing|hr|recruitment|freelance|service business|audit|பயிற்சி|ഏജൻസി|कंसल्टेंट|एजेंसी)/i,
    operations: 'Inbound lead discovery, proposal drafting, onboarding checklists, milestone tracking, client reporting, and retainer invoicing.',
    problems: ['Founders spending hours repeating the same discovery calls', 'Slow manual proposal & onboarding follow-ups', 'Scattered client files across emails and chats', 'Late retainer renewals'],
    solutions: [
      { title: 'AI Discovery & Lead Qualification Concierge', what: 'Understands client scope, timeline & budget before founder call', how: 'Answers common service FAQs cleanly and invites serious prospects to book a 15-min sync', solves: 'Unqualified discovery calls eating founder hours', benefit: 'More time for billable delivery' },
      { title: 'Automated Client Onboarding Workflow', what: 'Collects brand assets, briefs & access checklists in 1 flow', how: 'Creates project folder, sheet/CRM card & welcome message automatically', solves: 'Messy back-and-forth onboarding emails', benefit: 'Faster project kickoffs' },
      { title: 'Milestone & Retainer Payment Reminders', what: 'Automated invoice & deliverable status notifications', how: 'Pings client cleanly when phase milestones or monthly retainers are due', solves: 'Delayed client sign-offs and payments', benefit: 'Predictable monthly cashflow' },
      { title: 'Automated Weekly Client Reporting', what: 'Pulls key metrics/progress into clean client digests', how: 'Aggregates sheet/analytics data for account manager review', solves: 'Hours spent formatting Friday status slides', benefit: 'Happier retainer clients' },
      { title: 'Custom Client Portal & CRM', what: 'Branded web portal for client tickets, docs & approvals', how: 'Centralizes deliverables, invoices & communication in one login', solves: 'Lost WhatsApp approvals', benefit: 'Premium agency experience' }
    ],
    story: 'Imagine an inbound client messaging your agency on Instagram. Your AI consultant explains your services, answers technical questions naturally, qualifies their requirement, and books a 15-minute consultation only when there is a real fit.',
    stack: ['Custom Web Portal / CRM', 'n8n / Node.js', 'Google Workspace / Notion APIs', 'WhatsApp & Telegram Alerts'],
    limitations: 'Custom pricing and legal SOW terms must always be reviewed and approved by the founder.'
  }
];

export const SOFTWARE_SERVICES_KB = [
  {
    id: 'websites_ecommerce',
    name: 'Websites, WordPress & E-Commerce Development',
    keywords: /(website|web site|wordpress|woocommerce|shopify|landing page|e-commerce|ecommerce|storefront|portfolio site|வெப்சைட்|വെബ്സൈറ്റ്|वेबसाइट)/i,
    summary: 'High-speed business websites, WordPress/WooCommerce sites, Shopify stores, and custom Next.js/React storefronts.',
    howItWorks: 'We design mobile-first pages, connect payment gateways/WhatsApp inquiry buttons, set up SEO basics, and link order/form submissions straight into your CRM or Google Sheet.',
    stack: 'WordPress, WooCommerce, Shopify, HTML/CSS/JS, React/Next.js, Cloud Hosting',
    scopeNote: 'Exact timeline & cost depend on number of pages, custom design, and payment/shipping integrations — Mithran can review your exact scope on a quick call.'
  },
  {
    id: 'custom_apps_crm_erp',
    name: 'Custom Web Apps, CRM, ERP & Inventory Systems',
    keywords: /(software|custom app|web app|crm|erp|inventory|billing|pos|tally|zoho|portal|management system|saas|சாப்ட்வேர்|സോഫ്റ്റ്‌വെയർ|सॉफ्टवेयर|सीआरएम)/i,
    summary: 'Tailored internal web apps, CRM pipelines, inventory & batch trackers, and ERP/accounting integrations.',
    howItWorks: 'Instead of forcing your team into bloated off-the-shelf tools, we build a clean role-based web system (Sales, Floor, QA, Owner) backed by PostgreSQL/SQL or synced with Tally/Zoho/Sheets.',
    stack: 'Node.js, Python, React, PostgreSQL/SQLite, REST/GraphQL APIs',
    scopeNote: 'We inspect your existing billing/ERP export or API capability before committing to deep two-way sync.'
  },
  {
    id: 'dashboards_reporting',
    name: 'Business Dashboards & Automated Reporting',
    keywords: /(dashboard|report|reporting|analytics|power bi|kpi|summary|chart|excel automation|டேஷ்போர்டு|ഡാഷ്ബോർഡ്|डैशबोर्ड|रिपोर्ट)/i,
    summary: 'Live owner command dashboards and automated daily/weekly PDF, WhatsApp, or Telegram business reports.',
    howItWorks: 'Pulls order, stock, production, and receivables data automatically from your sheets, forms, or database into one clean mobile-friendly dashboard.',
    stack: 'Web Dashboards, Google Sheets Automation, Python Data Pipelines, Telegram/WhatsApp Digests',
    scopeNote: 'Clean data input habits (or automated capture) ensure dashboard numbers stay reliable.'
  },
  {
    id: 'automation_chatbots_api',
    name: 'AI Chatbots, n8n, WhatsApp, Telegram, Python & APIs',
    keywords: /(chatbot|ai bot|agent|n8n|make|zapier|whatsapp|telegram|google sheet|api|webhook|python|automation|ஆட்டோமேஷன்|ഓട്ടോമേഷൻ|ऑटोमेशन|चैटबॉट)/i,
    summary: 'Official Meta Instagram/WhatsApp bots, Gemini/LLM assistants, n8n workflows, Python scripts, and custom API bridges.',
    howItWorks: 'Connects official webhooks (Instagram, WhatsApp, Forms, Stores) through verified backend logic or n8n into AI reasoning, database memory, Telegram alerts, and Google Sheets.',
    stack: 'Official Meta Graph API, Google Gemini, n8n, Node.js, Python, REST Webhooks',
    scopeNote: 'All social automations use authorized official APIs (never risky unofficial scraping).'
  },
  {
    id: 'cloud_security',
    name: 'Cloud Hosting, Cybersecurity & Vulnerability Management',
    keywords: /(cloud|host|hosting|render|aws|vps|docker|security|cyber|cybersecurity|vulnerability|pentest|ssl|backup|பாதுகாப்பு|സെക്യൂരിറ്റി|सिक्योरिटी|क्लाउड)/i,
    summary: 'Reliable cloud deployments, environment/secret hardening, webhook signature checks, and basic vulnerability review.',
    howItWorks: 'Sets up automated cloud hosting, HTTPS, HMAC webhook verification, access controls, and regular vulnerability checks for web apps and APIs.',
    stack: 'Render, AWS/Cloud VPS, Linux, HTTPS/TLS, OWASP Checks',
    scopeNote: 'For specialized compliance audits or enterprise penetration testing, Mithran reviews your exact infrastructure requirements first before confirming scope.'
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

export function detectSoftwareServices(text = '') {
  const hay = String(text || '').trim();
  if (!hay) return [];
  return SOFTWARE_SERVICES_KB.filter((s) => s.keywords.test(hay)).slice(0, 3);
}

export function getIndustryById(id) {
  return INDUSTRY_KB.find((i) => i.id === id) || null;
}
