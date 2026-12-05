// رزرو آنلاین نوبت (آرایشگاه، مطب، مشاوره، کلاس خصوصی) — Hostino template.
// Edit content.json: services, weekly hours, slot length, closed dates. Bookings: /admin (ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, toman, faDate, faDigits, normalizePhone, zonedParts, field } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { isBot, honeypot, formLimit, requireAdmin, sameOrigin, toCsv } = require('./lib/guard')
const { notifyOwner } = require('./lib/notify')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('appointment-booking')
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const toMin = (hm) => { const [h, m] = hm.split(':').map(Number); return h * 60 + m }
const hm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
const addDays = (ymd, n) => { const d = new Date(`${ymd}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
// A date at noon UTC formats to the same calendar day in Iran, so it is safe for Persian labels.
const noon = (ymd) => new Date(`${ymd}T12:00:00Z`)

// Free slots for the coming days: weekly hours minus closed dates, past times and taken slots.
function availability(c) {
  const step = Number(c.slot_minutes) || 30
  const now = zonedParts()
  const earliest = now.hour * 60 + now.minute + (Number(c.min_notice_minutes) || 0)
  const taken = new Set(store.list('bookings').filter((b) => b.status !== 'cancelled').map((b) => `${b.date} ${b.time}`))
  const out = []
  for (let i = 0; i < (Number(c.days_ahead) || 14); i++) {
    const date = addDays(now.ymd, i)
    if ((c.closed_dates || []).includes(date)) continue
    const ranges = c.hours?.[DAYS[noon(date).getUTCDay()]] || []
    const times = []
    for (const r of ranges) {
      const [a, b] = r.split('-').map(toMin)
      for (let t = a; t + step <= b; t += step) {
        if (i === 0 && t < earliest) continue
        if (!taken.has(`${date} ${hm(t)}`)) times.push(hm(t))
      }
    }
    if (times.length) out.push({ date, label: faDate(noon(date)), times })
  }
  return out
}

function bookingPage(c, { error = '', values = {} } = {}) {
  const days = availability(c)
  const v = (k) => esc(values[k] || '')
  return page({
    title: `رزرو نوبت — ${c.name}`,
    description: c.tagline,
    themeColor: '#7a2e4a',
    scripts: ['booking.js'],
    body: `<div class="layout">
  <aside class="intro">
    <p class="eyebrow">رزرو آنلاین نوبت</p>
    <h1>${esc(c.name)}</h1>
    <p class="tagline">${esc(c.tagline || '')}</p>
    <ul class="info">${c.address ? `<li>${esc(c.address)}</li>` : ''}${c.phone ? `<li><a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a></li>` : ''}</ul>
    <ol class="steps"><li>خدمت را انتخاب کنید</li><li>روز و ساعت خالی را بزنید</li><li>نام و شماره را وارد کنید</li></ol>
  </aside>
  <main class="panel">
    ${error ? `<p class="alert" role="alert">${esc(error)}</p>` : ''}
    <form method="post" action="book" id="book">
      <fieldset><legend>۱. خدمت</legend><div class="services">
        ${(c.services || []).map((s, i) => `<label class="svc"><input type="radio" name="service" value="${esc(s.id)}" ${values.service ? (values.service === s.id ? 'checked' : '') : i === 0 ? 'checked' : ''} required><span><b>${esc(s.name)}</b>${s.price ? `<small>${esc(toman(s.price))}</small>` : ''}</span></label>`).join('')}
      </div></fieldset>
      <fieldset><legend>۲. روز و ساعت</legend>
        ${days.length ? `<div class="days" role="radiogroup" aria-label="روز">${days.map((d, i) => `<label class="day"><input type="radio" name="date" value="${d.date}" ${(values.date ? values.date === d.date : i === 0) ? 'checked' : ''} required><span>${esc(d.label)}<small>${faDigits(d.times.length)} نوبت خالی</small></span></label>`).join('')}</div>
        <div class="times" id="times">${days.map((d, i) => `<div class="time-group" data-date="${d.date}" ${(values.date ? values.date === d.date : i === 0) ? '' : 'hidden'}>${d.times.map((t) => `<label class="time"><input type="radio" name="time" value="${t}" ${values.time === t && values.date === d.date ? 'checked' : ''} required><span>${faDigits(t)}</span></label>`).join('')}</div>`).join('')}</div>`
        : '<p class="empty">در روزهای پیش رو نوبت خالی نمانده است. لطفاً تماس بگیرید.</p>'}
      </fieldset>
      <fieldset><legend>۳. مشخصات شما</legend>
        <div class="row"><label>نام و نام خانوادگی<input name="name" value="${v('name')}" required maxlength="80" autocomplete="name"></label>
        <label>شمارهٔ موبایل<input name="phone" value="${v('phone')}" required inputmode="tel" placeholder="۰۹۱۲۱۲۳۴۵۶۷" autocomplete="tel" dir="ltr"></label></div>
        <label>توضیحات (اختیاری)<textarea name="note" rows="2" maxlength="300">${v('note')}</textarea></label>
        ${honeypot}
      </fieldset>
      <button class="submit" ${days.length ? '' : 'disabled'}>ثبت نوبت</button>
    </form>
  </main>
</div>`,
  })
}

app.get('/', (req, res) => res.type('html').send(bookingPage(content())))

app.post('/book', async (req, res, next) => {
  const c = content()
  const values = { service: field(req.body, 'service', 40), date: field(req.body, 'date', 10), time: field(req.body, 'time', 5), name: field(req.body, 'name', 80), phone: field(req.body, 'phone', 20), note: field(req.body, 'note', 300) }
  const fail = (error, status = 400) => res.status(status).type('html').send(bookingPage(c, { error, values }))
  if (isBot(req.body)) return res.redirect(303, `${BASE}/`)
  if (!formLimit(req.ip)) return fail('تعداد درخواست‌ها زیاد بود. چند دقیقهٔ دیگر دوباره تلاش کنید.', 429)
  const service = (c.services || []).find((s) => s.id === values.service)
  const phone = normalizePhone(values.phone)
  if (!service) return fail('یک خدمت را انتخاب کنید.')
  if (values.name.length < 2) return fail('نام را وارد کنید.')
  if (!phone) return fail('شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۱۲۳۴۵۶۷')
  const day = availability(c).find((d) => d.date === values.date)
  if (!day || !day.times.includes(values.time)) return fail('این زمان دیگر خالی نیست. لطفاً زمان دیگری انتخاب کنید.', 409)
  try {
    const b = await store.add('bookings', { service: service.name, date: values.date, time: values.time, name: values.name, phone, note: values.note, status: 'booked' }, (rows) => {
      if (rows.some((r) => r.status !== 'cancelled' && r.date === values.date && r.time === values.time)) throw Object.assign(new Error('taken'), { taken: true })
    })
    notifyOwner(`نوبت جدید — ${c.name}\n${service.name}\n${faDate(noon(b.date))} ساعت ${b.time}\n${b.name} · ${b.phone}${b.note ? `\n${b.note}` : ''}`)
    res.redirect(303, `${BASE}/done/${b.id}`)
  } catch (e) {
    if (e.taken) return fail('همین الان کس دیگری این زمان را گرفت. لطفاً زمان دیگری انتخاب کنید.', 409)
    next(e)
  }
})

app.get('/done/:id', (req, res) => {
  const c = content()
  const b = store.list('bookings').find((x) => x.id === req.params.id)
  if (!b) return res.redirect(302, `${BASE}/`)
  res.type('html').send(page({
    title: `نوبت شما ثبت شد — ${c.name}`,
    noindex: true,
    themeColor: '#7a2e4a',
    body: `<main class="done"><div class="check" aria-hidden="true">✓</div><h1>نوبت شما ثبت شد</h1>
  <dl><dt>خدمت</dt><dd>${esc(b.service)}</dd><dt>زمان</dt><dd>${esc(faDate(noon(b.date)))}، ساعت ${faDigits(b.time)}</dd><dt>به نام</dt><dd>${esc(b.name)}</dd><dt>کد پیگیری</dt><dd dir="ltr">${esc(b.id)}</dd></dl>
  ${c.confirmation_note ? `<p class="note">${esc(c.confirmation_note)}</p>` : ''}<a class="back" href="./">بازگشت</a></main>`,
  }))
})

const columns = [
  { label: 'تاریخ', value: (b) => faDate(noon(b.date)) }, { label: 'ساعت', value: (b) => b.time }, { label: 'خدمت', value: (b) => b.service },
  { label: 'نام', value: (b) => b.name }, { label: 'موبایل', value: (b) => b.phone }, { label: 'توضیحات', value: (b) => b.note || '' },
  { label: 'وضعیت', value: (b) => (b.status === 'cancelled' ? 'لغو شده' : 'ثبت شده') }, { label: 'کد', value: (b) => b.id },
]
const sorted = () => store.list('bookings').sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`))

app.get('/admin', requireAdmin, (req, res) => {
  const today = zonedParts().ymd
  const all = req.query.all === '1'
  const rows = sorted().filter((b) => all || b.date >= today)
  res.type('html').send(adminPage({
    title: all ? 'همهٔ نوبت‌ها' : 'نوبت‌های پیش رو',
    note: all ? '<a href="admin">فقط نوبت‌های پیش رو</a>' : '<a href="admin?all=1">نمایش نوبت‌های گذشته هم</a>',
    columns, rows, csvHref: 'admin/bookings.csv',
    actions: (b) => (b.status === 'cancelled' ? '' : `<form method="post" action="admin/cancel/${esc(b.id)}" class="inline"><button class="btn-sm ghost">لغو</button></form>`),
  }))
})
app.get('/admin/bookings.csv', requireAdmin, (req, res) => res.type('text/csv; charset=utf-8').attachment('bookings.csv').send(toCsv(columns, sorted())))
app.post('/admin/cancel/:id', requireAdmin, sameOrigin, async (req, res) => {
  await store.update('bookings', req.params.id, { status: 'cancelled' })
  res.redirect(303, `${BASE}/admin`)
})

listen(app)
