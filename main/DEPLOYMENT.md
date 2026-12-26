# Deployment Guide

This document covers running the Vemuri Financial Services site locally and deploying a production build to GoDaddy (or any cPanel/shared host).

The app is a Vite + React 19 Single Page Application (SPA). There is no server-side code — the production output is a static `dist/` folder (HTML, CSS, JS) that any web host can serve.

---

## 1. Local Development

### Prerequisites
- Node.js v18 or higher
- npm (bundled with Node.js)

### Steps

```bash
# From vfs-website/main (this folder)
npm install       # installs dependencies into node_modules/
npm run dev        # starts the Vite dev server
```

Vite prints the local URL, normally **http://localhost:5173/**. The dev server has hot module reload — edits under `src/` appear instantly without a manual refresh.

To stop the server, press `Ctrl+C` in the terminal running it (or kill the process listening on port 5173).

### Useful local scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local dev server with HMR |
| `npm run build` | Produce the optimized production build in `dist/` |
| `npm run preview` | Serve the built `dist/` folder locally, to sanity-check the production bundle before deploying |
| `npm run lint` | Run oxlint over the codebase |
| `npm test` | **Run before every deploy** — lint, translation coverage, build, headless-browser E2E (see [`TESTING.md`](TESTING.md)) |
| `npm run test:i18n` | Translation coverage only |
| `npm run test:e2e` | Browser E2E only, against the existing `dist/` |

> Note: the repo also lives inside XAMPP's `htdocs/`, so Apache can serve `vfs-website/` directly at `https://localhost/vfs-website/` — but that only works for the **legacy static site**, now archived under [`../pv1/`](../pv1/) (and `../pv0/`). The current React app in this `main/` folder is not static markup; it must be built (`npm run build`) or run through the Vite dev server. Apache serving the raw `src/` folder will 404 on `/src/main.jsx`.

---

## 2. Production Build

```bash
npm install        # if not already installed
npm test           # lint + translations + build + browser E2E — must end "34/34 passed"
```

`npm test` includes `npm run build`, so a passing run leaves a tested `dist/` folder ready to upload:

```text
dist/
├── .htaccess                    # SPA fallback + force HTTPS — hidden file, must be uploaded
├── index.html
├── sitemap.xml, robots.txt, manifest.json, favicons, logo
└── assets/
    ├── index-<hash>.css
    ├── index-<hash>.js          # main bundle (home page)
    ├── SifPage-<hash>.js        # SIF page (/sif), loaded on demand
    ├── GstHelper-<hash>.js      # GST tools, loaded on demand
    ├── PartnerHub-<hash>.js     # Partner Hub, loaded on demand
    └── VfsOfficeBenefits-<hash>.js
```

The SIF, GST Helper, Partner Hub and VFS Office Benefits views are code-split (lazy-loaded) so the initial page load stays light — those chunks only download when a visitor opens those sections.

To look at the build yourself before uploading:

```bash
npm run preview
```

This serves `dist/` at `http://localhost:4173/` with the same SPA fallback the `.htaccess` provides on Apache.

---

## 3. Deploying to GoDaddy (cPanel / Shared Hosting)

GoDaddy shared hosting plans serve static files from `public_html/`. There is no build step on the server — you build locally (or in CI) and upload the finished `dist/` contents.

### Option A: cPanel File Manager (no FTP client needed)

1. Run `npm test` locally and confirm it ends with `34/34 passed`.
2. Zip the **contents** of `dist/` (the files inside `dist/`, not the `dist` folder itself — and including the hidden `.htaccess`) into `site.zip`.
   > ⚠️ **Don't use Windows PowerShell 5.1's `Compress-Archive` or Explorer's "Send to → Compressed folder" for this.** PowerShell 5.1 writes paths with backslashes (`assets\index.js`); when cPanel's Linux server extracts the zip it creates files literally named `assets\index.js` instead of an `assets/` folder, and the site loads blank. Use 7-Zip, `tar -a -cf site.zip -C dist .` (Windows 10+ ships `tar`), or PowerShell 7's `Compress-Archive`. Check that `.htaccess` is in the zip — some tools skip dotfiles.
3. Log in to GoDaddy → **My Products** → your hosting plan → **cPanel Admin**.
4. Open **File Manager**, navigate to `public_html/` (or the subfolder for your domain/subdomain, if the site isn't at the domain root).
5. If this is a redeploy, back up or clear the old files first (keep any non-site files like `.well-known/` untouched).
6. Click **Upload**, upload `site.zip` into `public_html/`, then select it and choose **Extract**.
7. Delete `site.zip` after extraction. Confirm `index.html` and the `assets/` folder sit directly inside `public_html/`.

### Option B: FTP (FileZilla or similar)

1. Get your FTP credentials from GoDaddy → **cPanel** → **FTP Accounts** (or use the primary hosting account credentials).
2. Connect FileZilla to `ftp.yourdomain.com` (or the host GoDaddy provides), port 21, using those credentials.
3. On the remote side, navigate to `public_html/`.
4. Drag the **contents** of your local `dist/` folder into `public_html/` (again, contents — not the folder itself). In FileZilla, turn on **Server → Force showing hidden files** so `.htaccess` is visible and gets uploaded.
5. Confirm `index.html` and `.htaccess` are directly inside `public_html/`, alongside the `assets/` folder.

### SPA routing / refresh handling

Most views use a `?view=...` query parameter on a single `index.html` (`/?view=partner`, `/?view=gst`, `/?view=vfs-benefits`), which any static host serves without configuration. The **SIF page is a real path — `/sif`** — so it can be shared as `fin.vemurigroup.in/sif`. A static host has no `sif` file, so without a rewrite, opening or refreshing `/sif` returns **404**.

The rewrite ships with every build: [`public/.htaccess`](public/.htaccess) is copied into `dist/` and uploaded with the site. It does two things:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Force HTTPS (X-Forwarded-Proto guard avoids a loop behind a TLS proxy/CDN)
  RewriteCond %{HTTPS} off
  RewriteCond %{HTTP:X-Forwarded-Proto} !https
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

  # SPA fallback: anything that isn't a real file or folder gets index.html
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

Both rules are in the one file on purpose: uploading `dist/` **replaces** whatever `.htaccess` was on the server, so a separately added HTTPS rule would otherwise be lost. If the server's `.htaccess` has other rules you need (added by GoDaddy or by hand), merge them into `public/.htaccess` before building.

Real files (`/assets/*`, `/sitemap.xml`, `/robots.txt`, favicons) are served as-is. Unknown paths fall back to the home page rather than a 404.

The Vercel staging site uses [`vercel.json`](vercel.json) for the same rewrite and headers.

### Partner Hub login (PHP)

The Partner Hub (`?view=partner`) asks for a login. The partner data is **not** in the website code: it lives in `partner-data/partners.json`, a folder whose own `.htaccess` refuses every direct request. `api/partner-hub.php` checks the login against a salted PBKDF2 hash in `partner-data/credentials.json` and only then returns the data.

- **Needs PHP** on the host (GoDaddy shared hosting has it). After uploading, check: `https://fin.vemurigroup.in/partner-data/partners.json` must show **403 Forbidden**, and the Partner Hub login must work. If the login says "Could not load the Partner Hub", PHP isn't running for this folder.
- **Set / change the login** (do this before going live — the current password is weak and has appeared in this repo's history): `npm run partner-password -- <username> <new-password>`, then rebuild and upload. Only the hash is stored.
- **`credentials.json` is not in git** (the repo is public). It exists only on the machine you build from and inside `dist/` you upload. On a fresh clone, run `npm run partner-password` once before building, or the login reports "not configured".
- **`partners.json` is not in git either.** The GitHub repo is a public fork, and GitHub never allows a fork to be made private, so the Partner Hub data (RM names and mobiles) is kept only on the machine you build from — **back it up yourself** (e.g. a copy in your own cloud drive). It still goes to the server inside every `dist/`. To version it, move the project to a new private (non-fork) repository.
- **Edit partner data** in `public/partner-data/partners.json` (cards, links, RM details). A field listed in a card's `"reveal"` array (e.g. `"RM Number"`) is masked until "View".

### Security headers, caching and compression

The same `.htaccess` also sends security headers (HSTS, `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, Content-Security-Policy), blocks dotfiles and source maps, turns off directory listing, makes `index.html` revalidate on every visit (so uploads show immediately), caches hashed `assets/` for a year, and compresses text files.

**The Content-Security-Policy only allows what the site uses today**: its own files, inline styles, the contact form's Google Apps Script endpoint (`script.google.com`), the Google Maps embed (`www.google.com`), and the SIF page videos (thumbnails from `i.ytimg.com`, player from `www.youtube-nocookie.com`). **If you add a new third-party service** (analytics, a chat widget, an embedded video, a font CDN), add its domain to the matching directive in both `public/.htaccess` and `vercel.json`, or the browser will block it. `npm run test:e2e` against Apache (see TESTING.md) reports any blocked request.

---

## 4. Post-Deployment Checklist

- **Load the live domain** and confirm the hero section renders (not a blank page — a blank page usually means `assets/` didn't upload, or paths are wrong).
- **Browser console**: open DevTools → Console on the live site, confirm no 404s for JS/CSS chunks.
- **WhatsApp button**: click the floating WhatsApp button, confirm it opens a chat to `+91 98862 91668`.
- **Portal links**: "VFS Office" and "Client Login" open their respective subdomains (`vfsoffice.vemurigroup.in`, `vfs.vemurigroup.in`) in a new tab.
- **GST Helper / Partner Hub / VFS Office Benefits**: open each via the footer links, confirm they load (these are the lazy-loaded chunks — first load will show a brief spinner).
- **SIF page**: open `https://fin.vemurigroup.in/sif` directly **and refresh it**. A 404 means `.htaccess` is missing from `public_html/` (it's a hidden file). Also open `http://fin.vemurigroup.in/` and confirm it redirects to `https://`.
- **AMFI disclosure**: footer shows "Sita Rama Ranganadha Ramanujadasu Vemuri — AMFI-registered Mutual Fund Distributor | ARN-302882" and the SEBI risk line.
- **Language switch**: pick a language in the header and confirm the SIF page and footer translate (the AMFI tagline stays in English).
- **Mobile check**: verify the header collapses to the hamburger menu and the layout doesn't overflow horizontally.
- **Cache-busting**: Vite hashes filenames per build (`index-<hash>.js`), so re-uploading a new `dist/` after every change is enough — no manual cache purge needed, as long as you replace **all** files in `public_html/`, not just some.
- **Lighthouse**: run a quick Performance/SEO pass in Chrome DevTools against the live URL.

---

## 5. Alternative Hosts

GoDaddy is the primary production target, but since the output is a static SPA it can also be deployed elsewhere:

- **Vercel** — already configured for this project (preview/staging), live at [vfs-website-three.vercel.app](https://vfs-website-three.vercel.app). Root Directory is set to `main` (the app's `package.json` isn't at the repo root); framework preset auto-detects as Vite (build command `npm run build`, output `dist`). `vercel.json` in `main/` rewrites unknown paths to `index.html` so `/sif` works there too (Vercel ignores `.htaccess`). Deploy with `vercel --prod` from the repo root, or push to `main` for an automatic build if the GitHub integration is connected. See the root [`README.md`](../README.md#4-deploy-to-vercel) for full setup steps.
- **AWS S3 + CloudFront**: upload `dist/` to an S3 bucket with static website hosting enabled (index document `index.html`), front it with CloudFront for HTTPS + caching. Not currently configured for this project.
