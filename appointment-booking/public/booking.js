// Show the free times of the chosen day.
const groups = [...document.querySelectorAll('.time-group')]
document.querySelectorAll('input[name="date"]').forEach((r) => r.addEventListener('change', () => {
  groups.forEach((g) => {
    const on = g.dataset.date === r.value
    g.hidden = !on
    if (!on) g.querySelectorAll('input').forEach((i) => { i.checked = false })
  })
}))
