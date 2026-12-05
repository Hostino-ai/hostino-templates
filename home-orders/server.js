// سفارش هفتگی محصولات خانگی (غذا، شیرینی، صنایع دستی) — Hostino template.
// Customers pick items and a delivery slot before the weekly cut-off; payment is card-to-card (see content.json).
// Orders and their status: /admin (ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, toman, faNum, faDigits, normalizePhone, faDateTime, faDate, zonedParts, zonedToUtc, field } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { isBot, honeypot, formLimit, requireAdmin, sameOrigin, toCsv } = require('./lib/guard')
const { notifyOwner } = require('./lib/notify')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('home-orders')
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
const STATUS = { new: 'جدید', paid: 'پرداخت شد', ready: 'آماده', delivered: 'تحویل شد', cancelled: 'لغو شد' }

// The next weekly cut-off and the one before it; orders between them belong to this week's batch.
function cutoffs(c) {
  const { ymd } = zonedParts()
  const target = DAYS.indexOf(c.order_cutoff?.day || 'wednesday')
  const time = c.order_cutoff?.time || '20:00'
  const base = new Date(`${ymd}T12:00:00Z`)
  for (let i = 0; i < 8; i++) {
    const d = new Date(base); d.setUTCDate(base.getUTCDate() + i)
    if (d.getUTCDay() !== target) continue
    const next = zonedToUtc(d.toISOString().slice(0, 10), time)
    if (next > new Date()) return { next, prev: new Date(next - 7 * 864e5) }
  }
}
const batch = (c) => { const { prev } = cutoffs(c); return store.list('orders').filter((o) => o.status !== 'cancelled' && new Date(o.created_at) > prev) }
const left = (c, opt) => Math.max(0, Number(opt.capacity || Infinity) - batch(c).filter((o) => o.delivery_id === opt.id).length)

function shopPage(c, { error = '', values = {} } = {}) {
  const { next } = cutoffs(c)
  const v = (k) => esc(values[k] || '')
  const qty = values.qty || {}
  return page({
    title: `${c.name} — سفارش این هفته`,
    description: c.tagline,
    themeColor: '#3b2a1a',
    scripts: ['shop.js'],
    body: `<header class="top"><div class="wrap top-grid">
  <div><h1>${esc(c.name)}</h1><p class="tagline">${esc(c.tagline || '')}</p></div>
  <div class="timer" data-deadline="${next.toISOString()}"><span class="timer-label">مهلت سفارش این هفته</span><b id="countdown">—</b><small>تا ${esc(faDate(next))} ساعت ${faDigits(c.order_cutoff?.time || '20:00')}</small></div>
</div></header>
<main class="wrap">
  ${c.about ? `<p class="about">${esc(c.about)}</p>` : ''}
  ${error ? `<p class="alert" role="alert">${esc(error)}</p>` : ''}
  <form method="post" action="order" id="order" class="shop">
    <section class="products">
      ${(c.products || []).map((p) => {
        const off = p.available === false
        return `<article class="product${off ? ' off' : ''}">
        <div class="p-text"><h2>${esc(p.name)}</h2><p>${esc(p.description || '')}</p><b class="p-price" data-price="${Number(p.price)}">${esc(toman(p.price))}<small> / ${esc(p.unit || 'عدد')}</small></b></div>
        ${off ? '<span class="soldout">این هفته نداریم</span>' : `<div class="qty"><button type="button" class="q-btn" data-step="1" aria-label="یکی بیشتر">+</button><input type="number" name="qty_${esc(p.id)}" value="${Number(qty[p.id]) || 0}" min="0" max="${Number(c.max_per_item) || 10}" inputmode="numeric" aria-label="تعداد ${esc(p.name)}"><button type="button" class="q-btn" data-step="-1" aria-label="یکی کمتر">−</button></div>`}
      </article>`
      }).join('')}
    </section>
    <aside class="checkout">
      <h2>تحویل</h2>
      <div class="slots">${(c.delivery_options || []).map((o, i) => {
        const n = left(c, o)
        return `<label class="slot${n ? '' : ' full'}"><input type="radio" name="delivery" value="${esc(o.id)}" data-fee="${Number(o.fee) || 0}" data-address="${o.needs_address ? 1 : 0}" ${n ? '' : 'disabled'} ${values.delivery ? (values.delivery === o.id ? 'checked' : '') : (i === 0 && n ? 'checked' : '')} required><span><b>${esc(o.label)}</b><small>${n ? `${o.fee ? `هزینهٔ ارسال ${esc(toman(o.fee))} · ` : ''}${Number.isFinite(n) ? `${faNum(n)} جای خالی` : ''}` : 'ظرفیت این هفته پر شد'}</small></span></label>`
      }).join('')}</div>
      <label>نام<input name="name" value="${v('name')}" required maxlength="80" autocomplete="name"></label>
      <label>شمارهٔ موبایل<input name="phone" value="${v('phone')}" required inputmode="tel" dir="ltr" placeholder="۰۹۱۲۱۲۳۴۵۶۷" autocomplete="tel"></label>
      <label class="address">آدرس<textarea name="address" rows="2" maxlength="300" autocomplete="street-address">${v('address')}</textarea></label>
      <label>توضیحات (اختیاری)<input name="note" value="${v('note')}" maxlength="200"></label>
      ${honeypot}
      <div class="total"><span>جمع کل</span><b id="total">۰ تومان</b></div>
      <button class="submit">ثبت سفارش</button>
    </aside>
  </form>
</main>`,
  })
}

app.get('/', (req, res) => res.type('html').send(shopPage(content())))

app.post('/order', async (req, res, next) => {
  const c = content()
  const max = Number(c.max_per_item) || 10
  const qty = {}
  const items = []
  for (const p of c.products || []) {
    const n = Math.floor(Number(String(req.body[`qty_${p.id}`] || '0').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    if (n > 0 && p.available !== false) { qty[p.id] = Math.min(n, max); items.push({ name: p.name, unit: p.unit, price: p.price, qty: qty[p.id] }) }
  }
  const values = { qty, delivery: field(req.body, 'delivery', 40), name: field(req.body, 'name', 80), phone: field(req.body, 'phone', 20), address: field(req.body, 'address', 300), note: field(req.body, 'note', 200) }
  const fail = (error, status = 400) => res.status(status).type('html').send(shopPage(c, { error, values }))
  if (isBot(req.body)) return res.redirect(303, `${BASE}/`)
  if (!formLimit(req.ip)) return fail('تعداد درخواست‌ها زیاد بود. چند دقیقهٔ دیگر دوباره تلاش کنید.', 429)
  const opt = (c.delivery_options || []).find((o) => o.id === values.delivery)
  const phone = normalizePhone(values.phone)
  if (!items.length) return fail('دست‌کم یک محصول انتخاب کنید.')
  if (!opt) return fail('روش تحویل را انتخاب کنید.')
  if (values.name.length < 2) return fail('نام را وارد کنید.')
  if (!phone) return fail('شمارهٔ موبایل درست نیست. نمونه: ۰۹۱۲۱۲۳۴۵۶۷')
  if (opt.needs_address && values.address.length < 10) return fail('برای ارسال با پیک، آدرس کامل را بنویسید.')
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const total = subtotal + (Number(opt.fee) || 0)
  try {
    const { prev } = cutoffs(c)
    const o = await store.add('orders', { items, subtotal, fee: Number(opt.fee) || 0, total, delivery_id: opt.id, delivery: opt.label, name: values.name, phone, address: opt.needs_address ? values.address : '', note: values.note, status: 'new' }, (rows) => {
      const used = rows.filter((r) => r.status !== 'cancelled' && r.delivery_id === opt.id && new Date(r.created_at) > prev).length
      if (opt.capacity && used >= opt.capacity) throw Object.assign(new Error('full'), { full: true })
    })
    notifyOwner(`سفارش جدید — ${c.name}\n${items.map((i) => `${i.name} × ${i.qty}`).join('\n')}\nجمع: ${toman(total)}\n${opt.label}\n${o.name} · ${o.phone}${o.address ? `\n${o.address}` : ''}`)
    res.redirect(303, `${BASE}/done/${o.id}`)
  } catch (e) {
    if (e.full) return fail('ظرفیت این روش تحویل همین الان پر شد. روش دیگری انتخاب کنید.', 409)
    next(e)
  }
})

app.get('/done/:id', (req, res) => {
  const c = content()
  const o = store.list('orders').find((x) => x.id === req.params.id)
  if (!o) return res.redirect(302, `${BASE}/`)
  res.type('html').send(page({
    title: `سفارش شما ثبت شد — ${c.name}`,
    noindex: true,
    body: `<main class="receipt"><h1>سفارش شما ثبت شد</h1><p class="code">کد سفارش: <b dir="ltr">${esc(o.id)}</b></p>
  <table><tbody>${o.items.map((i) => `<tr><td>${esc(i.name)} × ${faNum(i.qty)}</td><td>${esc(toman(i.price * i.qty))}</td></tr>`).join('')}
  ${o.fee ? `<tr><td>هزینهٔ ارسال</td><td>${esc(toman(o.fee))}</td></tr>` : ''}<tr class="sum"><td>جمع کل</td><td>${esc(toman(o.total))}</td></tr></tbody></table>
  <p class="slot-done">${esc(o.delivery)}</p>
  ${c.payment_note ? `<p class="pay">${esc(c.payment_note)}</p>` : ''}<a href="./">بازگشت</a></main>`,
  }))
})

const columns = [
  { label: 'زمان', value: (o) => faDateTime(o.created_at) }, { label: 'نام', value: (o) => o.name }, { label: 'موبایل', value: (o) => o.phone },
  { label: 'اقلام', value: (o) => o.items.map((i) => `${i.name}×${i.qty}`).join('، ') }, { label: 'جمع (تومان)', value: (o) => faNum(o.total), csv: (o) => o.total },
  { label: 'تحویل', value: (o) => o.delivery }, { label: 'آدرس', value: (o) => o.address || '' }, { label: 'توضیح', value: (o) => o.note || '' },
  { label: 'وضعیت', value: (o) => STATUS[o.status] || o.status }, { label: 'کد', value: (o) => o.id },
]
app.get('/admin', requireAdmin, (req, res) => {
  const c = content()
  const all = req.query.all === '1'
  const rows = (all ? store.list('orders') : batch(c)).slice().reverse()
  const sum = rows.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)
  res.type('html').send(adminPage({
    title: all ? 'همهٔ سفارش‌ها' : 'سفارش‌های این هفته',
    note: `جمع سفارش‌های فعال: <b>${esc(toman(sum))}</b> · ${all ? '<a href="admin">فقط این هفته</a>' : '<a href="admin?all=1">همهٔ هفته‌ها</a>'}`,
    columns, rows, csvHref: `admin/orders.csv${all ? '?all=1' : ''}`,
    actions: (o) => `<form method="post" action="admin/status/${esc(o.id)}" class="inline"><select name="status" aria-label="وضعیت">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${l}</option>`).join('')}</select> <button class="btn-sm ghost">ذخیره</button></form>`,
  }))
})
app.get('/admin/orders.csv', requireAdmin, (req, res) => res.type('text/csv; charset=utf-8').attachment('orders.csv').send(toCsv(columns, req.query.all === '1' ? store.list('orders') : batch(content()))))
app.post('/admin/status/:id', requireAdmin, sameOrigin, async (req, res) => {
  if (STATUS[req.body.status]) await store.update('orders', req.params.id, { status: req.body.status })
  res.redirect(303, `${BASE}/admin`)
})

listen(app)
