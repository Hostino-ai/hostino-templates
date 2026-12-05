// رزومه و نمونه‌کار شخصی با فرم تماس — Hostino template.
// Edit content.json. Messages from the contact form: /admin (ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, normalizePhone, validEmail, faDateTime, field } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { isBot, honeypot, formLimit, requireAdmin, toCsv } = require('./lib/guard')
const { notifyOwner } = require('./lib/notify')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('portfolio')
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || '')) ? String(u) : '')
const initials = (n) => n.split(/\s+/).map((w) => w[0]).slice(0, 2).join('‌')

function home(c, { sent = false, error = '', values = {} } = {}) {
  const v = (k) => esc(values[k] || '')
  const L = c.links || {}
  return page({
    title: `${c.name} — ${c.role}`,
    description: c.intro,
    themeColor: '#fbfaf7',
    body: `<div class="wrap">
<header class="intro">
  <div class="mono" aria-hidden="true">${esc(initials(c.name))}</div>
  <div>
    <h1>${esc(c.name)}</h1>
    <p class="role">${esc(c.role)}</p>
    <p class="lead">${esc(c.intro || '')}</p>
    <div class="chips">${c.available ? '<span class="avail">پذیرش پروژهٔ جدید</span>' : ''}${c.location ? `<span>${esc(c.location)}</span>` : ''}</div>
    <nav class="links">${safeUrl(L.linkedin) ? `<a href="${esc(L.linkedin)}" rel="noopener">لینکدین</a>` : ''}${safeUrl(L.dribbble) ? `<a href="${esc(L.dribbble)}" rel="noopener">دریبل</a>` : ''}${safeUrl(L.github) ? `<a href="${esc(L.github)}" rel="noopener">گیت‌هاب</a>` : ''}${safeUrl(L.resume_pdf) ? `<a href="${esc(L.resume_pdf)}">دانلود رزومه</a>` : ''}<a href="#contact">تماس</a></nav>
  </div>
</header>
<section><h2>نمونه‌کارها</h2><div class="projects">${(c.projects || []).map((p) => {
  const inner = `<div class="cover" style="--c:${/^#[0-9a-f]{3,8}$/i.test(p.color || '') ? p.color : '#444'}">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span>${esc(p.title)}</span>`}</div><div class="p-body"><h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p><div class="tags">${(p.tags || []).map((t) => `<span>${esc(t)}</span>`).join('')}</div></div>`
  return safeUrl(p.url) ? `<a class="project" href="${esc(p.url)}" rel="noopener">${inner}</a>` : `<article class="project">${inner}</article>`
}).join('')}</div></section>
<div class="cols">
  <section><h2>سابقهٔ کار</h2><ol class="xp">${(c.experience || []).map((x) => `<li><span class="period">${esc(x.period)}</span><h3>${esc(x.title)} <small>· ${esc(x.org)}</small></h3><p>${esc(x.summary || '')}</p></li>`).join('')}</ol></section>
  <section><h2>مهارت‌ها</h2><ul class="skills">${(c.skills || []).map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>
</div>
<section id="contact" class="contact"><h2>همکاری کنیم؟</h2>
  ${sent ? '<p class="ok" role="status">پیامتان رسید. به زودی پاسخ می‌دهم.</p>' : `${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}<form method="post" action="contact">
    <div class="row"><label>نام<input name="name" value="${v('name')}" required maxlength="80" autocomplete="name"></label><label>ایمیل یا موبایل<input name="reply" value="${v('reply')}" required maxlength="120" dir="ltr"></label></div>
    <label>پیام<textarea name="message" rows="4" required maxlength="2000">${v('message')}</textarea></label>${honeypot}<button>ارسال پیام</button>
  </form>`}
  ${c.email ? `<p class="mail">یا مستقیم: <a href="mailto:${esc(c.email)}" dir="ltr">${esc(c.email)}</a></p>` : ''}
</section>
<footer class="foot">© ${esc(c.name)}</footer>
</div>`,
  })
}

app.get('/', (req, res) => res.type('html').send(home(content(), { sent: Boolean(req.query.sent) })))

app.post('/contact', async (req, res, next) => {
  const c = content()
  const values = { name: field(req.body, 'name', 80), reply: field(req.body, 'reply', 120), message: field(req.body, 'message', 2000) }
  const fail = (error, status = 400) => res.status(status).type('html').send(home(c, { error, values }))
  if (isBot(req.body)) return res.redirect(303, `${BASE}/?sent=1#contact`)
  if (!formLimit(req.ip)) return fail('تعداد پیام‌ها زیاد بود. کمی بعد دوباره تلاش کنید.', 429)
  const reply = normalizePhone(values.reply) || (validEmail(values.reply) ? values.reply : null)
  if (values.name.length < 2) return fail('نام را وارد کنید.')
  if (!reply) return fail('یک ایمیل یا شمارهٔ موبایل درست وارد کنید تا بتوانم پاسخ بدهم.')
  if (values.message.length < 5) return fail('پیام را بنویسید.')
  try {
    await store.add('messages', { name: values.name, reply, message: values.message })
    notifyOwner(`پیام جدید از سایت\n${values.name} · ${reply}\n${values.message.slice(0, 500)}`)
    res.redirect(303, `${BASE}/?sent=1#contact`)
  } catch (e) { next(e) }
})

const columns = [{ label: 'زمان', value: (m) => faDateTime(m.created_at) }, { label: 'نام', value: (m) => m.name }, { label: 'پاسخ به', value: (m) => m.reply }, { label: 'پیام', value: (m) => m.message }]
app.get('/admin', requireAdmin, (req, res) => res.type('html').send(adminPage({ title: 'پیام‌های فرم تماس', columns, rows: store.list('messages').slice().reverse(), csvHref: 'admin/messages.csv' })))
app.get('/admin/messages.csv', requireAdmin, (req, res) => res.type('text/csv; charset=utf-8').attachment('messages.csv').send(toCsv(columns, store.list('messages'))))

listen(app)
