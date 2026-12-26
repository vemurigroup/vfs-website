# Testing Strategy & Scenarios

This document outlines how the Vemuri Financial Services React application is tested. The site is a static SPA, so testing focuses on rendering, routing, compliance content, translations and responsive layout — run against the **production build**, not the dev server.

## 1. Before every deploy: `npm test`

From `main/`:

```bash
npm test
```

This runs, in order, and stops at the first failure:

| Step | Command | What it checks |
|---|---|---|
| 1. Lint | `npm run lint` | oxlint over the codebase — must report no warnings |
| 2. Translations | `npm run test:i18n` | Every string passed to `t()` exists in all 5 languages, and no language's text contains another Indian script |
| 3. Build | `npm run build` | Production bundle in `dist/` (includes `.htaccess`, `sitemap.xml`) |
| 4. Browser E2E | `npm run test:e2e` | 34 scenarios in headless Chrome/Edge against `dist/` (below) |

**Partner Hub login for the tests**: the logged-in Partner Hub tests need the login in environment variables — it is never written in the repo:

```bash
PARTNER_USER=you@example.com PARTNER_PASS='your-password' npm test
```

Without them those two tests show as SKIP (the security test still runs). The preview server emulates the PHP login endpoint (`vite.config.js`); to test the real PHP endpoint, run the suite against Apache + PHP (see 1.2).

Requirements: Node 22+ (the E2E script uses Node's built-in `WebSocket`) and Chrome or Edge installed. The browser is found automatically; set `CHROME_PATH` to override. No Playwright/Puppeteer dependency — `scripts/e2e.mjs` drives the browser over the DevTools protocol.

The chunk-size warning from `vite build` (the GST Helper and main bundles are over 500 kB) is known and not a failure.

### 1.1 Translation check (`scripts/i18n-check.mjs`)

Collects every translatable string — literal `t('...')` calls, data arrays rendered via `t(item.title)`, JSX props such as `<SectionHead title="..." />`, and Partner Hub section headings from `partnerData.json` — and compares them to each dictionary in `src/i18n/translations.js`. Brand/platform names and strings that only appear in commented-out code are on a small `SKIP` list in the script. Exits 1 on any missing string or mixed-script entry, and lists the affected files.

`node scripts/i18n-check.mjs --dump` writes the missing strings to `missing.json` (or `$OUT`) — useful when adding a batch of new copy.

### 1.2 Browser E2E (`scripts/e2e.mjs`)

`npm run test:e2e` starts its own `vite preview` on port 4174, runs the suite, and shuts it down. To test an already-running server instead:

```bash
node scripts/e2e.mjs http://localhost:4173
```

To test the real Apache behaviour of the shipped `.htaccess` (as on GoDaddy), serve `dist/` from Apache and run with `FORWARDED_HTTPS=1` so the force-HTTPS rule doesn't redirect the test browser away:

```bash
FORWARDED_HTTPS=1 node scripts/e2e.mjs http://127.0.0.1:8091
```

Scenarios covered:

| # | Scenario |
|---|---|
| 1 | Home renders every section (`#solutions`, `#services`, `#compare`, `#sip`, `#faq`, `#kyc`, `#compliance`, `#contact`) |
| 2 | SIF card in Solutions and Services; SIF row in the Compare table |
| 3 | Footer AMFI disclosure: name + tagline + ARN on one line, MFD statement, SEBI risk line; stale "A brand of…" line gone |
| 4 | Compliance: ARN holder / brand block, SEBI SIF risk warning |
| 4a | AMFI wording: no advisory terms ("Get Advice", "consultation", "financial planning"…) or outcome claims ("safe investment", "beat inflation", "₹1Cr"…) on home or `/sif` (testimonials excluded); header CTA is "Get in Touch"; Regular Plan and limited-range disclosures present |
| 5 | Popular Calculators → "SIF Calculator" opens the calculator |
| 6 | Solutions "More about SIF" navigates to `/sif` |
| 7 | `/sif` deep link renders the full page (21 AMC rows, all sections, disclosure, document title) |
| 7a | SIF videos: 3 cards, lazy thumbnails load, no YouTube player until play, then a `youtube-nocookie.com` player; third-party disclaimer present |
| 8 | SIF calculator: default total matches the formula; ₹10 lakh check; shortfall message; changing the horizon recomputes |
| 9 | SIF page jump links; Home button returns to `/` |
| 10 | Browser Back from home returns to `/sif` |
| 11 | Footer "Specialized Investment Funds (SIF)" opens the SIF view |
| 11a | Partner Hub security: login card before any data; `/partner-data/partners.json`, `credentials.json` and the folder `.htaccess` refused (403); GET on the login endpoint 405; wrong password 401 + error shown; no partner data inside any JavaScript bundle |
| 11b | Partner Hub (logged in): Private Equity → Vriddhi Money; RM mobile masked until View; Log out clears the data |
| 12 | Partner Hub (logged in): Varicash, Star NPS, 59 AMFI AMCs present; IDBI / IDFC FIRST / JIO gone; no login usernames, hints or passwords shown |
| 13 | Partner Hub "Main Website" returns home |
| 14 | Every `target="_blank"` link on home, `/sif` and Partner Hub has `rel="noopener"` |
| 15a | WhatsApp team panel: lists every person in `src/data/whatsappTeam.js` with topic and availability; button toggles to ✕; Escape closes |
| 15b | WhatsApp: choosing a person opens the form addressed to them; submitting opens `api.whatsapp.com` with **that person's** number and the entered details |
| 15f | Chat assistant opens with the greeting and every topic in `chatbotKnowledge.js`; header disclaimer present |
| 15g | Chat: SIF topic answers, its "More about SIF" button opens `/sif` and closes the chat |
| 15h | Chat: "which fund is best for SIP?" gets the no-advice answer; "are returns guaranteed?" the no-guarantee answer; gibberish the fallback; Escape closes |
| 15i | Chat assistant translated (Hindi) |
| 15c | GST Helper view loads with no third-party (CDN) script requests |
| 15d | VFS Office free launch: no plans, prices or trial wording; free FAQ shown; footer link "VFS Office Benefits" |
| 15e | No Content-Security-Policy violations on home, `/sif`, Partner Hub, GST Helper, VFS Office (plays a SIF video; meaningful when run against Apache with the CSP header) |
| 16–20 | For each of hi / te / ta / kn / ml: SIF page and Compare table are translated, no English leaks, regulatory tagline stays verbatim English |
| 21 | Mobile 375 px: hamburger opens, a link closes it; no horizontal overflow on home or `/sif` |

Every scenario also fails if the page throws a JavaScript exception or logs a console error.

## 2. Manual checks (after deploying)

### Test Case 1: Navigation and Scrolling
- **Steps**: Click "Solutions", then "Services" in the desktop navigation bar.
- **Expected**: Smooth scroll to each section; the section title is not hidden under the translucent header (header offset `y - 160`).

### Test Case 2: View Switching (SPA Routing)
- **Steps**: Footer → "Partner Hub"; confirm no full reload and that Hero/Pillars/Contact are replaced by Partner Hub content; click "Main Website".
- **Expected**: Returns to the home view at the top of the page.

### Test Case 3: Mobile Menu Toggle
- **Steps**: Width `< 1024px` (or a phone); tap the hamburger; tap "Compare".
- **Expected**: The menu closes and the page scrolls to Compare.

### Test Case 4: WhatsApp Integration
- **Steps**: Tap the green floating WhatsApp button; check the team panel (topic, name, availability dot); tap a person, fill the form, tap "Continue to WhatsApp".
- **Expected**: WhatsApp opens a chat with **that person's** number (today: `919886291668`), message starting "Hello Vemuri Financial Services!". Outside working hours (Mon–Sat 10:00–19:00 IST) the dot shows "Away".

### Test Case 5: External Portal Links
- **Steps**: Header → Login → "Client Login" and "Portal Login".
- **Expected**: Open in a new tab with `rel="noopener noreferrer"`.

### Test Case 6: SIF page on the live server
- **Steps**: Open `https://fin.vemurigroup.in/sif` directly, then press refresh.
- **Expected**: The SIF page loads both times (a 404 on refresh means `.htaccess` didn't upload — it's a hidden file).

### Test Case 7: Compliance disclosure
- **Steps**: Scroll to the footer on a phone and on desktop.
- **Expected**: "Sita Rama Ranganadha Ramanujadasu Vemuri — AMFI-registered Mutual Fund Distributor | ARN-302882" is legible; "ARN-302882" never splits across lines.

### Test Case 8: Language switch
- **Steps**: Pick each language in the header; visit the home page and `/sif`.
- **Expected**: Content translates; the AMFI tagline and ARN stay in English.

## 3. Mobile review

Beyond the automated 375 px check, new or changed screens were reviewed visually at 390 px (iPhone) and 360 px (small Android) — SIF cards, Compare table, SIF calculator, Compliance, footer, SIF page, Partner Hub and the WhatsApp form. The Compare and AMC tables scroll sideways inside their cards by design.
