// The HTML shell every page uses. Links are relative to <base href>, so the app works on a domain or a path.
const { BASE } = require('./core')
const { esc } = require('./fa')

function page({ title, description = '', body, bodyClass = '', scripts = [], noindex = false, themeColor = '#ffffff' }) {
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<base href="${esc(BASE)}/">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">` : ''}
${noindex ? '<meta name="robots" content="noindex">' : ''}
<meta name="theme-color" content="${esc(themeColor)}">
<link rel="preload" href="assets/fonts/Vazirmatn-FD-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="style.css">
</head>
<body class="${esc(bodyClass)}">
${body}
${scripts.map((s) => `<script src="${esc(s)}" defer></script>`).join('\n')}
</body>
</html>`
}

// Simple admin table page (orders, bookings, sign-ups) with CSV download.
function adminPage({ title, columns, rows, csvHref, note = '', actions }) {
  const head = columns.map((c) => `<th>${esc(c.label)}</th>`).join('') + (actions ? '<th></th>' : '')
  const body = rows.length
    ? rows.map((r) => `<tr>${columns.map((c) => `<td>${esc(c.value(r))}</td>`).join('')}${actions ? `<td>${actions(r)}</td>` : ''}</tr>`).join('')
    : `<tr><td colspan="${columns.length + (actions ? 1 : 0)}" class="empty">هنوز موردی ثبت نشده است.</td></tr>`
  return page({
    title: `مدیریت — ${title}`,
    noindex: true,
    bodyClass: 'admin',
    body: `<main class="admin-wrap">
  <header class="admin-head"><h1>${esc(title)}</h1><div class="admin-tools"><span>${rows.length.toLocaleString('fa-IR')} مورد</span>${csvHref ? `<a class="btn-sm" href="${esc(csvHref)}">دانلود CSV</a>` : ''}<a class="btn-sm ghost" href="./">دیدن سایت</a></div></header>
  ${note ? `<p class="admin-note">${note}</p>` : ''}
  <div class="table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
</main>`,
  })
}

module.exports = { page, adminPage }
