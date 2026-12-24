// Headless-browser E2E suite for vfs-website, run against the production build.
//
//   npm run build && npm run test:e2e            (starts its own `vite preview`)
//   node scripts/e2e.mjs http://localhost:4173   (against an already-running server)
//
// Drives Chrome/Edge directly over the DevTools protocol — no Playwright or
// Puppeteer dependency. Browser path: CHROME_PATH env var, else the usual
// Chrome/Edge install locations. Needs Node 22+ (global WebSocket).
import { spawn } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'

const PORT = 9333
const PREVIEW_PORT = 4174
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const CHROME = process.env.CHROME_PATH || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].find(p => fs.existsSync(p))
if (!CHROME) { console.error('No Chrome/Edge found — set CHROME_PATH.'); process.exit(2) }

let BASE = process.argv[2]
let preview
if (!BASE) {
  if (!fs.existsSync('dist/index.html')) { console.error('dist/ missing — run `npm run build` first.'); process.exit(2) }
  preview = spawn(`npx vite preview --port ${PREVIEW_PORT} --strictPort`, { stdio: 'ignore', shell: true })
  BASE = `http://localhost:${PREVIEW_PORT}`
  for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break } catch { /* starting */ } await sleep(500) }
}
const stopPreview = () => { if (preview) { if (process.platform === 'win32') spawn('taskkill', ['/pid', String(preview.pid), '/t', '/f'], { stdio: 'ignore' }); else preview.kill() } }

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'vfs-e2e-'))
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  '--no-first-run', '--no-default-browser-check', '--disable-gpu', '--window-size=1366,900', 'about:blank'], { stdio: 'ignore' })

let ws, nextId = 1
const pending = new Map()
const listeners = []
const errors = []

async function connect() {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
      const page = list.find(t => t.type === 'page')
      if (page) { ws = new WebSocket(page.webSocketDebuggerUrl); break }
    } catch { /* not up yet */ }
    await sleep(200)
  }
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data)
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); if (msg.error) rej(new Error(msg.error.message)); else res(msg.result) }
    else if (msg.method) listeners.forEach(l => l(msg))
  }
  listeners.push((msg) => {
    if (msg.method === 'Runtime.exceptionThrown') errors.push('exception: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).split('\n')[0])
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') errors.push('console.error: ' + msg.params.args.map(a => a.value ?? a.description).join(' ').slice(0, 200))
  })
  await send('Page.enable'); await send('Runtime.enable')
  // Testing a local Apache copy with the shipped .htaccess: pretend TLS is
  // terminated upstream so the force-HTTPS rule doesn't redirect away.
  if (process.env.FORWARDED_HTTPS) { await send('Network.enable'); await send('Network.setExtraHTTPHeaders', { headers: { 'X-Forwarded-Proto': 'https' } }) }
}
const send = (method, params = {}) => new Promise((res, rej) => { const id = nextId++; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })) })
async function ev(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error('eval failed: ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text))
  return r.result.value
}
async function waitFor(expr, ms = 10000) {
  const end = Date.now() + ms
  while (Date.now() < end) { try { if (await ev(expr)) return true } catch { /* page navigating */ } await sleep(100) }
  throw new Error('timeout waiting for: ' + expr)
}
async function go(url, readyExpr = 'document.querySelector("#root")?.children.length > 0') {
  await send('Page.navigate', { url: BASE + url })
  await sleep(300)
  await waitFor(`document.readyState === "complete" && (${readyExpr})`)
  await sleep(400)
}
const text = () => ev('document.body.innerText')
const clickText = (sel, txt) => ev(`(() => { const el = [...document.querySelectorAll(${JSON.stringify(sel)})].find(e => e.textContent.trim().includes(${JSON.stringify(txt)}) && e.offsetParent !== null); if (!el) return false; el.click(); return true })()`)
const setRange = (idx, val, scope = '#sif-calculator') => ev(`(() => { const el = document.querySelectorAll('${scope} input[type=range]')[${idx}]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(el, '${val}'); el.dispatchEvent(new Event('input', { bubbles: true })); return true })()`)
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

// ---------------------------------------------------------------- tests
const results = []
async function test(name, fn) {
  const before = errors.length
  try { await fn(); const errs = errors.slice(before); if (errs.length) throw new Error('runtime errors: ' + errs.join(' | ')); results.push([true, name]) }
  catch (e) { results.push([false, name, e.message]) }
}
const assert = (c, msg) => { if (!c) throw new Error(msg) }

await connect()

await test('Home renders all sections', async () => {
  await go('/')
  for (const id of ['solutions', 'services', 'compare', 'sip', 'faq', 'kyc', 'compliance', 'contact']) assert(await ev(`!!document.getElementById('${id}')`), 'missing #' + id)
})

await test('SIF appears in Solutions, Services and Compare table', async () => {
  const sol = await ev(`document.getElementById('solutions').innerText`)
  assert(sol.includes('Specialized Investment Funds (SIF)') && sol.includes('More about SIF'), 'Solutions SIF card')
  const svc = await ev(`document.getElementById('services').innerText`)
  assert(svc.includes('Specialized Investment Funds (SIF)'), 'Services SIF card')
  const cmp = await ev(`document.getElementById('compare').innerText`)
  assert(cmp.includes('SIF (Specialized Investment Fund)') && cmp.includes('Per strategy (notice periods)'), 'Compare SIF row')
})

await test('Footer AMFI disclosure (name + tagline + ARN together, MFD statement, risk line)', async () => {
  const f = await ev(`document.querySelector('footer').innerText`)
  assert(f.includes('Sita Rama Ranganadha Ramanujadasu Vemuri — AMFI-registered Mutual Fund Distributor | ARN-302882'), 'name+tagline+ARN line')
  assert(f.includes('acts as a Mutual Fund Distributor (MFD)'), 'MFD statement')
  assert(f.includes('Mutual Fund investments are subject to market risks, read all scheme related documents carefully.'), 'risk line')
  assert(!f.includes('A brand of Sita Rama'), 'stale "A brand of" line still present')
})

await test('Compliance section: ARN holder, brand, SIF risk warning', async () => {
  const c = await ev(`document.getElementById('compliance').innerText`)
  assert(c.includes('Mutual Fund & SIF Distribution'), 'renamed title')
  assert(c.includes('ARN holder') && c.includes('Sita Rama Ranganadha Ramanujadasu Vemuri') && c.includes('ARN-302882'), 'ARN block')
  assert(c.includes('Investments in Specialized Investment Fund involves relatively higher risk'), 'SEBI SIF warning')
})

await test('AMFI wording: no advisory terms or outcome claims (outside client testimonials)', async () => {
  // AMFI Code of Conduct 5(g) (no adviser/consultant-type terms), 4(b)/(g)/(h)
  // (no exaggerated, indicative or "safe"/assured-return claims).
  for (const url of ['/', '/sif']) {
    await go(url)
    const body = await ev(`(() => { const c = document.body.cloneNode(true); c.querySelector('#testimonialsSec')?.remove(); return c.innerText })()`)
    const hits = body.match(/\b(get advice|advisor|advisory|consultation|consultant|financial planning|wealth manager|inflation-beating|beat inflation|better returns than|safe investment|consistently grows|₹1Cr)\b/gi)
    assert(!hits, `${url}: ${[...new Set(hits || [])].join(', ')}`)
  }
  await go('/')
  assert(await ev(`[...document.querySelectorAll('header a, header button')].some(e => e.textContent.trim() === 'Get in Touch')`), 'header CTA "Get in Touch"')
  const c = await ev(`document.getElementById('compliance').innerText`)
  assert(c.includes('Regular Plan of a scheme') && c.includes('limited to the mutual fund products we distribute'), 'Regular Plan / limited-range disclosures')
})

await test('Calculators: SIF Calculator tab opens from sidebar', async () => {
  assert(await clickText('#sip button', 'SIF Calculator'), 'sidebar button not found')
  await waitFor(`document.getElementById('sip').innerText.includes('Meets the ₹10 lakh SIF minimum')`)
})

await test('"More about SIF" in Solutions navigates to /sif', async () => {
  await go('/')
  assert(await clickText('#solutions a', 'More about SIF'), 'link not found')
  await waitFor(`location.pathname === '/sif' && !!document.getElementById('sif-calculator')`)
})

await test('/sif direct load (deep link) renders full page', async () => {
  await go('/sif', `!!document.getElementById('sif-amcs')`)
  const t = await text()
  assert(t.includes('What is a Specialized Investment Fund?'), 'about heading')
  const rows = await ev(`document.querySelectorAll('#sif-amcs tbody tr').length`)
  assert(rows === 21, 'AMC table rows = ' + rows)
  for (const id of ['sif-about', 'sif-strategies', 'sif-eligibility', 'sif-risks', 'sif-calculator', 'sif-performance', 'sif-contact']) assert(await ev(`!!document.getElementById('${id}')`), 'missing #' + id)
  assert(t.includes('Distributor disclosure') && t.includes('ARN holder') && t.includes('ARN-302882'), 'disclosure block')
  assert(t.includes('SEBI-mandated risk warning'), 'SEBI warning')
  assert(await ev(`document.title.includes('Specialized Investment Funds')`), 'document title')
})

await test('SIF calculator math + minimum-threshold check', async () => {
  const fv = (a, r, y) => a * Math.pow(1 + (r - 1.5) / 100, y)
  const expected = fv(600000, 13, 5) + fv(300000, 10, 5) + fv(100000, 7.5, 5)
  let c = await ev(`document.getElementById('sif-calculator').innerText`)
  assert(c.includes(inr(expected)), `default total ${inr(expected)} not shown`)
  assert(c.includes('Meets the ₹10 lakh SIF minimum'), 'default should meet minimum')
  await setRange(0, 0) // equity amount -> 0, total 4,00,000
  await sleep(200)
  c = await ev(`document.getElementById('sif-calculator').innerText`)
  assert(c.includes('Short of the ₹10 lakh SIF minimum by ₹6,00,000'), 'shortfall message')
  await setRange(6, 10) // years -> 10
  await sleep(200)
  const exp10 = fv(300000, 10, 10) + fv(100000, 7.5, 10)
  c = await ev(`document.getElementById('sif-calculator').innerText`)
  assert(c.includes(inr(exp10)), `10y total ${inr(exp10)} not shown`)
})

await test('SIF page jump links + Home button returns to "/"', async () => {
  assert(await clickText('a', 'AMC Directory'), 'jump link')
  await sleep(600)
  assert(await clickText('button', 'Home'), 'Home button')
  await waitFor(`location.pathname === '/' && !!document.getElementById('solutions')`)
})

await test('Browser back from home returns to /sif', async () => {
  await ev('history.back()')
  await waitFor(`location.pathname === '/sif' && !!document.getElementById('sif-calculator')`)
})

await test('Footer "Specialized Investment Funds (SIF)" opens SIF view', async () => {
  await go('/')
  assert(await clickText('footer button', 'Specialized Investment Funds (SIF)'), 'footer button')
  await waitFor(`location.pathname === '/sif'`)
})

await test('Partner Hub: Varicash, Star NPS, 59 AMFI AMCs, no defunct AMCs', async () => {
  await go('/?view=partner', `document.body.innerText.includes('Varicash')`)
  const t = await text()
  assert(t.includes('Varicash') && t.includes('Star NPS') && t.includes('POP27, Sita.Rama'), 'new cards')
  assert(await ev(`!!document.querySelector('a[href="https://app.partners.varicash.com/dashboard"]') && !!document.querySelector('a[href="https://www.starnps.com/"]')`), 'new links')
  for (const gone of ['IDBI Mutual Fund', 'IDFC FIRST Mutual Fund', 'JIO Mutual Fund']) assert(!t.includes(gone), 'still listed: ' + gone)
  for (const added of ['Abakkus Mutual Fund', 'Zerodha CASE Mutual Fund', 'The Wealth Company Mutual Fund', 'Jio BlackRock Mutual Fund']) assert(t.includes(added), 'missing: ' + added)
})

await test('Partner Hub "Main Website" returns home', async () => {
  const ok = (await clickText('button', 'Main Website')) || (await clickText('button', 'Back to Main Website')) || (await clickText('a', 'Main Website'))
  assert(ok, 'back button')
  await waitFor(`!!document.getElementById('solutions')`)
})

await test('All external target=_blank links use rel=noopener', async () => {
  for (const url of ['/', '/sif', '/?view=partner']) {
    await go(url)
    const bad = await ev(`[...document.querySelectorAll('a[target=_blank]')].filter(a => !/noopener/.test(a.rel)).map(a => a.href)`)
    assert(bad.length === 0, url + ': ' + bad.slice(0, 3).join(', '))
  }
})

await test('WhatsApp widget opens form and builds the WhatsApp URL', async () => {
  await go('/')
  await ev(`window.__opened = []; window.open = (u) => { window.__opened.push(u); return null }`)
  assert(await ev(`(() => { const b = document.querySelector('button[aria-label="Chat on WhatsApp"]'); b.click(); return !!b })()`), 'fab')
  await waitFor(`document.body.innerText.includes('Start a Conversation')`)
  // The Contact section has its own form with the same field names — scope
  // everything to the form that owns the "Continue to WhatsApp" button.
  const WA_FORM = `[...document.querySelectorAll('form')].find(f => f.innerText.includes('Continue to WhatsApp'))`
  await ev(`(() => { const f = ${WA_FORM}; const s = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; const ta = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    const n = f.querySelector('input[name=name]'); s.call(n, 'Test User'); n.dispatchEvent(new Event('input', { bubbles: true }));
    const m = f.querySelector('textarea[name=message]'); ta.call(m, 'Hello'); m.dispatchEvent(new Event('input', { bubbles: true })); })()`)
  await sleep(150)
  const clicked = await clickText('button[type=submit]', 'Continue to WhatsApp')
  await sleep(200)
  const diag = await ev(`JSON.stringify({
    name: (${WA_FORM})?.querySelector('input[name=name]')?.value ?? null,
    msg: (${WA_FORM})?.querySelector('textarea[name=message]')?.value ?? null,
    valid: (${WA_FORM})?.checkValidity() ?? null,
    modalOpen: document.body.innerText.includes('Start a Conversation'),
    submitBtns: [...document.querySelectorAll('button[type=submit]')].map(b => b.textContent.trim() + (b.offsetParent ? ':visible' : ':hidden'))
  })`)
  const u = await ev('window.__opened[0] || ""')
  assert(u.startsWith('https://api.whatsapp.com/send/?phone=919886291668') && u.includes('Hello Vemuri Financial Services!') && u.includes('Test User'), `url="${u}" clicked=${clicked} diag=${diag}`)
})


for (const [lang, sample] of [['hi', 'स्पेशलाइज़्ड इन्वेस्टमेंट फंड क्या है?'], ['te', 'స్పెషలైజ్డ్ ఇన్వెస్ట్‌మెంట్ ఫండ్ అంటే ఏమిటి?'], ['ta', 'ஸ்பெஷலைஸ்டு இன்வெஸ்ட்மென்ட் ஃபண்ட் என்றால் என்ன?'], ['kn', 'ಸ್ಪೆಷಲೈಸ್ಡ್ ಇನ್ವೆಸ್ಟ್‌ಮೆಂಟ್ ಫಂಡ್ ಎಂದರೇನು?'], ['ml', 'എന്താണ് സ്പെഷ്യലൈസ്ഡ് ഇൻവെസ്റ്റ്‌മെന്റ് ഫണ്ട്?']]) {
  await test(`i18n [${lang}]: SIF page, Compare table and footer translate; tagline stays English`, async () => {
    await ev(`localStorage.setItem('vfs-language', '${lang}')`)
    await go('/sif', `!!document.getElementById('sif-amcs')`)
    let t = await text()
    assert(t.includes(sample), 'SIF heading not translated')
    assert(!t.includes('What is a Specialized Investment Fund?'), 'English heading leaked')
    await go('/')
    t = await text()
    assert(!t.includes('Primary Purpose') && !t.includes('Each product solves a'), 'Compare table still English')
    const f = await ev(`document.querySelector('footer').innerText`)
    assert(f.includes('AMFI-registered Mutual Fund Distributor | ARN-302882'), 'regulatory tagline must stay verbatim')
  })
}
await ev(`localStorage.removeItem('vfs-language')`)

await test('Mobile (375px): hamburger opens menu, link closes it', async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true })
  await go('/')
  assert(await ev(`(() => { const b = [...document.querySelectorAll('header button')].find(b => b.className.includes('lg:hidden') && b.offsetParent !== null); if (!b) return false; b.click(); return true })()`), 'hamburger')
  await waitFor(`[...document.querySelectorAll('header a')].some(a => a.textContent.trim() === 'Compare' && a.offsetParent !== null)`)
  assert(await clickText('header a', 'Compare'), 'mobile Compare link')
  await sleep(500)
  const open = await ev(`[...document.querySelectorAll('header a')].some(a => a.textContent.trim() === 'Compare' && a.offsetParent !== null)`)
  assert(!open, 'menu did not close')
  const overflow = await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)
  assert(!overflow, 'horizontal overflow on mobile home')
  await go('/sif', `!!document.getElementById('sif-amcs')`)
  assert(!(await ev(`document.documentElement.scrollWidth > window.innerWidth + 1`)), 'horizontal overflow on mobile /sif')
  await send('Emulation.clearDeviceMetricsOverride')
})

// ---------------------------------------------------------------- report
ws.close(); chrome.kill(); stopPreview()
const pass = results.filter(r => r[0]).length
for (const [ok, name, err] of results) console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '\n      -> ' + err}`)
console.log(`\n${pass}/${results.length} passed`)
process.exit(pass === results.length ? 0 : 1)
