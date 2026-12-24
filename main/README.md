# Vemuri Financial Services Website

A modern, high-performance, fully responsive Single Page Application (SPA) for **Vemuri Financial Services**, live at [fin.vemurigroup.in](https://fin.vemurigroup.in/). It is the digital front door for clients: financial pillars, solutions, services, calculators, a SIF explainer, a Partner Hub and regulatory compliance.

Vemuri Financial Services is the brand name of Sita Rama Ranganadha Ramanujadasu Vemuri — AMFI-registered Mutual Fund Distributor, ARN-302882.

## 🚀 Tech Stack

- **Framework**: React 19
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Linting**: oxlint

## 📦 Features

- **SPA routing**: views switch without a page reload — `?view=partner`, `?view=gst`, `?view=vfs-benefits`, and the SIF page at the real path `/sif` (needs the shipped `.htaccess` on Apache; see [DEPLOYMENT.md](DEPLOYMENT.md#spa-routing--refresh-handling)).
- **SIF page** (`/sif`): Specialized Investment Funds explained — strategies, a 21-AMC SIF directory, eligibility, risks, performance tools, distributor disclosure and the SEBI risk warning.
- **Calculators**: SIP → Waiting → SWP planner, SIP, Lumpsum, **SIF** (allocation across strategies + ₹10 lakh minimum check), SWP, FD, Inflation.
- **Six languages**: English, हिन्दी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം — every rendered string, checked by `npm run test:i18n`.
- **Compliance**: AMFI, IRDAI, PFRDA and RBI disclosures. The AMFI distributor disclosure (name + tagline + ARN) follows the AMFI Master Circular for MFDs and lives in one place — [`src/components/arnConfig.js`](src/components/arnConfig.js).
- **Partner Hub** (`?view=partner`): partner portals, relationship-manager contacts, the full AMFI AMC list and message templates.
- **WhatsApp & consultation**: floating WhatsApp enquiry form and a "Book Consultation" button.
- **Responsive**: mobile-first; reviewed at 360–390 px.

## 🛠️ Local Development

### Prerequisites
- Node.js 22+ (18+ runs the app; the E2E tests need 22+)
- Chrome or Edge (for `npm run test:e2e`)

### Getting started

The live app is in `main/`; `pv0/` and `pv1/` alongside it are archived earlier versions.

```bash
cd vfs-website/main
npm install
npm run dev        # http://localhost:5173
```

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve `dist/` locally (http://localhost:4173) |
| `npm run lint` | oxlint |
| `npm test` | Lint → translation coverage → build → headless-browser E2E. **Run before every deploy.** |
| `npm run test:i18n` | Translation coverage only |
| `npm run test:e2e` | Browser E2E only, against the existing `dist/` |

Details: [TESTING.md](TESTING.md). Deploying: [DEPLOYMENT.md](DEPLOYMENT.md). History: [CHANGELOG.md](CHANGELOG.md).

## 📁 Project Structure

```text
main/
├── public/                  # Copied into dist/ as-is: .htaccess, sitemap, robots, icons, logo
├── scripts/
│   ├── e2e.mjs              # Headless-browser E2E suite (npm run test:e2e)
│   └── i18n-check.mjs       # Translation coverage check (npm run test:i18n)
├── src/
│   ├── components/          # Page sections and views (Header, Hero, SifPage, SifCalculator, PartnerHub, ...)
│   │   ├── arnConfig.js     # ARN, ARN holder, brand, AMFI tagline (+ SIF distributor switch)
│   │   └── ArnDisclosure.jsx
│   ├── data/partnerData.json  # Partner Hub portals, AMC list, templates
│   ├── i18n/                # Language context, supported languages, translation dictionaries
│   ├── App.jsx              # View routing (?view=..., /sif)
│   ├── main.jsx             # React DOM rendering
│   └── index.css            # Global CSS, Tailwind directives, keyframes
├── vercel.json              # SPA rewrite for the Vercel staging site
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## 🤝 Contributing

- Keep components modular and style with Tailwind to stay consistent with the existing design.
- Wrap every user-visible string in `t('...')` and add its translation for all five languages — `npm run test:i18n` fails otherwise.
- Don't edit the AMFI tagline or ARN wording inline; change it in `arnConfig.js`.
- Check new work on a phone-width viewport, and run `npm test` before deploying.
