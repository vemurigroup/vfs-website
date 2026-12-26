# Chat Assistant — How It Works and How to Edit It

The **"Ask us"** button (bottom-left of every page) opens the VFS Assistant: a chat window that answers questions about every service on the site and hands visitors over to WhatsApp or the call-back form.

It is **rule-based and runs entirely in the visitor's browser** — no AI service, no API key, no server, nothing typed is sent or stored anywhere. Every answer is written by you, in one file, which keeps it predictable and AMFI-compliant.

| What | Where |
|---|---|
| Topics, answers, keywords, buttons (edit this) | [`src/data/chatbotKnowledge.js`](../src/data/chatbotKnowledge.js) |
| Translations of answers and labels | [`src/i18n/translations.js`](../src/i18n/translations.js) |
| The chat window (no need to edit) | [`src/components/ChatAssistantPanel.jsx`](../src/components/ChatAssistantPanel.jsx) |
| The "Ask us" button | [`src/components/ChatAssistant.jsx`](../src/components/ChatAssistant.jsx) |

---

## 1. What a visitor sees

1. **Greeting** with a button for every service topic (14 today: Mutual Funds & SIP, SIF, Insurance, NPS & Retirement, Loans, Bonds/FD/Gold & Silver, Private Equity, Global Investing, Goal-based Investing, KYC & EPF Help, Calculators, MyFamilyRecords, VFS Office, Contact Us).
2. **Tap a topic or type a question** → a short answer plus action buttons (open a section of the site, open a partner portal, WhatsApp us, request a call back).
3. **"All topics"** brings the menu back. Anything it doesn't understand gets a polite fallback with the topic menu and a WhatsApp button.

The header always says *"Automated help · information only, not investment advice"*, and the SEBI risk line sits under the input box.

## 2. How typed questions are matched

Each topic and common question has a list of `keywords`. The visitor's text is lower-cased and checked for those keywords (short ones like `sip`, `pf`, `nps` must be whole words; longer ones can be part of a word, so `insur` would match "insurance"). Multi-word keywords count more than single words, so "loan against mutual funds" goes to **Loans**, not **Mutual Funds**.

Order of priority:
1. **Compliance questions first** — `advice` ("which fund is best", "recommend", "should I buy"), `guarantee`, `charges`, `arn`. These win whenever they match, so "best mutual fund for SIP" always gets the no-advice answer.
2. **Service topics** — most keyword points wins.
3. **Greeting / thanks.**
4. Nothing matched → fallback.

## 3. Common edits

### Change an answer
Edit its `answer` in `chatbotKnowledge.js`. **Changed wording is new text**, so add its translation for all five languages (Step 5 below) — or `npm test` fails.

### Help it understand more questions
Add words visitors actually type to the topic's `keywords` (lower-case). Keywords are never shown, so they don't need translating. Example — make "SGB" go to Bonds/Gold: add `'sgb'` to the `fixed-income` topic.

### Add a new topic
Copy an existing block in `TOPICS` and fill in:

```js
{
  id: 'pms',                                 // unique
  label: 'PMS',                              // button text (translate)
  keywords: ['pms', 'portfolio management'],
  answer: 'A short description of the service…', // translate
  actions: [
    { type: 'section', label: 'Services', target: 'services' },
    { type: 'whatsapp', label: 'Talk to us', target: 'PMS' },
  ],
},
```

Topics appear in the menu in the order listed.

### Action buttons

| `type` | `target` | What happens |
|---|---|---|
| `section` | a home-page section id: `services`, `solutions`, `sip` (calculators), `compare`, `kyc`, `faq`, `compliance`, `contact` | Scrolls there (switches to the home page first); closes the chat |
| `view` | `sif` or `vfs-benefits` | Opens that page; closes the chat |
| `link` | a full `https://` URL | Opens in a new tab; chat stays open |
| `whatsapp` | the topic, in English | Opens WhatsApp to the first person in `whatsappTeam.js` with "…I would like to know about *topic*." |
| `callback` | `contact` | Scrolls to the call-back form |

Reuse existing button labels where you can (`Talk to us`, `Chat on WhatsApp`, `Calculators`, `Services`, `More about SIF`…) — they're already translated.

### Step 5 — translate and test
Run from `main/`:

```bash
npm run test:i18n
```

It lists every label/answer missing a translation. Add each to all five language blocks (`hi`, `te`, `ta`, `kn`, `ml`) in `src/i18n/translations.js` — the English text on the left must match exactly. Then:

```bash
npm test
```

The chat tests check that every topic in the list appears in the menu, that the SIF answer's button opens `/sif`, that "which fund is best for SIP?" gets the no-advice answer, the fallback, and the Hindi translation.

## 4. Compliance rules for answers

AMFI's Code of Conduct for Mutual Fund Distributors applies to everything the assistant says:

- **No advice or recommendations** — never name a fund or say what to buy/sell. Keep the `advice` intent and its keywords.
- **No return figures, "safe", "guaranteed", "beat inflation"** or similar outcome claims.
- **No adviser-type wording** — avoid "advisor", "consultant", "financial planning", "wealth manager".
- Keep the Regular Plan / commission disclosure in the `charges` answer, and the risk line under the input.
- Insurance answers keep "Insurance is the subject matter of solicitation"; loan answers keep the referral-partner wording.

## 5. Privacy and performance

- Nothing the visitor types leaves their browser; there's no chat history or analytics. If you later want conversations saved, that needs a server (and a privacy notice).
- Only the small "Ask us" button is in the page's main bundle; the chat window and its knowledge base (~5 KB compressed) download the first time someone opens it.
- Upgrading to an AI assistant later would need a server-side component to keep any API key secret — never put a key in the website code.
