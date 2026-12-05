// Persian text helpers: digits, money, phone numbers and the Persian (Jalali) calendar via Intl.
const TZ = process.env.TZ_NAME || 'Asia/Tehran'

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const toLatinDigits = (s) => String(s ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
const faNum = (n) => new Intl.NumberFormat('fa-IR').format(n)
const toman = (n) => `${faNum(n)} تومان`
const faDigits = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d])

// Iranian mobile numbers: 09xxxxxxxxx, also accepts +989…, 989… and Persian digits.
function normalizePhone(input) {
  let p = toLatinDigits(input).replace(/[\s\-()]/g, '')
  if (p.startsWith('+98')) p = '0' + p.slice(3)
  else if (p.startsWith('0098')) p = '0' + p.slice(4)
  else if (p.startsWith('98') && p.length === 12) p = '0' + p.slice(2)
  return /^09\d{9}$/.test(p) ? p : null
}
const validEmail = (e) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/.test(String(e || ''))

const fmt = (opts) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { timeZone: TZ, ...opts })
const faDate = (d) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d))
const faDateFull = (d) => fmt({ year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(d))
const faDateTime = (d) => fmt({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(d)).replace(/[,،]\s*/, ' · ')

// Wall-clock parts in the business time zone (Asia/Tehran by default).
function zonedParts(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false })
    .formatToParts(date).map((x) => [x.type, x.value]))
  return { ymd: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, minute: Number(p.minute), weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) }
}

// UTC instant of a wall-clock time in the business time zone (handles any offset, e.g. Iran's +03:30).
function zonedToUtc(ymd, hhmm) {
  const [y, mo, d] = ymd.split('-').map(Number)
  const [h, mi] = hhmm.split(':').map(Number)
  const guess = Date.UTC(y, mo - 1, d, h, mi)
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
    .formatToParts(new Date(guess)).map((x) => [x.type, x.value]))
  const shown = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute)
  return new Date(guess - (shown - guess))
}

// Text helper: a field from a submitted form, trimmed and cut to a maximum length.
const field = (body, name, max = 200) => String(body?.[name] ?? '').trim().slice(0, max)

module.exports = { TZ, esc, toLatinDigits, faNum, faDigits, toman, normalizePhone, validEmail, faDate, faDateFull, faDateTime, zonedParts, zonedToUtc, field }
