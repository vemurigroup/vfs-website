// Translation coverage check — `npm run test:i18n` (run from main/).
// Collects every string the app passes to t(): literal t('...') calls plus
// the data arrays rendered via t(item.x), JSX props like <SectionHead
// title="..." />, and Partner Hub section headings from public/partner-data/partners.json.
// Fails (exit 1) if any string is missing from any language, or if a
// language's text contains another Indian script (copy/paste slips).
// --dump writes the missing strings to $OUT (default missing.json).
import fs from 'fs'
import path from 'path'
import { pathToFileURL } from 'url'

const { translations } = await import(pathToFileURL(path.resolve('src/i18n/translations.js')).href + '?' + Date.now())
const files = fs.readdirSync('src/components').filter(f => f.endsWith('.jsx')).map(f => 'src/components/' + f).concat(['src/App.jsx'])

export function extract() {
  const keys = new Map()
  const re = /\bt\(\s*(['"`])((?:\\.|(?!\1)[\s\S])*?)\1\s*\)/g
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8')
    let m
    while ((m = re.exec(s))) {
      let k = m[2]
      if (m[1] !== '`') k = k.replace(/\\(['"\\])/g, '$1')
      if (!keys.has(k)) keys.set(k, new Set())
      keys.get(k).add(path.basename(f))
    }
  }
  // Dynamic t(obj.prop) / t(item): pull string values out of the data
  // arrays those calls iterate over.
  const add = (k, f) => { if (!k.trim()) return; if (!keys.has(k)) keys.set(k, new Set()); keys.get(k).add(f) }

  // Conditional wording: t(FLAG ? 'one' : 'other') — both sides are rendered
  // depending on the flag, so both must be translated.
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8')
    for (const m of s.matchAll(/\bt\(\s*[\w.!]+\s*\?\s*(['"])((?:\\.|(?!\1).)*)\1\s*:\s*(['"])((?:\\.|(?!\3).)*)\3\s*\)/g)) {
      add(m[2].replace(/\\(['"\\])/g, '$1'), path.basename(f))
      add(m[4].replace(/\\(['"\\])/g, '$1'), path.basename(f))
    }
  }
  const unq = (q, k) => (q === '`' ? k : k.replace(/\\(['"\\])/g, '$1'))
  const STR = `(['"\`])((?:\\\\.|(?!\\1)[^\\\\])*?)\\1`
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8')
    const base = path.basename(f)
    const dyn = [...new Set([...s.matchAll(/\bt\(\s*([a-zA-Z_][\w.]*)\s*\)/g)].map(m => m[1]))]
    const props = new Set(dyn.map(d => d.split('.').pop()))
    const bare = dyn.some(d => !d.includes('.'))
    for (const p of props) {
      for (const m of s.matchAll(new RegExp(`\\b${p}\\s*:\\s*${STR}`, 'g'))) add(unq(m[1], m[2]), base)
      // JSX props on in-file helper components, e.g. <SectionHead title="..." />
      if (/^[a-z]+$/.test(p)) for (const m of s.matchAll(new RegExp(`<[A-Z]\\w*[^>]*?\\s${p}=(")([^"]*)"`, 'g'))) add(m[2], base)
    }
    if (bare) {
      // arrays under features:/items: and inline [ ... ].map((item
      const arrays = [...s.matchAll(/\b(?:features|items)\s*:\s*\[([\s\S]*?)\]/g)].map(m => m[1])
      for (const m of s.matchAll(/\[([^[\]]*?)\]\s*\.map\(\(\s*item/g)) arrays.push(m[1])
      for (const a of arrays) for (const m of a.matchAll(new RegExp(STR, 'g'))) add(unq(m[1], m[2]), base)
    }
  }
  // Sentence-like UPPER_CASE string constants in components (e.g. the chat
  // assistant's GREETING / FALLBACK), rendered via t(message.text).
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8')
    for (const m of s.matchAll(/^const [A-Z][A-Z0-9_]*\s*=\s*(['"])((?:\\.|(?!\1).)*)\1/gm)) {
      if (/\s/.test(m[2]) && m[2].length > 15) add(m[2].replace(/\\(['"\\])/g, '$1'), path.basename(f))
    }
  }

  // Chat assistant knowledge base (src/data/chatbotKnowledge.js): every
  // label and answer is shown via t(); keywords/targets are not.
  const kb = fs.readFileSync('src/data/chatbotKnowledge.js', 'utf8').split(/\r?\n/).filter(l => !/^\s*\/\//.test(l)).join('\n')
  for (const m of kb.matchAll(/\b(label|answer)\s*:\s*(['"])((?:\\.|(?!\2).)*)\2/g)) add(m[3].replace(/\\(['"\\])/g, '$1'), 'chatbotKnowledge.js')

  // WhatsApp team topics (src/data/whatsappTeam.js, rendered via t(member.role)).
  // Only live entries — the commented-out example is skipped.
  const team = fs.readFileSync('src/data/whatsappTeam.js', 'utf8').split(/\r?\n/).filter(l => !/^\s*\/\//.test(l)).join('\n')
  for (const m of team.matchAll(/\brole\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/g)) add(m[2].replace(/\\(['"\\])/g, '$1'), 'whatsappTeam.js')

  // PartnerHub section headings come from JSON
  for (const sec of JSON.parse(fs.readFileSync('public/partner-data/partners.json', 'utf8'))) {
    if (sec.title) add(sec.title, 'partners.json')
    if (sec.tag) add(sec.tag, 'partners.json')
  }
  return keys
}

// Brand/product names (shown as-is in every language) and strings that only
// appear in commented-out code.
const SKIP = new Set([
  'Volt Money', 'Quicklend', 'Yenmo', 'NJ Capital', 'Mirae Asset', 'Lark FinServ',
  'SIF India', 'MeraSIF', 'SIF360', 'SIFcase', 'AMFI SIF Factsheets', 'AMFI SIF Online Centre',
  'Mutual Fund Returns', 'PPF Calculator', 'EPF Calculator', 'RD Calculator', 'EMI Calculator', 'NPS Calculator', 'Income Tax Calculator',
  'Check projected returns for lumpsum or SIP in mutual funds.', 'Estimate Public Provident Fund maturity with 15-year lock-in.',
  'Calculate Employee Provident Fund balance at retirement.', 'Forecast your recurring deposit maturity value.',
  'Find your monthly EMI for home, car, or personal loans.', 'Project your National Pension System corpus and pension.',
  'Estimate your tax liability under old and new regimes.', 'Free Financial Plan'
])
const keys = extract()
for (const k of SKIP) keys.delete(k)
const langs = Object.keys(translations)
console.log('strings passed to t():', keys.size)
let missingTotal = 0
for (const l of langs) {
  const miss = [...keys.keys()].filter(k => !(k in translations[l]))
  missingTotal += miss.length
  console.log(`  ${l}: ${Object.keys(translations[l]).length} entries, ${miss.length} missing`)
}
if (missingTotal) {
  const byFile = {}
  for (const [k, fs_] of keys) if (langs.some(l => !(k in translations[l]))) for (const f of fs_) byFile[f] = (byFile[f] || 0) + 1
  console.log('missing strings by file:', byFile)
}

// Each language may only use its own Indian script (plus Latin/punctuation).
const SCRIPT = { hi: [0x0900, 0x097F], te: [0x0C00, 0x0C7F], ta: [0x0B80, 0x0BFF], kn: [0x0C80, 0x0CFF], ml: [0x0D00, 0x0D7F] }
const mixed = []
for (const [l, d] of Object.entries(translations)) {
  for (const [k, v] of Object.entries(d)) {
    const bad = [...v].find(ch => { const c = ch.codePointAt(0); return c >= 0x0900 && c <= 0x0DFF && !(c >= SCRIPT[l][0] && c <= SCRIPT[l][1]) })
    if (bad || /[ऀ-෿][a-z]{2,}[ऀ-෿]/.test(v)) mixed.push(`${l}: ${k.slice(0, 60)}`)
  }
}
console.log(mixed.length ? `mixed-script entries:\n  ${mixed.join('\n  ')}` : 'no mixed-script entries')

if (process.argv.includes('--dump')) {
  const miss = [...keys.keys()].filter(k => langs.some(l => !(k in translations[l])))
  fs.writeFileSync(process.env.OUT || 'missing.json', JSON.stringify(miss, null, 1))
  console.log('dumped', miss.length)
}

process.exitCode = missingTotal || mixed.length ? 1 : 0
