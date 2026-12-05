// Invoice maker: rows, totals, VAT, amount in Persian words, saved in this browser (localStorage).
const $ = (id) => document.getElementById(id)
const sheet = $('sheet')
const VAT = Number(sheet.dataset.vat) || 0
const fa = (n) => new Intl.NumberFormat('fa-IR').format(Math.round(n))
const num = (s) => Number(String(s || '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')) || 0
const KEY = 'hostino-invoice-draft'
const store = { get: (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} } }

// Number to Persian words (up to trillions).
const ONES = ['', 'یک', 'دو', 'سه', 'چهار', 'پنج', 'شش', 'هفت', 'هشت', 'نه', 'ده', 'یازده', 'دوازده', 'سیزده', 'چهارده', 'پانزده', 'شانزده', 'هفده', 'هجده', 'نوزده']
const TENS = ['', '', 'بیست', 'سی', 'چهل', 'پنجاه', 'شصت', 'هفتاد', 'هشتاد', 'نود']
const HUNDREDS = ['', 'صد', 'دویست', 'سیصد', 'چهارصد', 'پانصد', 'ششصد', 'هفتصد', 'هشتصد', 'نهصد']
const SCALES = ['', 'هزار', 'میلیون', 'میلیارد', 'هزار میلیارد']
function three(n) {
  const out = []
  if (n >= 100) { out.push(HUNDREDS[Math.floor(n / 100)]); n %= 100 }
  if (n >= 20) { out.push(TENS[Math.floor(n / 10)]); n %= 10 }
  if (n > 0) out.push(ONES[n])
  return out.join(' و ')
}
function words(n) {
  n = Math.round(n)
  if (!n) return 'صفر'
  const parts = []
  for (let i = 0; n > 0; i++, n = Math.floor(n / 1000)) {
    const chunk = n % 1000
    if (chunk) parts.unshift(`${three(chunk)}${SCALES[i] ? ' ' + SCALES[i] : ''}`)
  }
  return parts.join(' و ')
}

function rowHtml(r = {}) {
  const tr = document.createElement('tr')
  tr.innerHTML = `<td class="n"></td><td><input class="plain desc" aria-label="شرح"></td><td><input class="plain num qty" inputmode="numeric" aria-label="تعداد"></td><td><input class="plain num price" inputmode="numeric" aria-label="مبلغ واحد"></td><td><input class="plain num off" inputmode="numeric" aria-label="تخفیف"></td><td class="num line">۰</td><td class="no-print"><button type="button" class="del" aria-label="حذف ردیف">×</button></td>`
  tr.querySelector('.desc').value = r.desc || ''
  tr.querySelector('.qty').value = r.qty ?? 1
  tr.querySelector('.price').value = r.price ? fa(r.price) : ''
  tr.querySelector('.off').value = r.off ? fa(r.off) : ''
  return tr
}

function collect() {
  return {
    kind: $('kind').value, number: $('number').value, date: $('date').value, notes: $('notes').value,
    buyer: { name: $('b-name').value, code: $('b-code').value, phone: $('b-phone').value, address: $('b-address').value },
    rows: [...$('rows').children].map((tr) => ({ desc: tr.querySelector('.desc').value, qty: num(tr.querySelector('.qty').value), price: num(tr.querySelector('.price').value), off: num(tr.querySelector('.off').value) })),
  }
}

function recalc() {
  let sub = 0, off = 0
  ;[...$('rows').children].forEach((tr, i) => {
    tr.querySelector('.n').textContent = fa(i + 1)
    const q = num(tr.querySelector('.qty').value), p = num(tr.querySelector('.price').value), d = num(tr.querySelector('.off').value)
    const line = Math.max(0, q * p - d)
    sub += q * p; off += Math.min(d, q * p)
    tr.querySelector('.line').textContent = fa(line)
  })
  const vat = Math.round(((sub - off) * VAT) / 100)
  const grand = sub - off + vat
  $('subtotal').textContent = fa(sub); $('discount').textContent = fa(off); $('vat').textContent = fa(vat); $('grand').textContent = fa(grand)
  $('words').textContent = `${words(grand)} تومان`
  $('doc-title').textContent = $('kind').value
  document.title = `${$('kind').value} ${$('number').value}`
  store.set(KEY, collect())
}

function load(d) {
  $('kind').value = d.kind || 'پیش‌فاکتور'
  $('number').value = d.number; $('date').value = d.date; $('notes').value = d.notes ?? sheet.dataset.notes
  for (const k of ['name', 'code', 'phone', 'address']) $(`b-${k}`).value = d.buyer?.[k] || ''
  $('rows').replaceChildren(...(d.rows?.length ? d.rows : [{}]).map(rowHtml))
  recalc()
}

function fresh() {
  const seq = (store.get('hostino-invoice-seq') || 1000) + 1
  store.set('hostino-invoice-seq', seq)
  const today = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
  return { number: `${sheet.dataset.prefix}${seq}`, date: today, rows: [{ desc: 'طراحی لوگو و هویت بصری', qty: 1, price: 18000000 }, { desc: 'طراحی ۱۰ قالب پست اینستاگرام', qty: 10, price: 650000, off: 500000 }] }
}

$('rows').addEventListener('input', (e) => {
  if (e.target.matches('.price, .off')) { const v = num(e.target.value); e.target.value = v ? fa(v) : '' }
  recalc()
})
$('rows').addEventListener('click', (e) => { if (e.target.closest('.del')) { e.target.closest('tr').remove(); if (!$('rows').children.length) $('rows').append(rowHtml()); recalc() } })
sheet.addEventListener('input', (e) => { if (!e.target.closest('#rows')) recalc() })
$('kind').addEventListener('change', recalc)
$('add').addEventListener('click', () => { $('rows').append(rowHtml()); recalc(); $('rows').lastElementChild.querySelector('.desc').focus() })
$('new').addEventListener('click', () => { if (confirm('سند فعلی پاک شود و سند جدید ساخته شود؟')) load(fresh()) })
$('print').addEventListener('click', () => window.print())
load(store.get(KEY) || fresh())
