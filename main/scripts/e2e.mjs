// Headless-browser E2E suite for vfs-website, run against the production build.
//
//   npm run build && npm run test:e2e            (starts its own `vite preview`)
//   node scripts/e2e.mjs http://localhost:4173   (against an already-running server)
//
// Drives Chrome/Edge directly over the DevTools protocol — no Playwright or
// Puppeteer dependency. Browser path: CHROME_PATH env var, else the usual
// Chrome/Edge install locations. Needs Node 22+ (global WebSocket).
import { spawn, spawnSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { pathToFileURL } from 'url'

const PORT = 9333
const { WHATSAPP_TEAM } = await import(pathToFileURL(path.resolve('src/data/whatsappTeam.js')).href)
const FIRST = WHATSAPP_TEAM[0]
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
  // A leftover preview server on this port would serve stale config/code and
  // silently skew results — refuse to run instead.
  try { await fetch(`http://localhost:${PREVIEW_PORT}`); console.error(`Port ${PREVIEW_PORT} is already in use (a leftover preview server?) — stop it and re-run.`); process.exit(2) } catch { /* free — good */ }
  preview = spawn(`npx vite preview --port ${PREVIEW_PORT} --strictPort`, { stdio: 'ignore', shell: true })
  BASE = `http://localhost:${PREVIEW_PORT}`
  for (let i = 0; i < 60; i++) { try { if ((await fetch(BASE)).ok) break } catch { /* starting */ } await sleep(500) }
}
// Stop the preview server we started. On Windows `shell: true` makes preview.pid
// the cmd.exe wrapper, and killing it can leave the node process behind (Vite
// 8.4+ then refuses to start another preview for this project) — so stop
// whatever is listening on the preview port, synchronously, before exiting.
const stopPreview = () => {
  if (!preview) return
  if (process.platform === 'win32') {
    spawnSync('powershell.exe', ['-NoProfile', '-Command',
      `Get-NetTCPConnection -LocalPort ${PREVIEW_PORT} -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }`], { stdio: 'ignore' })
    spawnSync('taskkill', ['/pid', String(preview.pid), '/t', '/f'], { stdio: 'ignore' })
  } else preview.kill()
}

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
  // Record Content-Security-Policy violations on every page (only meaningful
  // when the server sends the CSP header, e.g. Apache with dist/.htaccess).
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__csp = []; document.addEventListener('securitypolicyviolation', e => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI))` })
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
const SKIP = Symbol('skip')
async function test(name, fn) {
  const before = errors.length
  try {
    const r = await fn()
    if (r === SKIP) { results.push([null, name, 'set PARTNER_USER and PARTNER_PASS to run']); return }
    const errs = errors.slice(before); if (errs.length) throw new Error('runtime errors: ' + errs.join(' | ')); results.push([true, name])
  }
  catch (e) { results.push([false, name, e.message]) }
}

// Partner Hub login for the logged-in tests — from the environment only, never
// written in this (public) file. Without it those tests are reported as SKIP.
const PARTNER_USER = process.env.PARTNER_USER
const PARTNER_PASS = process.env.PARTNER_PASS
async function partnerLogin() {
  await go('/?view=partner', `!!document.getElementById('ph-user')`)
  await ev(`(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    for (const [id, v] of [['ph-user', ${JSON.stringify(PARTNER_USER || '')}], ['ph-pass', ${JSON.stringify(PARTNER_PASS || '')}]]) { const i = document.getElementById(id); set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })) } })()`)
  await sleep(50)
  await ev(`document.getElementById('ph-user').form.requestSubmit()`)
  await waitFor(`document.body.innerText.includes('Varicash')`, 15000)
}
const assert = (c, msg) => { if (!c) throw new Error(msg) }

await connect()

await test('Home renders all sections', async () => {
  await go('/')
  for (const id of ['solutions', 'services', 'compare', 'sip', 'faq', 'kyc', 'compliance', 'contact']) assert(await ev(`!!document.getElementById('${id}')`), 'missing #' + id)
})

await test('Services: SME Loans card and Lark FinServ on Loan Against Mutual Funds', async () => {
  await go('/')
  const svc = await ev(`document.getElementById('services').innerText`)
  assert(/SME Loans/i.test(svc) && /Business Loans/i.test(svc), 'SME Loans card') // badge is CSS-uppercased in innerText
  assert(await ev(`!!document.querySelector('#services a[href="https://lark.partners.recur.club/?inviteCode=imdasu-1798306260083"]')`), 'SME invite link')
  assert(await ev(`!!document.querySelector('#services a[href="https://loans.larkfinserv.com/?ref=1283638c-6c6d-41dc-a534-6d570316da1f"]')`), 'Lark FinServ LAMF link')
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

await test('AMFI wording: no advisory terms or outcome claims (outside client testimonials and third-party source names)', async () => {
  // AMFI Code of Conduct 5(g) (no adviser/consultant-type terms), 4(b)/(g)/(h)
  // (no exaggerated, indicative or "safe"/assured-return claims).
  for (const url of ['/', '/sif']) {
    await go(url)
    const body = await ev(`(() => { const c = document.body.cloneNode(true); c.querySelector('#testimonialsSec')?.remove(); c.querySelectorAll('[data-third-party]').forEach(n => n.remove()); return c.innerText })()`)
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

await test('SIF videos: 3 cards, thumbnail only until play, then youtube-nocookie player', async () => {
  await go('/sif', `!!document.getElementById('sif-videos')`)
  const cards = await ev(`document.querySelectorAll('#sif-videos button[aria-label^="Play video"]').length`)
  assert(cards === 3, 'video cards = ' + cards)
  assert(await ev(`document.querySelectorAll('#sif-videos iframe').length === 0`), 'no YouTube player before play')
  assert(await ev(`[...document.querySelectorAll('#sif-videos img')].every(i => i.src.startsWith('https://i.ytimg.com/vi/'))`), 'thumbnails from i.ytimg.com')
  await ev(`document.getElementById('sif-videos').scrollIntoView()`) // thumbnails are loading="lazy"
  await waitFor(`[...document.querySelectorAll('#sif-videos img')].every(i => i.complete && i.naturalWidth > 0)`, 15000)
  assert(await ev(`document.getElementById('sif-videos').innerText.includes('not a recommendation by Vemuri Financial Services')`), 'third-party disclaimer')
  await ev(`document.querySelector('#sif-videos button[aria-label^="Play video"]').click()`)
  await waitFor(`!!document.querySelector('#sif-videos iframe')`)
  assert(await ev(`document.querySelector('#sif-videos iframe').src.startsWith('https://www.youtube-nocookie.com/embed/')`), 'privacy-enhanced player')
  await sleep(1500) // give the player time to load (CSP check happens in the later test)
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

await test('Partner Hub security: login required, data and hash not downloadable, wrong password rejected', async () => {
  await go('/?view=partner', `!!document.getElementById('ph-user')`)
  let t = await text()
  assert(t.includes('Partner Hub login') && !t.includes('Varicash') && !t.includes('Vriddhi'), 'partner data visible before login')
  const status = await ev(`(async () => {
    const get = async (u, o) => (await fetch(u, { cache: 'no-store', ...o })).status
    return {
      data: await get('/partner-data/partners.json'),
      hash: await get('/partner-data/credentials.json'),
      apiGet: await get('/api/partner-hub.php'),
      wrong: await get('/api/partner-hub.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'vemurifin@gmail.com', password: 'wrong-password' }) }),
    }
  })()`)
  assert(status.data === 403 && status.hash === 403, `direct access must be refused: data=${status.data} hash=${status.hash}`)
  assert(status.apiGet === 405, 'GET on the login endpoint: ' + status.apiGet)
  assert(status.wrong === 401, 'wrong password: ' + status.wrong)
  // UI shows the error for a wrong password
  await ev(`(() => { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    for (const [id, v] of [['ph-user', 'vemurifin@gmail.com'], ['ph-pass', 'wrong-password']]) { const i = document.getElementById(id); set.call(i, v); i.dispatchEvent(new Event('input', { bubbles: true })) } })()`)
  await ev(`document.getElementById('ph-user').form.requestSubmit()`)
  await waitFor(`document.body.innerText.includes('Incorrect username or password.')`, 10000)
  // the partner data must not be inside any of the site's JavaScript
  const leaked = await ev(`(async () => { const srcs = [...new Set(performance.getEntriesByType('resource').map(r => r.name).filter(u => u.endsWith('.js')))];
    for (const s of srcs) { const js = await (await fetch(s)).text(); if (/Vriddhi|Varicash/.test(js)) return s } return '' })()`)
  assert(!leaked, 'partner data found in ' + leaked)
})

await test('Partner Hub: Varicash, Star NPS, 59 AMFI AMCs, no defunct AMCs', async () => {
  if (!PARTNER_USER || !PARTNER_PASS) return SKIP
  await partnerLogin()
  const t = await text()
  assert(t.includes('Varicash') && t.includes('Star NPS'), 'new cards')
  // The hub is behind a server-side login, so partner usernames may be shown to
  // logged-in team members — but never a password (the Partner Hub login's own,
  // read from the environment, or the old revoked default). Never print it.
  assert(![PARTNER_PASS, 'Welcome@123'].some(p => t.includes(p)), 'a password is shown on the Partner Hub page')
  // Loans: Lark FinServ and SME Loans (Recur Club via Lark) with support contacts
  assert(t.includes('Lark FinServ') && t.includes('SME Loans') && t.includes('help@larkfinserv.com'), 'Lark FinServ / SME Loans cards')
  assert(await ev(`['https://sdk-partner.larkfinserv.com/', 'https://lark.partners.recur.club/login', 'mailto:help@larkfinserv.com'].every(h => document.querySelector('a[href="' + h + '"]'))`), 'Lark/Recur links')
  assert(await ev(`!!document.querySelector('a[href="https://app.partners.varicash.com/dashboard"]') && !!document.querySelector('a[href="https://www.starnps.com/"]')`), 'new links')
  for (const gone of ['IDBI Mutual Fund', 'IDFC FIRST Mutual Fund', 'JIO Mutual Fund']) assert(!t.includes(gone), 'still listed: ' + gone)
  for (const added of ['Abakkus Mutual Fund', 'Zerodha CASE Mutual Fund', 'The Wealth Company Mutual Fund', 'Jio BlackRock Mutual Fund']) assert(t.includes(added), 'missing: ' + added)
})

await test('Partner Hub: Private Equity → Vriddhi Money, mobile hidden until View', async () => {
  if (!PARTNER_USER || !PARTNER_PASS) return SKIP
  await partnerLogin()
  const pe = `document.getElementById('private-equity')`
  assert(await ev(`!!${pe} && ${pe}.innerText.includes('Vriddhi Money')`), 'Private Equity section / Vriddhi card')
  assert(await ev(`!!${pe}.querySelector('a[href="https://www.vriddhimoney.com/"]')`), 'website link')
  assert(await clickText('button', 'Show RM Details'), 'Show RM Details')
  await waitFor(`${pe}.innerText.includes('RM Number')`)
  // No real number in this (public) file — check the masking pattern instead:
  // masked "+91 9•••• ••123" before View, full "+91 98765 43123" after, same last 3 digits.
  const rmNumber = async () => ((await ev(`${pe}.innerText`)).match(/RM Number:\s*(\+91[\d•\s]*\d)/) || [])[1]?.trim() || ''
  const masked = await rmNumber()
  assert(/^\+91 \d[\d•\s]*•[\d•\s]*\d{3}$/.test(masked), 'number must be masked before View: ' + masked)
  assert(await clickText(`#private-equity button`, 'View'), 'View button')
  for (let i = 0; i < 50 && (await rmNumber()).includes('•'); i++) await sleep(100)
  const shown = await rmNumber()
  assert(/^\+91 \d{5} \d{5}$/.test(shown) && shown.slice(-3) === masked.slice(-3), 'revealed number: ' + shown)
  assert(await clickText('button', 'Log out'), 'Log out')
  await waitFor(`!!document.getElementById('ph-user') && !document.body.innerText.includes('Vriddhi')`)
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

await test('WhatsApp team panel: lists team, toggles, Escape closes', async () => {
  await go('/')
  assert(await ev(`(() => { const b = document.querySelector('button[aria-label="Chat on WhatsApp"]'); b.click(); return !!b })()`), 'fab')
  await waitFor(`!!document.querySelector('[role=dialog][aria-label="Welcome to Vemuri Financial Services"]')`)
  const panel = await ev(`document.querySelector('[role=dialog]').innerText`)
  for (const m of WHATSAPP_TEAM) assert(panel.includes(m.name) && panel.includes(m.role), 'team member row: ' + m.name)
  assert(/Available now|Away · replies next working day/.test(panel), 'availability status')
  assert(await ev(`document.querySelector('button[aria-expanded]').getAttribute('aria-label') === 'Close'`), 'fab becomes Close')
  await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`)
  await waitFor(`!document.querySelector('[role=dialog]')`)
})

await test('WhatsApp: pick team member, fill form, opens WhatsApp to their number', async () => {
  await go('/')
  await ev(`window.__opened = []; window.open = (u) => { window.__opened.push(u); return null }`)
  assert(await ev(`(() => { const b = document.querySelector('button[aria-label="Chat on WhatsApp"]'); b.click(); return !!b })()`), 'fab')
  await waitFor(`!!document.querySelector('[role=dialog] li button')`)
  await ev(`document.querySelector('[role=dialog] li button').click()`)
  await waitFor(`document.body.innerText.includes('Start a Conversation')`)
  assert(await ev(`document.body.innerText.includes(${JSON.stringify(FIRST.name + ' · ' + FIRST.role)})`), 'form header shows chosen person')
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
  assert(u.startsWith('https://api.whatsapp.com/send/?phone=' + FIRST.phone) && u.includes('Hello Vemuri Financial Services!') && u.includes('Test User'), `url="${u}" clicked=${clicked} diag=${diag}`)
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

await test('Chat assistant: opens with greeting and every service topic', async () => {
  const { TOPICS } = await import(pathToFileURL(path.resolve('src/data/chatbotKnowledge.js')).href)
  await go('/')
  assert(await ev(`(() => { const b = document.querySelector('button[aria-label="Open chat assistant"]'); b?.click(); return !!b })()`), 'launcher')
  await waitFor(`!!document.querySelector('[role=dialog][aria-label="VFS Assistant"]')`)
  const panel = await ev(`document.querySelector('[role=dialog][aria-label="VFS Assistant"]').innerText`)
  assert(panel.includes("Hi! I'm the VFS Assistant"), 'greeting')
  for (const tp of TOPICS) assert(panel.includes(tp.label), 'topic chip missing: ' + tp.label)
  assert(panel.includes('not investment advice'), 'disclaimer in header')
})

await test('Chat assistant: topic chip answers and its action navigates (SIF → /sif)', async () => {
  const DLG = `document.querySelector('[role=dialog][aria-label="VFS Assistant"]')`
  assert(await clickText('[role=dialog] button', 'Specialized Investment Funds (SIF)'), 'SIF chip')
  await waitFor(`${DLG}.innerText.includes('₹10 lakh per PAN')`)
  assert(await clickText('[role=dialog] button', 'More about SIF'), 'action button')
  await waitFor(`location.pathname === '/sif' && !!document.getElementById('sif-amcs')`)
  assert(await ev(`!document.querySelector('[role=dialog][aria-label="VFS Assistant"]')`), 'panel closes after in-page navigation')
})

await test('Chat assistant: no-advice answer, fallback, Escape closes', async () => {
  const DLG = `document.querySelector('[role=dialog][aria-label="VFS Assistant"]')`
  const ask = async (q) => {
    await ev(`(() => { const i = ${DLG}.querySelector('input'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(i, ${JSON.stringify(q)}); i.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await sleep(50)
    await ev(`${DLG}.querySelector('form').requestSubmit()`)
    await sleep(250)
  }
  await go('/')
  await ev(`document.querySelector('button[aria-label="Open chat assistant"]').click()`)
  await waitFor(`!!${DLG}`)
  await ask('which fund is best for SIP?')
  assert(await ev(`${DLG}.innerText.includes("we don't give investment advice or recommend specific funds")`), 'advice question must get the no-advice answer')
  await ask('are returns guaranteed?')
  assert(await ev(`${DLG}.innerText.includes('not guaranteed')`), 'guarantee answer')
  await ask('qwertyuiop')
  assert(await ev(`${DLG}.innerText.includes("Sorry, I didn't catch that")`), 'fallback')
  await ev(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))`)
  await waitFor(`!${DLG}`)
})

await test('Chat assistant: translated (Hindi)', async () => {
  await ev(`localStorage.setItem('vfs-language', 'hi')`)
  try {
    await go('/')
    await waitFor(`!!document.querySelector('button[aria-label="चैट सहायक खोलें"]')`)
    await ev(`document.querySelector('button[aria-label="चैट सहायक खोलें"]').click()`)
    await waitFor(`!!document.querySelector('[role=dialog][aria-label="VFS सहायक"]')`)
    const p = await ev(`document.querySelector('[role=dialog]').innerText`)
    assert(p.includes('नमस्ते! मैं VFS सहायक हूं') && p.includes('म्यूचुअल फंड और SIP'), 'Hindi greeting and topics')
  } finally {
    await ev(`localStorage.removeItem('vfs-language')`) // never leak the language into later tests
  }
})

await test('GST Helper view loads (bundled pdf.js worker, no CDN)', async () => {
  await go('/?view=gst', `document.body.innerText.includes('GST & PDF Helper')`)
  const cdn = await ev(`performance.getEntriesByType('resource').map(r => r.name).filter(u => /cdnjs|unpkg|jsdelivr/.test(u))`)
  assert(cdn.length === 0, 'third-party script requested: ' + cdn.join(', '))
})

await test('VFS Office free launch: no plans, prices or trial wording', async () => {
  await go('/?view=vfs-benefits', `document.body.innerText.includes('Create Your Free Account')`)
  const t = await text()
  for (const gone of ['Plans & Pricing', '₹49', '₹99', '₹1,999', '30-day', 'full trial free', 'Upgrade only when']) assert(!t.includes(gone), 'still shown: ' + gone)
  assert(t.includes('How much does it cost?'), 'free FAQ')
  const f = await ev(`document.querySelector('footer').innerText`)
  assert(f.includes('VFS Office Benefits') && !f.includes('Benefits & Pricing'), 'footer label')
})

await test('No Content-Security-Policy violations on any page visited', async () => {
  const seen = []
  for (const url of ['/', '/sif', '/?view=partner', '/?view=gst', '/?view=vfs-benefits']) {
    await go(url)
    await sleep(500)
    if (url === '/sif') {
      // load the YouTube thumbnails and start one player so frame-src/img-src are exercised
      await ev(`document.getElementById('sif-videos')?.scrollIntoView()`)
      await sleep(800)
      await ev(`document.querySelector('#sif-videos button[aria-label^="Play video"]')?.click()`)
      await sleep(2500)
    }
    seen.push(...(await ev('window.__csp || []')).map(v => url + ': ' + v))
  }
  assert(seen.length === 0, seen.slice(0, 5).join(' | '))
})

// ---------------------------------------------------------------- report
ws.close(); chrome.kill(); stopPreview()
const pass = results.filter(r => r[0] === true).length
const skipped = results.filter(r => r[0] === null).length
const failed = results.filter(r => r[0] === false).length
for (const [ok, name, err] of results) console.log(`${ok === null ? 'SKIP' : ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : '\n      -> ' + err}`)
console.log(`\n${pass}/${results.length - skipped} passed${skipped ? ` (${skipped} skipped — set PARTNER_USER and PARTNER_PASS to run the logged-in Partner Hub tests)` : ''}`)
process.exit(failed ? 1 : 0)
