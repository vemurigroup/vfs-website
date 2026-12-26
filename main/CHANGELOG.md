# Changelog

All notable changes to the Vemuri Financial Services website will be documented in this file.

## [1.10.0] - 2026-12-26

### Added
- **Services → SME Loans** ("Business Loans"): working-capital and growth financing through Recur Club via Lark (invite link), referral-partner wording; plus **Lark FinServ** on the Loan Against Mutual Funds card. Chat assistant's Loans topic now covers SME / MSME / business loans / working capital.
- **Partner Hub → Loans**: **Lark FinServ** (partner dashboard, phone, WhatsApp, email support) and **SME Loans — Recur Club (via Lark)** (partner login, customer invite link, username, support contacts). Data lives in the local, git-ignored `partners.json`.
- The SME partner login link uses `lark.partners.recur.club/login` — the address supplied (`lark.partner.recurclub.com`) currently has an expired TLS certificate.
- E2E: SME Loans / Lark FinServ links on Services; Lark/Recur cards and links in the Partner Hub. The Partner Hub test now allows usernames (hub is behind the server login) but still fails if any password appears — 34 scenarios.

## [1.9.0] - 2026-12-26

### Added
- **Private Equity** in Solutions and Services ("Private Markets"): high risk, illiquid, not mutual fund products, VFS acts as a referral partner; "Connect with us for details" goes to WhatsApp, phone or the call-back form. Also a chat-assistant topic (pre-IPO / unlisted / private equity questions), with more "best/which …" phrasings routed to the no-advice answer.
- **Partner Hub → Private Equity → Vriddhi Money** (RM contact, website vriddhimoney.com). The RM mobile is masked (e.g. "+91 9•••• ••210") until **View** is pressed. Partner details live only in the local, git-ignored `partners.json`. "Private Equity" added to the Partner Hub menu.
- **Partner Hub login (server-side)**: partner data moved out of the website bundle (`src/data/partnerData.json` → `public/partner-data/partners.json`, a folder whose `.htaccess` refuses all direct requests). The page now shows a login card; `public/api/partner-hub.php` checks the username and password against a salted **PBKDF2-SHA256** hash (310,000 iterations) in `partner-data/credentials.json` and only then returns the data (wrong logins get 401 after a delay). Data is held in memory only; "Log out" clears it. Set or change the login with `npm run partner-password -- <username> <password>`; `credentials.json` is git-ignored (the repo is public). Requires PHP on the host (GoDaddy shared hosting has it). Vite's dev/preview servers emulate the endpoint (`vite.config.js`) so local testing matches production.
- E2E: Partner Hub security (login required; data, hash and `.htaccess` refused directly; wrong password rejected; no partner data in any JS bundle) and Vriddhi masking/View/Log out — 33 scenarios. Logged-in tests read `PARTNER_USER` / `PARTNER_PASS` from the environment (never stored in the repo) and are reported as SKIP without them.

### Fixed
- E2E runner left its preview server running on Windows (only the `cmd` wrapper was killed); with Vite 8.4's one-preview-per-project lock this blocked later runs. It now stops whatever listens on its port, and refuses to start if the port is already taken.

## [1.8.0] - 2026-12-26

### Added
- **SIF page videos** ("Watch and learn about SIFs", after About, with a "Videos" jump link): three third-party explainers, quick to in-depth — a 1-minute intro (bekifaayati), how SIFs work and their seven strategy types (ICICI Direct, 6 min) and an in-depth webinar comparing SIFs with mutual funds, PMS and AIFs (International College of Financial Planning, 68 min). Headings are our own neutral wording; each card shows source and length; a disclaimer says the videos are third-party, for education only, and not a recommendation.
- **Selection**: every video checked on YouTube (exists, embeddable). Excluded: "should you invest?" opinions, product reviews with return claims ("profit in bull, bear & sideways markets"), product-launch news, other distributors' channels, comparative thumbnails ("Smarter than mutual funds?"), and videos or thumbnails carrying AMC names/logos (AMFI Code of Conduct 4(b), 4(k)) — including an otherwise good Value Research roundtable whose thumbnail shows sponsoring SIF brands.
- **Lite embed**: each card shows only a thumbnail until play; the player then loads from `youtube-nocookie.com` — no YouTube scripts or cookies for visitors who don't watch, and no effect on page speed. CSP updated in `public/.htaccess` and `vercel.json` (`img-src https://i.ytimg.com`, `frame-src https://www.youtube-nocookie.com`).
- E2E: video cards, lazy thumbnails actually load, no player before play, privacy-enhanced player after play; the CSP test now plays a video (31 scenarios). Translated (13 strings × 5 languages).

## [1.7.0] - 2026-12-26

### Added
- **VFS Assistant chatbot** ("Ask us", bottom-left): a rule-based chat that covers every service on the site — 13 topics (Mutual Funds & SIP, SIF, Insurance, NPS & Retirement, Loans, Bonds/FD/Gold & Silver, Global Investing, Goal-based Investing, KYC & EPF Help, Calculators, MyFamilyRecords, VFS Office, Contact) plus common questions (advice, guarantees, charges, ARN, greetings). Topic buttons or typed questions; answers carry action buttons that open site sections, partner portals, WhatsApp (to the first person in `whatsappTeam.js`) or the call-back form.
- **Compliance built in**: "which fund is best / recommend / should I buy" questions always get the no-advice answer (compliance intents outrank service topics); header says "information only, not investment advice"; SEBI risk line under the input; charges answer carries the Regular Plan disclosure.
- Runs entirely in the browser — no AI service, API key, server or data collection. The chat window and knowledge base (`src/data/chatbotKnowledge.js`) load only when opened (~5 KB gzipped). Fully translated (37 strings × 5 languages). Guide: [`docs/CHAT-ASSISTANT.md`](docs/CHAT-ASSISTANT.md).
- `npm run test:i18n` now also checks the knowledge base and sentence constants in components; 4 new E2E scenarios (topics present, chip → answer → navigation, no-advice/guarantee/fallback answers, Hindi) — 30 in total.

## [1.6.0] - 2026-12-26

### Security
- **Partner Hub credentials removed**: the hub is public (no login), so 14 login usernames / IDs / hints (MFU, NJ, AssetPlus, AxisMax, PB Partners, Star NPS, …) were removed from `partnerData.json`, and the default client password in the welcome template now reads "shared with you separately — please change it at first login". Same scrub in the archived `pv0/` and `pv1/` partner pages (on GitHub). `imdasu@gmail.com` replaced with `vemurifin@gmail.com`.
- **Dependencies**: `xlsx` 0.18.5 (high-severity, no npm fix) → 0.20.3 from SheetJS's official CDN; `npm audit fix` for Vite (critical, dev server) and two build helpers. `npm audit`: 0 vulnerabilities.
- **No third-party scripts at runtime**: the GST Helper's pdf.js worker was loaded from cdnjs; now bundled and served from our own origin (`isEvalSupported: false`).
- **Security headers** in `public/.htaccess` (and `vercel.json`): HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and a Content-Security-Policy allowing only what the site uses (own scripts, the contact form's Google Apps Script endpoint, the Google Maps embed). Dotfiles and source maps return 403; directory listing off.
- MyFamilyRecords links `http://` → `https://`.

### Performance
- **Logo**: header used a 1254×1254, 945 KB PNG shown at ≤96 px — now a 192×192, 27 KB copy (`vemurifinance_logo-192.png`) with width/height set (no layout shift).
- **Translations load on demand**: the five dictionaries (~180 KB gzipped) were in every visitor's main bundle; now a separate chunk loaded only when a non-English language is chosen. Main bundle 1,212 KB → 474 KB (316 → 139 KB gzipped).
- **Caching fix**: the live server cached `index.html` for 30 days, so visitors could see an old version for a month after an upload. Now `index.html` is revalidated on every visit and hashed `assets/` are cached for a year (`immutable`); compression enabled for text files.

### Changed
- **VFS Office free launch** (`HIDE_PREMIUM` in `src/config.js`, on): pricing section, plan/trial wording and paid-plan FAQs hidden; free wording shown instead; footer link "VFS Office Benefits". Plan data is untouched — set `HIDE_PREMIUM = false` and rebuild to bring paid plans back. Reports Center text no longer mentions subscriptions/payments while free. All free-launch wording translated (9 strings).
- `npm run test:i18n` now checks both sides of conditional wording (`t(FLAG ? 'a' : 'b')`) — this found the 9 untranslated free-launch strings.

### Added
- E2E: GST Helper loads with no CDN requests; VFS Office page shows no plans/prices/trial wording; no Content-Security-Policy violations on any page; Partner Hub shows no credentials — 26 scenarios, passing on Vite preview and on Apache with the production `.htaccess`.

## [1.5.0] - 2026-12-25

### Added
- **WhatsApp team panel**: the floating WhatsApp button now opens a panel listing who to chat with — topic, name, photo (or initials) and an availability dot ("Available now" within working hours, India time; otherwise "Away · replies next working day"). Choosing a person opens the existing enquiry form, now addressed to them, and sends to **their** WhatsApp number. Escape or the button (now an ✕) closes it.
- **Team list** in `src/data/whatsappTeam.js` — one person today (all topics, +91 98862 91668); add employees by adding entries. Guide: [`docs/WHATSAPP-TEAM.md`](docs/WHATSAPP-TEAM.md) (fields, photos in `public/team/`, topic translations, AMFI/NISM-EUIN and consent notes).
- `npm run test:i18n` now also checks team topics; E2E covers the panel (reads the team list, so editing it doesn't break tests) — 23 scenarios.

## [1.4.1] - 2026-12-25

AMFI wording review against the AMFI Master Circular for MFDs (Jan 2026), Code of Conduct ch. 7.

### Changed
- **No advisory terms (5(g))**: header CTA "Get Advice" → "Get in Touch"; "Book Consultation" → "Book a Call"; "in-person consultation" → "in-person meeting"; WhatsApp option "Loan Advisory" → "Loan Assistance"; Partner Hub client templates "Financial Planning" → "Goal-based Investing" / "Investment Journey".
- **No outcome or safety claims (4(b), 4(g), 4(h))**: Hero — removed "₹10k → ₹1Cr" and "consistently grows your wealth", replaced with neutral copy, an "AMFI · Registered Mutual Fund Distributor" stat and the SEBI risk line; Pillars — "inflation-beating growth" and debt funds' "consistent returns" reworded; Solutions — liquid funds no longer called "Low Risk & Safe" or "Better returns than Savings Account", "beat inflation" and asset-allocation claims softened; "Start your plan" → "Get started".
- Hero paragraph and footnote were hardcoded English; now translated.

### Added
- Compliance: Regular Plan disclosure (4(f)) and "information limited to the products we distribute" disclosure (4(d)).
- E2E test: fails if advisory terms or outcome claims appear on the home page or `/sif` (client testimonials excluded).

### Removed
- 19 retired phrases from all five translation dictionaries.

## [1.4.0] - 2026-12-24

### Added
- **SIF (Specialized Investment Funds) page** at `/sif` (`SifPage.jsx`, lazy-loaded): what a SIF is, strategy categories, a directory of 21 AMC SIF offerings, eligibility (₹10 lakh per PAN across strategies of the same SIF), risks, third-party/AMFI performance tools, contact CTA, distributor disclosure and the SEBI-mandated SIF risk warning. First view with a real path rather than `?view=` — `?view=sif` also works.
- **SIF Calculator** (`SifCalculator.jsx`): split an amount across equity / hybrid / debt strategies, per-strategy return, horizon and TER; checks the ₹10 lakh minimum and shows the shortfall; donut + per-strategy breakdown. Used on the SIF page and in the home page's Popular Calculators list.
- **SIF entry points**: cards in Solutions and Services ("More about SIF" → `/sif`), a row in the Quick Comparison table, "SIF" in the header's More menu, and a footer link.
- **Partner Hub**: Varicash card under Loans; Star NPS card under NPS.
- **Automated tests**: `npm test` (lint → translation coverage → build → headless-browser E2E). See `TESTING.md`.
- **`public/.htaccess`** (shipped in `dist/`): SPA fallback so `/sif` survives a refresh, plus force-HTTPS. **`vercel.json`**: the same rewrite for the Vercel staging site.
- `/sif` added to `sitemap.xml`.

### Changed
- **AMFI distributor disclosure** (AMFI Master Circular for MFDs, Jan 2026, paras 1.3.5 / 1.3.6): footer now shows name + tagline + ARN together — "Sita Rama Ranganadha Ramanujadasu Vemuri — AMFI-registered Mutual Fund Distributor | ARN-302882" — states that Vemuri Financial Services is the brand under which the ARN holder acts as an MFD, and uses SEBI's standard risk line. Shared via `ArnDisclosure.jsx` / `arnConfig.js` (Compliance section, SIF page, footer). The tagline stays in English in every language; the ARN never wraps.
- **SIF distributor tagline switch**: `SIF_DISTRIBUTOR` in `arnConfig.js` (default `false`) switches the tagline to "AMFI Registered Mutual Fund Distributor & SIF Distributor" (para 3.6) — turn on only after AMFI SIF registration (NISM Series-XIII).
- **Compliance**: card renamed "Mutual Fund & SIF Distribution"; SIF risk warning and SEBI SIF framework link added; commission disclosure covers SIFs.
- **Partner Hub AMCs** rebuilt from AMFI's member list (52 → 59 cards, alphabetical, AMFI names and official websites). Added Abakkus, Angel One, Capitalmind, Carnelian, Choice, IL&FS (IDF), Marcellus, NEO, Old Bridge, Taurus, The Wealth Company, Unifi. Removed IDBI MF (merged into LIC MF), IDFC FIRST MF (now Bandhan) and duplicate PPFAS / Sundaram / WhiteOak cards. Renamed JIO → Jio BlackRock, Zerodha → Zerodha CASE, Kotak → Kotak Mahindra; fixed outdated URLs. Existing partner logins kept as a second "Partner Login" button.
- **i18n**: every string the app renders is now translated in all 5 languages (hi/te/ta/kn/ml, 772 entries each), including the SIF page, calculator, Compare table, Compliance, Hero card, Contact disclaimers and the WhatsApp/consultation widgets. Previously hardcoded English in `Compare.jsx`, `Hero.jsx`, `Contact.jsx`, `WhatsAppWidget.jsx`, `QuickActions.jsx`, `ScrollToTop.jsx` now goes through `t()`. WhatsApp form option labels translate; their values (sent in the message) stay English.

### Fixed
- Telugu dictionary spelled "Vemuri" as "వేముri" (half Latin) in 12 entries; three Tamil entries had a Telugu character inside "Financial".
- Hindi "AMFI-registered Mutual Fund Distributor" ends in "है" (it completes a sentence), which read wrongly as a standalone label — standalone uses now use the label key.

## [1.3.0] - 2026-08-25

### Added
- **Loan Against Shares**: added to `Services.jsx` (main site) and the Partner Hub's Loans section (`partnerData.json`), linking to the Mirae Asset apply flow. The existing "Mirae Asset" partner-login card in the Loans section was left as-is.
- **Contact "Visit Us" block**: new section below the contact form/info grid in `Contact.jsx` with an embedded, responsive Google Maps iframe and a "Leave Us a Google Review" button.
- **Header "More" dropdown**: added to both the home and partner views, covering sections that existed on the page but were missing from navigation — Testimonials, FAQs, KYC Services, Compliance, Contact (home); Commodity, AMC Directory, Compliance (partner). Same hover-dropdown pattern already used elsewhere in the header, mirrored flat in the mobile menu.

### Changed
- **Calculator alignment**: `Sip.jsx` (SIP/Lumpsum) used a smaller card (rounded-2xl, tighter padding/gap) than `Swp.jsx`/`Fd.jsx`/`Inflation.jsx`, causing a visible resize when switching tabs. Unified all four to the same card size and removed each one's self-margin, which had also misaligned the card against the "Popular Calculators" sidebar.
- **Calculators section spacing**: header block brought in line with every other section's `mb-16 space-y-4` convention; content row's stray `-mt-2` replaced with proper spacing and explicit `items-start` alignment.
- **Google reviews link** (`Testimonials.jsx`, `Contact.jsx`): was pointing at a search result for an unrelated business ("Vemuri Espousal Pvt Ltd"). Fixed to a stable link for the correct business — a search query plus the `#lrd=` reviews-panel fragment, with the session-bound tracking params (`sxsrf`, `ei`, `biw`/`bih`, `gs_lp`, `sclient`) stripped out since they weren't needed and were the actual expiry risk.
- **Header Login menu**: consolidated the separate "VFS Office" dropdown and standalone "Client Login" button into a single "Login" dropdown (Client Login, then a VFS Office group with Portal Login). Fixes a layout bug where, between 768–1023px, the hamburger menu and all three former buttons rendered simultaneously — their breakpoint now matches the hamburger's own `lg:` cutoff.
- **VFS Office "Benefits & Utilization"** moved out of the header (now just Portal Login there) and into the footer's "Portals & Resources" list, as "VFS Office Benefits & Pricing".

## [1.2.0] - 2026-08-24

### Changed
- **VFS Office Benefits pricing**: Medium plan updated from ₹50 to ₹49/month, Advanced plan updated from ₹100 to ₹99/month (`VfsOfficeBenefits.jsx`).
- **Footer cleanup**: Replaced `onViewChange && onViewChange(...)` short-circuit calls with `onViewChange?.(...)` across `Footer.jsx` — fixes 11 `no-unused-expressions` oxlint warnings. `npm run lint` now reports zero warnings.

### Removed
- A short-lived footer section linking to the archived legacy sites (`pv0/`, `pv1/`) was added and then reverted in the same pass — `pv0/` was found to have no `assets/` folder at all (its HTML references `../assets/`, which doesn't exist anywhere in the repo) and would have rendered as broken, unstyled HTML if shipped.

## [1.1.0] - Recent Updates

### Added
- **Floating WhatsApp Integration**: Added a persistent, globally available WhatsApp FAB (Floating Action Button) to the bottom right corner of the application to enable quick client communication.
- **Logo Animation**: Added a custom `shine-wrapper` CSS animation in `index.css` to create a sweeping light reflection effect across the company logo.
- **AMFI Compliance Badge**: Added a prominent AMFI Registered Mutual Fund Distributor badge (ARN-302882) directly below the header taglines to comply with strict regulatory visibility guidelines.

### Changed
- **Header Redesign**: Completely overhauled `Header.jsx`. Integrated a new circular logo (`vemurifin.jpg.png`), increased its size up to `h-24`, and adjusted header padding (`py-3 md:py-4`) to accommodate dynamic heights without overlapping issues.
- **Navigation Simplification**: Removed the nested "Portals" dropdown from the header to reduce visual clutter. Re-positioned "VFS Office" and "Client Login" as dedicated buttons alongside the "Get Advice" CTA.
- **Hero Spacing**: Dynamically adjusted the top padding (`pt-36 md:pt-40`) of the `Hero.jsx` component to prevent the hero content from slipping underneath the newly enlarged translucent header.
- **Section Spacing Optimization**: Globally reduced the vertical padding of all major content sections (from `py-24` down to `py-8`) to create a more compact, modern, and easily scannable layout.
- **Regulatory Updates**: Updated all references of ARN-70362 to the current ARN-302882 across the Header, Footer, and Compliance components. Added specific AMFI commission disclosures to the Compliance section.

## [1.0.0] - Initial React Migration

### Added
- Successfully migrated the legacy HTML/Vanilla JS site into a modern React SPA using Vite.
- Implemented `Framer Motion` for smooth scroll-reveal animations across all sections (Pillars, Solutions, Services).
- Established a central `App.jsx` state manager to handle view switching (`home`, `partner`, `gst`) without triggering browser reloads.
- Integrated Lucide React for consistent vector iconography.
- Set up Tailwind CSS for highly maintainable utility-first styling.
