// صفحهٔ لینک‌ها (لینک بایو) — Hostino template.
// Edit content.json. Every click is counted; see the counts at /admin (needs ADMIN_PASSWORD).
const path = require('node:path')
const { BASE, createApp, contentLoader, listen } = require('./lib/core')
const { esc, faNum } = require('./lib/fa')
const { page, adminPage } = require('./lib/page')
const { createStore } = require('./lib/store')
const { requireAdmin } = require('./lib/guard')

const app = createApp(__dirname)
const content = contentLoader(path.join(__dirname, 'content.json'))
const store = createStore('link-in-bio')
const safeUrl = (u) => /^(https?:|mailto:|tel:)/i.test(String(u || '')) ? String(u) : null

const ICONS = {
  instagram: '<path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm6.5-1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4ZM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z"/>',
  telegram: '<path d="M21.9 4.6 18.6 20c-.2 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.4-.1-.6-.6-.2L6 13.6 1.1 12c-1.1-.3-1.1-1.1.2-1.6l19-7.3c.9-.3 1.7.2 1.6 1.5Z"/>',
  whatsapp: '<path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.7-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.7-.1 1.4Z"/>',
  phone: '<path d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/>',
  email: '<path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm9 7.7L3.8 7v.1L12 13l8.2-5.9V7L12 12.7Z"/>',
}
const socialHref = { instagram: (v) => `https://instagram.com/${v}`, telegram: (v) => `https://t.me/${v}`, whatsapp: (v) => `https://wa.me/${v}`, phone: (v) => `tel:${v}`, email: (v) => `mailto:${v}` }
const socialName = { instagram: 'اینستاگرام', telegram: 'تلگرام', whatsapp: 'واتس‌اپ', phone: 'تماس', email: 'ایمیل' }

app.get('/', (req, res) => {
  const c = content()
  const socials = Object.entries(c.socials || {}).filter(([k, v]) => v && ICONS[k])
  res.type('html').send(page({
    title: c.name,
    description: c.bio,
    themeColor: '#1f3fbf',
    body: `<main class="card">
  <div class="avatar">${c.avatar ? `<img src="${esc(c.avatar)}" alt="">` : `<span>${esc(c.initials || c.name.slice(0, 2))}</span>`}</div>
  <h1>${esc(c.name)}</h1>
  <p class="bio">${esc(c.bio || '')}</p>
  <ul class="links">
    ${(c.links || []).map((l, i) => safeUrl(l.url) ? `<li><a class="link${l.highlight ? ' hot' : ''}" href="go/${i}" rel="noopener"><strong>${esc(l.title)}</strong>${l.subtitle ? `<small>${esc(l.subtitle)}</small>` : ''}</a></li>` : '').join('')}
  </ul>
  ${socials.length ? `<nav class="socials" aria-label="شبکه‌های اجتماعی">${socials.map(([k, v]) => `<a href="go/s-${k}" aria-label="${socialName[k]}" title="${socialName[k]}"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">${ICONS[k]}</svg></a>`).join('')}</nav>` : ''}
</main>`,
  }))
})

// Count the click, then send the visitor on.
app.get('/go/:key', async (req, res, next) => {
  try {
    const c = content()
    const key = req.params.key
    let url = null
    let title = null
    if (/^\d+$/.test(key) && c.links?.[key]) { url = safeUrl(c.links[key].url); title = c.links[key].title }
    else if (key.startsWith('s-') && c.socials?.[key.slice(2)] && socialHref[key.slice(2)]) {
      const k = key.slice(2); url = socialHref[k](encodeURIComponent(c.socials[k])); title = socialName[k]
    }
    if (!url) return res.redirect(302, `${BASE}/`)
    if (!/bot|crawl|spider|preview/i.test(req.get('user-agent') || '')) await store.add('clicks', { link: title, day: new Date().toISOString().slice(0, 10) })
    res.redirect(302, url)
  } catch (e) { next(e) }
})

app.get('/admin', requireAdmin, (req, res) => {
  const clicks = store.list('clicks')
  const since = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)
  const by = new Map()
  for (const k of clicks) {
    const r = by.get(k.link) || { link: k.link, total: 0, week: 0 }
    r.total += 1; if (k.day >= since) r.week += 1
    by.set(k.link, r)
  }
  const rows = [...by.values()].sort((a, b) => b.total - a.total)
  res.type('html').send(adminPage({
    title: 'آمار کلیک لینک‌ها',
    note: 'کلیک ربات‌ها و پیش‌نمایش لینک‌ها شمرده نمی‌شود.',
    columns: [{ label: 'لینک', value: (r) => r.link }, { label: '۷ روز اخیر', value: (r) => faNum(r.week) }, { label: 'کل', value: (r) => faNum(r.total) }],
    rows,
  }))
})

listen(app)
