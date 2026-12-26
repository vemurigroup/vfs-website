// WhatsApp chat team — shown in the floating WhatsApp panel (WhatsAppWidget.jsx).
// Add, remove or reorder people here; nothing else needs to change.
// How-to (fields, photos, translations, testing): docs/WHATSAPP-TEAM.md
//
//   id        unique, lowercase, no spaces
//   name      shown under the topic
//   role      the topic this person handles (English). New wording must be
//             added to src/i18n/translations.js for all 5 languages, or
//             `npm run test:i18n` fails — see the doc.
//   phone     WhatsApp number: country code + number, digits only (no +, spaces)
//   photo     optional square image in public/team/, e.g. '/team/ravi.jpg';
//             leave '' to show coloured initials instead
//   days      working days, 0 = Sunday … 6 = Saturday
//   hours     working hours in India time (24h): start inclusive, end exclusive
//   interest  topic pre-selected in the form (must match an option value in
//             WhatsAppWidget.jsx's "What are you looking for?" list)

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
  // Example — a future employee (copy, fill in, remove the // marks):
  // {
  //   id: 'ravi',
  //   name: 'Ravi Kumar',
  //   role: 'MF Transaction Query',
  //   phone: '919800000000',
  //   photo: '/team/ravi.jpg',
  //   days: [1, 2, 3, 4, 5, 6],
  //   hours: { start: 10, end: 18 },
  //   interest: 'SIP Mutual Funds',
  // },
]

// True when `member` is within working hours right now (India time).
export function isAvailableNow(member, now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: 'numeric', hourCycle: 'h23' })
      .formatToParts(now).map(p => [p.type, p.value])
  )
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  const hour = Number(parts.hour)
  return member.days.includes(day) && hour >= member.hours.start && hour < member.hours.end
}
