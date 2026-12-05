// Quantity buttons, live total, address field and the cut-off countdown.
const form = document.getElementById('order')
const fa = (n) => new Intl.NumberFormat('fa-IR').format(n)
function update() {
  let sum = 0
  form.querySelectorAll('.product').forEach((p) => {
    const input = p.querySelector('input[type=number]')
    if (!input) return
    const n = Math.max(0, Number(input.value) || 0)
    p.classList.toggle('picked', n > 0)
    sum += n * Number(p.querySelector('.p-price').dataset.price)
  })
  const d = form.querySelector('input[name=delivery]:checked')
  if (sum && d) sum += Number(d.dataset.fee)
  document.getElementById('total').textContent = `${fa(sum)} تومان`
  const needs = d && d.dataset.address === '1'
  const addr = form.querySelector('.address')
  addr.hidden = !needs
  addr.querySelector('textarea').required = needs
}
form.addEventListener('click', (e) => {
  const b = e.target.closest('.q-btn')
  if (!b) return
  const input = b.parentElement.querySelector('input')
  input.value = Math.min(Number(input.max), Math.max(0, (Number(input.value) || 0) + Number(b.dataset.step)))
  update()
})
form.addEventListener('input', update)
form.addEventListener('change', update)
update()

const box = document.querySelector('.timer')
const out = document.getElementById('countdown')
function tick() {
  const ms = new Date(box.dataset.deadline) - Date.now()
  if (ms <= 0) { out.textContent = 'تمام شد'; return }
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60
  out.textContent = d ? `${fa(d)} روز و ${fa(h)} ساعت` : `${fa(h)} ساعت و ${fa(m)} دقیقه`
}
tick(); setInterval(tick, 30000)
