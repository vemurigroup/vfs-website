# WhatsApp Chat Team — How to Add or Change People

The green WhatsApp button (bottom-right of every page) opens a **team panel**: a list of people a visitor can chat with, each showing their topic, name, photo and whether they're available right now. Tapping a person opens a short form (name, email, topic, message); **Continue to WhatsApp** opens a WhatsApp chat **with that person's number**, with the details filled in.

Today one person handles everything. When employees join, add them to one list — no other code changes.

| What | Where |
|---|---|
| The team list (edit this) | [`src/data/whatsappTeam.js`](../src/data/whatsappTeam.js) |
| Team photos | `public/team/` |
| Topic translations | [`src/i18n/translations.js`](../src/i18n/translations.js) |
| The panel itself (no need to edit) | [`src/components/WhatsAppWidget.jsx`](../src/components/WhatsAppWidget.jsx) |

---

## 1. Add a person

**Step 1 — Add them to the list.** Open `src/data/whatsappTeam.js`. Copy the example block at the bottom of `WHATSAPP_TEAM`, remove the `//` marks, and fill it in:

```js
export const WHATSAPP_TEAM = [
  {
    id: 'vfs',
    name: 'Vemuri Financial Services',
    role: 'Mutual Funds, Insurance, Loans & Support',
    phone: '919886291668',
    photo: '',
    days: [1, 2, 3, 4, 5, 6],
    hours: { start: 10, end: 19 },
    interest: 'SIP Mutual Funds',
  },
  {
    id: 'ravi',                          // unique, lowercase, no spaces
    name: 'Ravi Kumar',
    role: 'MF Transaction Query',
    phone: '919800000000',               // country code + number, digits only
    photo: '/team/ravi.jpg',             // or '' for initials
    days: [1, 2, 3, 4, 5, 6],            // Mon–Sat
    hours: { start: 10, end: 18 },       // 10:00–18:00 India time
    interest: 'SIP Mutual Funds',
  },
]
```

People appear in the panel **in the order listed** — put the most-used contact first.

**Step 2 — Add their photo (optional).** Save a square photo (about 200 × 200 px, under 100 KB, `.jpg` or `.png`) as `public/team/<id>.jpg` and set `photo: '/team/<id>.jpg'`. Leave `photo: ''` to show coloured initials (e.g. "RK"). If the photo file is missing, initials are shown automatically.

**Step 3 — Translate the topic, if it's new wording.** The topic (`role`) is shown in all five site languages. If you reuse a topic that's already in use, skip this step. For a new topic, add one line to **each** of the five language blocks (`hi`, `te`, `ta`, `kn`, `ml`) in `src/i18n/translations.js` — next to the existing `'Mutual Funds, Insurance, Loans & Support'` line is a good place:

```js
  hi: {
    ...
    'MF Transaction Query': 'म्यूचुअल फंड लेनदेन संबंधी प्रश्न',
  },
  te: {
    ...
    'MF Transaction Query': 'మ్యూచువల్ ఫండ్ లావాదేవీ సందేహం',
  },
  // …and ta, kn, ml
```

The English text on the left must match `role` exactly. `npm run test:i18n` lists anything missing (Step 4) — it fails until all five languages have the topic.

**Step 4 — Test and deploy.** From `main/`:

```bash
npm test
```

It must end with `… passed` and no failures. The WhatsApp tests check that **every** person in the list appears in the panel, and that choosing the first person opens WhatsApp with their number. Then deploy as usual ([`DEPLOYMENT.md`](../DEPLOYMENT.md)): upload the contents of `dist/` — including the new photo in `dist/team/`.

---

## 2. Field reference

| Field | Required | What it does | Example |
|---|---|---|---|
| `id` | yes | Unique key; also the suggested photo file name | `'ravi'` |
| `name` | yes | Shown in bold under the topic, and in the form header | `'Ravi Kumar'` |
| `role` | yes | The topic this person handles (English; translated — see Step 3) | `'Portal Query'` |
| `phone` | yes | WhatsApp number the chat opens with: country code + number, **digits only** (no `+`, spaces or dashes) | `'919800000000'` |
| `photo` | no | Path to a photo in `public/team/`, or `''` for initials | `'/team/ravi.jpg'` |
| `days` | yes | Working days: `0` = Sunday, `1` = Monday … `6` = Saturday | `[1, 2, 3, 4, 5]` (Mon–Fri) |
| `hours` | yes | Working hours, **India time**, 24-hour clock. `start` is included, `end` is not | `{ start: 9, end: 17 }` = 9:00–16:59 |
| `interest` | yes | Topic pre-selected in the form's "What are you looking for?" list. Must be one of: `SIP Mutual Funds`, `SWP & Regular Income`, `Fixed Deposits`, `Bonds`, `NPS`, `Loan Against Securities`, `Loan Against Mutual funds`, `Loan Assistance`, `EPF`, `Services`, `Others` | `'NPS'` |

**Availability dot:** green **"Available now"** inside the person's `days` + `hours` (India time), otherwise grey **"Away · replies next working day"**. It's based on the schedule only — it doesn't know about public holidays, leave, or whether the person is actually on WhatsApp. On a holiday the panel may still say "Available now"; if that matters, temporarily narrow `days` or remove the person for the day.

---

## 3. Common changes

| Change | What to edit |
|---|---|
| Change someone's working hours or days | Their `hours` / `days` |
| Change someone's number | Their `phone` (digits only, with country code) |
| Someone leaves | Delete their block from `WHATSAPP_TEAM` (and their photo from `public/team/`). Keep at least one person in the list. |
| Reorder the panel | Move the blocks — the panel follows the list order |
| One person covers fewer topics once others join | Change their `role` (and translate it if the wording is new — Step 3), e.g. to `'Client Support'` |

The message a team member receives on WhatsApp is always in English, whatever language the visitor uses:

```
Hello Vemuri Financial Services!

*Name:* …
*Email:* …
*Looking For:* …
*Message:* …
```

---

## 4. Before listing an employee (compliance)

- **AMFI registration**: AMFI's Code of Conduct (Master Circular for MFDs, Chapter 7, 5(a)) requires everyone engaged in marketing, sale or distribution of mutual funds to hold a valid **NISM certificate** and **EUIN** registered under the ARN. Anyone whose topic involves mutual fund transactions or queries should have this before being listed. Purely operational roles (portal login help, document collection) don't need to be listed as handling mutual funds.
- **No advisory titles** (Code of Conduct 5(g)): topics and titles must not use "Advisor", "Adviser", "Consultant", "Wealth Manager", "Financial Planner" or similar — use topics like "MF Transaction Query", "Portal Query", "Client Support", "Insurance Query".
- **Consent**: get the employee's consent before publishing their name, photo and WhatsApp number — the website is public. A WhatsApp Business number per person (rather than a personal number) is recommended.
- **Removal**: when someone leaves, remove them the same day so clients don't message a number nobody answers.
