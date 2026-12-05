// پیش‌فاکتور و فاکتورساز — Hostino template.
// Everything is calculated in the browser and saved there (nothing is sent to the server). Seller details: content.json.
// Set "require_password": true and ADMIN_PASSWORD to keep the tool private.
const path = require('node:path')
const { createApp, contentLoader, listen } = require('./lib/core')
const { esc, faNum } = require('./lib/fa')
const { page } = require('./lib/page')
const { requireAdmin } = require('./lib/guard')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const gate = (req, res, next) => (content().require_password ? requireAdmin(req, res, next) : next())

app.get('/', gate, (req, res) => {
  const c = content()
  const s = c.seller || {}
  res.type('html').send(page({
    title: `پیش‌فاکتور — ${s.name || ''}`,
    noindex: true,
    themeColor: '#22313f',
    scripts: ['invoice.js'],
    body: `<div class="toolbar no-print"><div class="tb-wrap">
  <b>فاکتورساز</b>
  <div class="tb-actions">
    <label class="kind"><span class="sr">نوع سند</span><select id="kind"><option value="پیش‌فاکتور">پیش‌فاکتور</option><option value="فاکتور فروش">فاکتور فروش</option></select></label>
    <button type="button" id="new" class="ghost">سند جدید</button>
    <button type="button" id="print">چاپ / ذخیرهٔ PDF</button>
  </div>
</div></div>
<main class="sheet" id="sheet" data-vat="${Number(c.vat_percent) || 0}" data-prefix="${esc(c.number_prefix || '')}" data-notes="${esc(c.default_notes || '')}">
  <header class="doc-head">
    <div class="seller"><h1 id="doc-title">پیش‌فاکتور</h1><p class="seller-name">${esc(s.name || '')}</p>
      <p class="muted">${[s.address, s.phone && `تلفن ${s.phone}`, s.postal_code && `کد پستی ${s.postal_code}`].filter(Boolean).map(esc).join(' · ')}</p>
      <p class="muted">${[s.economic_code && `کد اقتصادی ${s.economic_code}`, s.national_id && `شناسهٔ ملی ${s.national_id}`].filter(Boolean).map(esc).join(' · ')}</p></div>
    <dl class="meta"><div><dt>شماره</dt><dd><input id="number" class="plain" dir="ltr" aria-label="شمارهٔ سند"></dd></div><div><dt>تاریخ</dt><dd><input id="date" class="plain" aria-label="تاریخ"></dd></div></dl>
  </header>
  <section class="buyer"><h2>خریدار</h2><div class="buyer-grid">
    <label>نام / شرکت<input id="b-name" class="plain"></label><label>کد اقتصادی / کد ملی<input id="b-code" class="plain"></label>
    <label>تلفن<input id="b-phone" class="plain"></label><label class="wide">نشانی<input id="b-address" class="plain"></label>
  </div></section>
  <div class="table-scroll"><table class="items"><thead><tr><th class="n">#</th><th>شرح کالا یا خدمت</th><th class="num">تعداد</th><th class="num">مبلغ واحد (تومان)</th><th class="num">تخفیف (تومان)</th><th class="num">مبلغ کل (تومان)</th><th class="no-print"></th></tr></thead><tbody id="rows"></tbody></table></div>
  <button type="button" id="add" class="add no-print">+ افزودن ردیف</button>
  <section class="sums"><div class="words"><span class="muted">مبلغ قابل پرداخت به حروف</span><p id="words">صفر تومان</p></div>
    <dl><div><dt>جمع</dt><dd id="subtotal">۰</dd></div><div><dt>تخفیف</dt><dd id="discount">۰</dd></div><div><dt>مالیات بر ارزش افزوده (${faNum(Number(c.vat_percent) || 0)}٪)</dt><dd id="vat">۰</dd></div><div class="grand"><dt>قابل پرداخت (تومان)</dt><dd id="grand">۰</dd></div></dl></section>
  <section class="notes"><h2>توضیحات</h2><textarea id="notes" rows="2" class="plain"></textarea></section>
  <footer class="signs"><div>مهر و امضای فروشنده</div><div>مهر و امضای خریدار</div></footer>
</main>
<p class="privacy no-print">اطلاعات این فرم فقط در مرورگر خودتان ذخیره می‌شود و به سرور فرستاده نمی‌شود.</p>`,
  }))
})

listen(app)
