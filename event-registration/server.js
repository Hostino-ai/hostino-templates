// ثبت‌نام رویداد، کارگاه و دوره — Hostino template.
// Edit content.json: event details, capacity, waitlist. Sign-ups and CSV: /admin (ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, toman, faNum, normalizePhone, validEmail, faDateTime, field } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { isBot, honeypot, formLimit, requireAdmin, toCsv } = require('./lib/guard')
const { notifyOwner } = require('./lib/notify')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('event-registration')
const confirmed = () => store.list('signups').filter((s) => s.status === 'confirmed').length

function eventPage(c, { error = '', values = {} } = {}) {
  const taken = confirmed()
  const left = Math.max(0, (Number(c.capacity) || 0) - taken)
  const full = left === 0
  const open = c.registration_open !== false && (!full || c.waitlist)
  const pct = c.capacity ? Math.min(100, Math.round((taken / c.capacity) * 100)) : 0
  const v = (k) => esc(values[k] || '')
  return page({
    title: `${c.title} — ثبت‌نام`,
    description: c.summary,
    themeColor: '#0f3d3e',
    body: `<header class="hero"><div class="wrap hero-grid">
  <div>
    <p class="eyebrow">${esc(c.organizer || '')}</p>
    <h1>${esc(c.title)}</h1>
    <p class="summary">${esc(c.summary || '')}</p>
  </div>
  <dl class="ticket">
    <div><dt>تاریخ</dt><dd>${esc(c.date)}</dd></div>
    <div><dt>زمان</dt><dd>${esc(c.time || '')}</dd></div>
    <div><dt>مکان</dt><dd>${esc(c.place || '')}</dd></div>
    <div><dt>هزینه</dt><dd>${c.price ? esc(toman(c.price)) : 'رایگان'}</dd></div>
  </dl>
</div></header>
<main class="wrap main-grid">
  <section>
    ${(c.agenda || []).length ? `<h2>برنامه</h2><ol class="agenda">${c.agenda.map((a) => `<li><time>${esc(a.time)}</time><span>${esc(a.title)}</span></li>`).join('')}</ol>` : ''}
    ${(c.faq || []).length ? `<h2>پرسش‌های رایج</h2><div class="faq">${c.faq.map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>` : ''}
  </section>
  <aside class="signup" id="signup">
    <div class="seats"><div class="seats-top"><b>${full ? 'ظرفیت تکمیل شد' : `${faNum(left)} جای خالی`}</b><span>از ${faNum(c.capacity)} نفر</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>
    ${error ? `<p class="alert" role="alert">${esc(error)}</p>` : ''}
    ${open ? `<form method="post" action="register">
      <label>نام و نام خانوادگی<input name="name" value="${v('name')}" required maxlength="80" autocomplete="name"></label>
      <label>شمارهٔ موبایل<input name="phone" value="${v('phone')}" required inputmode="tel" dir="ltr" placeholder="۰۹۱۲۱۲۳۴۵۶۷" autocomplete="tel"></label>
      ${c.ask_email ? `<label>ایمیل (اختیاری)<input name="email" type="email" value="${v('email')}" dir="ltr" maxlength="120" autocomplete="email"></label>` : ''}
      ${c.ask_city ? `<label>شهر<input name="city" value="${v('city')}" maxlength="60"></label>` : ''}
      ${honeypot}
      <button class="submit">${full ? 'ثبت در فهرست انتظار' : 'ثبت‌نام'}</button>
      ${full ? '<p class="hint">ظرفیت پر شده؛ اگر جایی خالی شود به ترتیب ثبت با شما تماس می‌گیریم.</p>' : ''}
    </form>` : '<p class="closed">ثبت‌نام بسته شده است.</p>'}
  </aside>
</main>`,
  })
}

app.get('/', (req, res) => res.type('html').send(eventPage(content())))

app.post('/register', async (req, res, next) => {
  const c = content()
  const values = { name: field(req.body, 'name', 80), phone: field(req.body, 'phone', 20), email: field(req.body, 'email', 120), city: field(req.body, 'city', 60) }
  const fail = (error, status = 400) => res.status(status).type('html').send(eventPage(c, { error, values }))
  if (isBot(req.body)) return res.redirect(303, `${BASE}/`)
  if (c.registration_open === false) return fail('ثبت‌نام بسته شده است.', 403)
  if (!formLimit(req.ip)) return fail('تعداد درخواست‌ها زیاد بود. چند دقیقهٔ دیگر دوباره تلاش کنید.', 429)
  const phone = normalizePhone(values.phone)
  if (values.name.length < 2) return fail('نام را وارد کنید.')
  if (!phone) return fail('شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۱۲۳۴۵۶۷')
  if (values.email && !validEmail(values.email)) return fail('ایمیل درست نیست.')
  try {
    // The status is decided inside the store lock, so two people can never take the last seat together.
    const record = { name: values.name, phone, email: values.email, city: values.city, status: 'confirmed' }
    const s = await store.add('signups', record, (rows) => {
      if (rows.some((r) => r.phone === phone)) throw Object.assign(new Error('dup'), { dup: true })
      if (rows.filter((r) => r.status === 'confirmed').length >= Number(c.capacity)) {
        if (!c.waitlist) throw Object.assign(new Error('full'), { full: true })
        record.status = 'waitlist'
      }
    })
    notifyOwner(`${s.status === 'confirmed' ? 'ثبت‌نام جدید' : 'فهرست انتظار'} — ${c.title}\n${s.name} · ${s.phone}${s.email ? ` · ${s.email}` : ''}\nتعداد ثبت‌نام: ${confirmed()} از ${c.capacity}`)
    res.redirect(303, `${BASE}/done/${s.id}`)
  } catch (e) {
    if (e.dup) return fail('با این شماره قبلاً ثبت‌نام شده است.', 409)
    if (e.full) return fail('ظرفیت تکمیل شد.', 409)
    next(e)
  }
})

app.get('/done/:id', (req, res) => {
  const c = content()
  const s = store.list('signups').find((x) => x.id === req.params.id)
  if (!s) return res.redirect(302, `${BASE}/`)
  const wait = s.status === 'waitlist'
  res.type('html').send(page({
    title: `${wait ? 'در فهرست انتظار' : 'ثبت‌نام انجام شد'} — ${c.title}`,
    noindex: true,
    body: `<main class="done"><p class="eyebrow">${esc(c.title)}</p><h1>${wait ? 'در فهرست انتظار ثبت شدید' : 'ثبت‌نام شما انجام شد'}</h1>
  <p>${esc(s.name)} عزیز، ${wait ? 'اگر جایی خالی شود با شمارهٔ شما تماس می‌گیریم.' : `منتظر دیدنتان در ${esc(c.date)} هستیم.`}</p>
  <p class="code">کد پیگیری: <b dir="ltr">${esc(s.id)}</b></p><a href="./">بازگشت</a></main>`,
  }))
})

const columns = [
  { label: 'نام', value: (s) => s.name }, { label: 'موبایل', value: (s) => s.phone }, { label: 'ایمیل', value: (s) => s.email || '' }, { label: 'شهر', value: (s) => s.city || '' },
  { label: 'وضعیت', value: (s) => (s.status === 'waitlist' ? 'انتظار' : 'ثبت‌نام') }, { label: 'زمان ثبت', value: (s) => faDateTime(s.created_at) }, { label: 'کد', value: (s) => s.id },
]
app.get('/admin', requireAdmin, (req, res) => {
  const rows = store.list('signups')
  res.type('html').send(adminPage({ title: `ثبت‌نام‌ها — ${content().title}`, columns, rows, csvHref: 'admin/signups.csv', note: `${faNum(confirmed())} ثبت‌نام قطعی از ظرفیت ${faNum(content().capacity)} نفر.` }))
})
app.get('/admin/signups.csv', requireAdmin, (req, res) => res.type('text/csv; charset=utf-8').attachment('signups.csv').send(toCsv(columns, store.list('signups'))))

listen(app)
