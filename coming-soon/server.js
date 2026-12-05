// صفحهٔ «به‌زودی» با شمارش معکوس و ثبت علاقه‌مندان — Hostino template.
// Edit content.json (launch date, text). Sign-ups and CSV: /admin (ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, normalizePhone, validEmail, faDateTime, faDateFull, field } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { isBot, honeypot, formLimit, requireAdmin, toCsv } = require('./lib/guard')
const { notifyOwner } = require('./lib/notify')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('coming-soon')

function home(c, { message = '', error = '', value = '' } = {}) {
  return page({
    title: `${c.brand} — ${c.headline}`,
    description: c.description,
    themeColor: '#0b0d12',
    scripts: ['countdown.js'],
    body: `<main class="stage">
  <p class="brand">${esc(c.brand)}</p>
  <h1>${esc(c.headline)}</h1>
  <p class="desc">${esc(c.description || '')}</p>
  ${c.launch_at ? `<div class="count" data-launch="${esc(c.launch_at)}" aria-label="زمان باقی‌مانده تا ${esc(faDateFull(c.launch_at))}">
    <div><b data-u="d">—</b><span>روز</span></div><div><b data-u="h">—</b><span>ساعت</span></div><div><b data-u="m">—</b><span>دقیقه</span></div><div><b data-u="s">—</b><span>ثانیه</span></div>
  </div>` : ''}
  ${message ? `<p class="ok" role="status">${esc(message)}</p>` : `<form method="post" action="notify" class="notify">
    <label class="sr" for="contact">شماره موبایل یا ایمیل</label>
    <input id="contact" name="contact" value="${esc(value)}" required maxlength="120" placeholder="${c.collect === 'email' ? 'ایمیل شما' : c.collect === 'phone' ? 'شمارهٔ موبایل' : 'موبایل یا ایمیل'}" dir="ltr">
    ${honeypot}<button>خبرم کن</button>
  </form>${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}`}
  ${(c.features || []).length ? `<ul class="features">${c.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
  <nav class="social">${c.socials?.instagram ? `<a href="https://instagram.com/${esc(c.socials.instagram)}" rel="noopener">اینستاگرام</a>` : ''}${c.socials?.telegram ? `<a href="https://t.me/${esc(c.socials.telegram)}" rel="noopener">تلگرام</a>` : ''}</nav>
</main>`,
  })
}

app.get('/', (req, res) => res.type('html').send(home(content(), { message: req.query.ok ? 'ثبت شد. روز افتتاح خبرتان می‌کنیم.' : '' })))

app.post('/notify', async (req, res, next) => {
  const c = content()
  const value = field(req.body, 'contact', 120)
  const fail = (error, status = 400) => res.status(status).type('html').send(home(c, { error, value }))
  if (isBot(req.body)) return res.redirect(303, `${BASE}/?ok=1`)
  if (!formLimit(req.ip)) return fail('تعداد درخواست‌ها زیاد بود. کمی بعد دوباره تلاش کنید.', 429)
  const phone = c.collect !== 'email' ? normalizePhone(value) : null
  const email = !phone && c.collect !== 'phone' && validEmail(value) ? value.toLowerCase() : null
  if (!phone && !email) return fail(c.collect === 'email' ? 'ایمیل درست نیست.' : c.collect === 'phone' ? 'شمارهٔ موبایل درست نیست.' : 'یک شمارهٔ موبایل یا ایمیل درست وارد کنید.')
  try {
    const contact = phone || email
    let fresh = true
    await store.add('subscribers', { contact, type: phone ? 'phone' : 'email' }, (rows) => { if (rows.some((r) => r.contact === contact)) { fresh = false; throw Object.assign(new Error('dup'), { dup: true }) } }).catch((e) => { if (!e.dup) throw e })
    if (fresh) notifyOwner(`علاقه‌مند جدید — ${c.brand}\n${contact}\nتعداد کل: ${store.list('subscribers').length}`)
    res.redirect(303, `${BASE}/?ok=1`)
  } catch (e) { next(e) }
})

const columns = [{ label: 'تماس', value: (s) => s.contact }, { label: 'نوع', value: (s) => (s.type === 'phone' ? 'موبایل' : 'ایمیل') }, { label: 'زمان ثبت', value: (s) => faDateTime(s.created_at) }]
app.get('/admin', requireAdmin, (req, res) => res.type('html').send(adminPage({ title: 'علاقه‌مندان', columns, rows: store.list('subscribers').slice().reverse(), csvHref: 'admin/subscribers.csv' })))
app.get('/admin/subscribers.csv', requireAdmin, (req, res) => res.type('text/csv; charset=utf-8').attachment('subscribers.csv').send(toCsv(columns, store.list('subscribers'))))

listen(app)
