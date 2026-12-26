// Knowledge base for the website chat assistant (ChatAssistant.jsx).
// Rule-based and fully in the browser — no AI service, no API key, nothing
// sent anywhere. Edit answers here; guide: docs/CHAT-ASSISTANT.md
//
// Every `label` and `answer` is shown through t(), so new or changed wording
// must be translated in src/i18n/translations.js for all 5 languages
// (`npm run test:i18n` fails otherwise). `keywords` are matched against what
// the visitor types (lower-case, partial words allowed) and are not shown.
//
// Action types:
//   section   scroll to a home-page section id (switches to home first)
//   view      open an app view: 'sif' | 'vfs-benefits'
//   link      open an external URL in a new tab
//   whatsapp  open WhatsApp to the first person in whatsappTeam.js, with the topic
//   callback  scroll to the call-back form (#contact)
//
// Compliance (AMFI Code of Conduct): answers describe services and processes
// only — no fund recommendations, no return figures or "safe/guaranteed"
// claims, no adviser-type wording. The `advice` intent handles
// "which fund should I buy" questions.

export const TOPICS = [
  {
    id: 'mf',
    label: 'Mutual Funds & SIP',
    keywords: ['mutual', 'fund', 'sip', 'mf', 'folio', 'lumpsum', 'lump sum', 'equity', 'debt fund', 'hybrid', 'elss', 'stp', 'swp', 'redeem', 'redemption'],
    answer: "We help you start SIPs or lump-sum investments in mutual funds, open new folios or bring existing ones across, and set up STP/SWP. You can track everything on the VFS web login and app. Investments through us are in Regular Plans.",
    actions: [
      { type: 'link', label: 'VFS Web Login', target: 'https://vfs.vemurigroup.in/' },
      { type: 'section', label: 'Calculators', target: 'sip' },
      { type: 'whatsapp', label: 'Talk to us', target: 'Mutual Funds & SIP' },
    ],
  },
  {
    id: 'sif',
    label: 'Specialized Investment Funds (SIF)',
    keywords: ['sif', 'specialized', 'specialised', 'long short', 'long-short', '10 lakh', 'pms'],
    answer: "SIFs are SEBI-regulated strategies that sit between mutual funds and PMS — equity long-short, specialised debt and hybrid. The minimum is ₹10 lakh per PAN across strategies of the same SIF. Our SIF page explains strategies, risks and the AMC directory, and has a SIF calculator.",
    actions: [
      { type: 'view', label: 'More about SIF', target: 'sif' },
      { type: 'whatsapp', label: 'Talk to us', target: 'Specialized Investment Funds (SIF)' },
    ],
  },
  {
    id: 'insurance',
    label: 'Insurance',
    keywords: ['insurance', 'insure', 'term', 'life cover', 'health', 'medical', 'mediclaim', 'floater', 'policy', 'motor', 'car insurance', 'bike', 'travel', 'general insurance', 'bima'],
    answer: "We help with term life insurance, health insurance (family floater and super top-up) and general insurance such as motor, home and travel, through our insurance partners. Insurance is the subject matter of solicitation.",
    actions: [
      { type: 'link', label: 'Check Plans', target: 'https://sitaramaranganadharamanujadasuvemuri.axismaxlife.agency/website/' },
      { type: 'whatsapp', label: 'Get a Quote', target: 'Insurance' },
    ],
  },
  {
    id: 'nps',
    label: 'NPS & Retirement',
    keywords: ['nps', 'pension', 'retire', 'retirement', '80ccd', 'pfrda', 'atal'],
    answer: "We help you open an NPS account, contribute, and switch fund managers, and help you work towards retirement using NPS together with mutual fund SIPs. NPS returns are market-linked and not guaranteed.",
    actions: [
      { type: 'link', label: 'NPS Login', target: 'https://tinyurl.com/vfsnps' },
      { type: 'whatsapp', label: 'Talk to us', target: 'NPS & Retirement' },
    ],
  },
  {
    id: 'loans',
    label: 'Loans',
    keywords: ['loan', 'borrow', 'lamf', 'pledge', 'against mutual', 'against shares', 'home loan', 'housing', 'personal loan', 'emi', 'credit', 'sme', 'msme', 'business loan', 'working capital', 'funding'],
    answer: "Through our lending partners we can help with loans against mutual funds or shares (without selling your investments), home loans, personal loans and SME business loans. We act only as a referral partner — the bank or NBFC decides the loan, rate and terms.",
    actions: [
      { type: 'section', label: 'Services', target: 'services' },
      { type: 'whatsapp', label: 'Talk to us', target: 'Loans' },
    ],
  },
  {
    id: 'fixed-income',
    label: 'Bonds, FD, Gold & Silver',
    keywords: ['bond', 'fd', 'fixed deposit', 'deposit', 'gold', 'silver', 'sgb', 'fixed income', 'interest'],
    answer: "We can help you explore government, corporate and RBI bonds, fixed deposits, and digital gold and silver through our partners.",
    actions: [
      { type: 'link', label: 'Explore Bonds', target: 'https://ndxfinserv.com/signUp/NDX0001197' },
      { type: 'link', label: 'Explore Investments', target: 'https://qrcode.batuk.gold/partner/?ref=SRRRV461' },
      { type: 'whatsapp', label: 'Talk to us', target: 'Bonds, FD, Gold & Silver' },
    ],
  },
  {
    id: 'private-equity',
    label: 'Private Equity',
    keywords: ['private equity', 'private market', 'pre-ipo', 'pre ipo', 'unlisted', 'startup', 'angel invest'],
    answer: "We can connect you with private-market opportunities through our partner. These are not mutual fund products — they are high risk and illiquid, and we act as a referral partner. Talk to us for details.",
    actions: [
      { type: 'whatsapp', label: 'Talk to us', target: 'Private Equity' },
      { type: 'callback', label: 'Request a Call Back', target: 'contact' },
    ],
  },
  {
    id: 'global',
    label: 'Global Investing',
    keywords: ['global', 'international', 'gift city', 'gift', 'ifsc', 'us stock', 'usa', 'foreign', 'overseas', 'nasdaq'],
    answer: "For international exposure we can help you invest through GIFT City's IFSC route, and open a demat account for US stocks through our partner.",
    actions: [
      { type: 'link', label: 'GIFT City Overview', target: 'https://tinyurl.com/dspgiftcity' },
      { type: 'whatsapp', label: 'Talk to us', target: 'Global Investing' },
    ],
  },
  {
    id: 'goals',
    label: 'Goal-based Investing',
    keywords: ['goal', 'child', 'children', 'education', 'college', 'marriage', 'house', 'emergency', 'asset allocation', 'diversif', 'wealth', 'future'],
    answer: "We help you map investments to specific goals — children's education, retirement, an emergency fund, or a balanced asset allocation — and review them every year. Use the calculators to see what a goal may need.",
    actions: [
      { type: 'section', label: 'Solutions', target: 'solutions' },
      { type: 'section', label: 'Calculators', target: 'sip' },
    ],
  },
  {
    id: 'kyc',
    label: 'KYC & EPF Help',
    keywords: ['kyc', 'ckyc', 'pan', 'aadhaar', 'aadhar', 'document', 'verify', 'validation', 'epf', 'pf', 'provident', 'uan', 'nominee', 'nomination'],
    answer: "We can help you complete or update your KYC, check whether your KYC is valid, and assist with EPF/PF queries and nominee updates.",
    actions: [
      { type: 'section', label: 'KYC Services', target: 'kyc' },
      { type: 'whatsapp', label: 'Talk to us', target: 'KYC & EPF Help' },
    ],
  },
  {
    id: 'calculators',
    label: 'Calculators',
    keywords: ['calculator', 'calculate', 'calc', 'compute', 'how much', 'inflation', 'returns calc'],
    answer: "Our free calculators cover SIP, lump sum, SIF allocation, SWP, FD, inflation, and a SIP → waiting → SWP planner. Results are illustrative only.",
    actions: [
      { type: 'section', label: 'Calculators', target: 'sip' },
    ],
  },
  {
    id: 'records',
    label: 'MyFamilyRecords',
    keywords: ['record', 'vault', 'myfamilyrecords', 'family records', 'documents store', 'locker'],
    answer: "MyFamilyRecords keeps your family's policies, investments, identity documents and nominee details in one secure, encrypted place, so your family can find them when it matters.",
    actions: [
      { type: 'link', label: 'Open MyFamilyRecords', target: 'https://myfamilyrecords.vemurigroup.in/' },
    ],
  },
  {
    id: 'vfs-office',
    label: 'VFS Office (for distributors)',
    keywords: ['vfs office', 'distributor', 'mfd', 'backoffice', 'back office', 'gst', 'invoice', 'commission invoice', 'arn holder'],
    answer: "VFS Office is our online backoffice for mutual fund distributors — GST and commission invoicing, client calculators, AMC information and reports. Every feature is free.",
    actions: [
      { type: 'view', label: 'VFS Office Benefits', target: 'vfs-benefits' },
    ],
  },
  {
    id: 'contact',
    label: 'Contact Us',
    keywords: ['contact', 'call', 'phone', 'number', 'whatsapp', 'email', 'mail', 'address', 'office', 'location', 'visit', 'meet', 'timing', 'hours'],
    answer: "Call or WhatsApp +91 98862 91668, or email vemurifin@gmail.com. Our office is in ITI Colony, Bengaluru. We usually reply Monday to Saturday, 10 AM to 7 PM.",
    actions: [
      { type: 'whatsapp', label: 'Chat on WhatsApp', target: 'a query' },
      { type: 'callback', label: 'Request a Call Back', target: 'contact' },
    ],
  },
]

// Common questions — matched by keywords only (no menu button).
export const FAQS = [
  {
    id: 'advice',
    keywords: ['which fund', 'best fund', 'best mutual', 'recommend', 'suggest', 'should i invest', 'should i buy', 'top fund', 'good fund', 'where to invest', 'advice', 'advise', 'tips', 'stock tip',
      'best private', 'best sif', 'best stock', 'best share', 'best scheme', 'best plan', 'best investment', 'best portfolio',
      'which stock', 'which share', 'which sif', 'which scheme', 'which plan', 'good investment', 'worth investing', 'how much return'],
    answer: "We're an AMFI-registered Mutual Fund Distributor, so we don't give investment advice or recommend specific funds here. We can explain how products work, share scheme documents, and help you understand your options — please talk to us for that.",
    actions: [
      { type: 'whatsapp', label: 'Talk to us', target: 'choosing investments' },
    ],
  },
  {
    id: 'guarantee',
    keywords: ['guarantee', 'guaranteed', 'assured', 'safe', 'risk free', 'risk-free', 'loss', 'fixed return', 'sure return'],
    answer: "No. Mutual fund returns are market-linked and not guaranteed, and the value of your investment can go down as well as up. Mutual Fund investments are subject to market risks, read all scheme related documents carefully.",
    actions: [
      { type: 'section', label: 'Compliance', target: 'compliance' },
    ],
  },
  {
    id: 'charges',
    keywords: ['charge', 'fee', 'fees', 'cost', 'commission', 'expense ratio', 'regular plan', 'direct plan'],
    answer: "We don't charge you a separate fee. Investments through us are in the Regular Plan of a scheme, which includes distributor commission in its expense ratio; Direct Plans, with a lower expense ratio, are available directly from the AMC.",
    actions: [
      { type: 'section', label: 'Compliance', target: 'compliance' },
    ],
  },
  {
    id: 'arn',
    keywords: ['arn', 'amfi', 'registered', 'registration', 'license', 'licence', 'genuine', 'legit', 'trust'],
    answer: "Vemuri Financial Services is the brand name of Sita Rama Ranganadha Ramanujadasu Vemuri, an AMFI-registered Mutual Fund Distributor, ARN-302882.",
    actions: [
      { type: 'section', label: 'Compliance', target: 'compliance' },
    ],
  },
  {
    id: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'good morning', 'good evening', 'vanakkam'],
    answer: "Hello! What would you like to know about? Pick a topic below or type your question.",
    actions: [],
  },
  {
    id: 'thanks',
    keywords: ['thank', 'thanks', 'thx', 'dhanyavad', 'ok bye', 'bye'],
    answer: "You're welcome! Message us on WhatsApp any time if you need more help.",
    actions: [
      { type: 'whatsapp', label: 'Chat on WhatsApp', target: 'a query' },
    ],
  },
]

// Compliance answers win whenever they match at all — "best mutual fund for
// SIP" must get the no-advice answer, not the Mutual Funds topic, even though
// it mentions more MF keywords.
const PRIORITY = ['advice', 'guarantee', 'charges', 'arn']

function score(item, text) {
  let s = 0
  for (const k of item.keywords) {
    // whole-word for short keywords (hi, pf, mf…), substring for longer ones
    // weight: 2 per word, so phrases ('against mutual') outrank single words ('mutual')
    if (k.length <= 3 ? text.includes(` ${k} `) : text.includes(k)) s += 2 * k.split(' ').length
  }
  return s
}

function best(items, text) {
  let top = null
  let topScore = 0
  for (const item of items) {
    const s = score(item, text)
    if (s > topScore) { top = item; topScore = s }
  }
  return top
}

// Best match for free text, or null. Order: compliance FAQs → service topics
// → greeting/thanks.
export function matchIntent(input) {
  const text = ` ${input.toLowerCase().replace(/[^\p{L}\p{N}₹\s-]/gu, ' ').replace(/\s+/g, ' ')} `
  return best(FAQS.filter(f => PRIORITY.includes(f.id)), text)
    || best(TOPICS, text)
    || best(FAQS.filter(f => !PRIORITY.includes(f.id)), text)
}
