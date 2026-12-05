const box = document.querySelector('.count')
if (box) {
  const at = new Date(box.dataset.launch)
  const fa = (n) => new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2 }).format(n)
  const set = (u, v) => { box.querySelector(`[data-u="${u}"]`).textContent = fa(v) }
  const tick = () => {
    const ms = Math.max(0, at - Date.now())
    set('d', Math.floor(ms / 864e5)); set('h', Math.floor(ms / 36e5) % 24); set('m', Math.floor(ms / 6e4) % 60); set('s', Math.floor(ms / 1e3) % 60)
  }
  tick(); setInterval(tick, 1000)
}
