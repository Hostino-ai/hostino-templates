// Search box and print button (no framework).
const q = document.getElementById('q')
if (q) {
  const items = [...document.querySelectorAll('.item')]
  const cats = [...document.querySelectorAll('.cat')]
  const none = document.getElementById('none')
  const norm = (s) => s.toLowerCase().replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
  q.addEventListener('input', () => {
    const v = norm(q.value.trim())
    items.forEach((li) => { li.hidden = v && !norm(li.dataset.search).includes(v) })
    cats.forEach((c) => { c.hidden = ![...c.querySelectorAll('.item')].some((li) => !li.hidden) })
    none.hidden = cats.some((c) => !c.hidden)
  })
}
const p = document.getElementById('print')
if (p) p.addEventListener('click', () => window.print())
// Category chips scroll within the page (also when the app is published on a path).
document.querySelectorAll('.cats-row a').forEach((a) => a.addEventListener('click', (e) => {
  const el = document.getElementById(a.getAttribute('href').slice(1))
  if (el) { e.preventDefault(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
}))
