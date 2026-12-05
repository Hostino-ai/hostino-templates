// منوی دیجیتال کافه و رستوران — Hostino template.
// Edit content.json (name, categories, items, prices); changes show up without a restart.
const path = require('node:path')
const QRCode = require('qrcode')
const { createApp, contentLoader, listen } = require('./lib/core')
const { esc, toman, faNum } = require('./lib/fa')
const { page } = require('./lib/page')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))

const item = (it) => {
  const off = it.available === false
  const tags = (it.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')
  return `<li class="item${off ? ' off' : ''}" data-search="${esc(`${it.name} ${it.description || ''}`)}">
  <div class="item-main"><h3>${esc(it.name)}${tags}</h3>${it.description ? `<p>${esc(it.description)}</p>` : ''}</div>
  <div class="price">${off ? 'تمام شد' : esc(toman(it.price))}</div>
</li>`
}

app.get('/', (req, res) => {
  const c = content()
  const cats = c.categories || []
  const count = cats.reduce((n, k) => n + (k.items || []).length, 0)
  res.type('html').send(page({
    title: `منوی ${c.name}`,
    description: c.tagline,
    themeColor: '#10302a',
    scripts: ['menu.js'],
    body: `<header class="hero">
  <div class="wrap">
    <p class="eyebrow">منوی دیجیتال</p>
    <h1>${esc(c.name)}</h1>
    <p class="tagline">${esc(c.tagline || '')}</p>
    <div class="facts">${c.hours ? `<span>${esc(c.hours)}</span>` : ''}${c.phone ? `<a href="tel:${esc(c.phone.replace(/[^\d+]/g, ''))}">${esc(c.phone)}</a>` : ''}</div>
  </div>
</header>
<nav class="cats" aria-label="دسته‌ها"><div class="wrap cats-row">
  ${cats.map((k) => `<a href="#${esc(k.id)}">${esc(k.title)}</a>`).join('')}
</div></nav>
<main class="wrap">
  <label class="search"><span class="sr">جستجو در منو</span><input type="search" id="q" placeholder="جستجو بین ${faNum(count)} آیتم…" autocomplete="off"></label>
  <p class="no-result" id="none" hidden>چیزی پیدا نشد.</p>
  ${cats.map((k) => `<section class="cat" id="${esc(k.id)}"><h2>${esc(k.title)}</h2><ul>${(k.items || []).map(item).join('')}</ul></section>`).join('')}
  ${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
</main>
<footer class="foot"><div class="wrap">
  ${c.address ? `<p>${esc(c.address)}</p>` : ''}
  ${c.instagram ? `<p><a href="https://instagram.com/${esc(c.instagram)}" rel="noopener">اینستاگرام @${esc(c.instagram)}</a></p>` : ''}
</div></footer>`,
  }))
})

// Printable page with the menu's QR code: put it on the tables.
app.get('/qr', async (req, res, next) => {
  try {
    const c = content()
    const url = process.env.PUBLIC_URL || `${req.protocol}://${req.get('host')}${req.originalUrl.replace(/qr\/?(\?.*)?$/, '')}`
    const svg = await QRCode.toString(url, { type: 'svg', margin: 1, color: { dark: '#10302a', light: '#ffffff' } })
    res.type('html').send(page({
      title: `کد QR منوی ${c.name}`,
      noindex: true,
      bodyClass: 'qr-page',
      body: `<main class="qr-card"><p class="eyebrow">منو را اسکن کنید</p><h1>${esc(c.name)}</h1><div class="qr">${svg}</div><p class="qr-url" dir="ltr">${esc(url)}</p><button class="print" id="print">چاپ</button></main>`,
      scripts: ['menu.js'],
    }))
  } catch (e) { next(e) }
})

listen(app)
