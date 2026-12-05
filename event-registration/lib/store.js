// A small JSON file store for form submissions (orders, bookings, sign-ups).
// Files live OUTSIDE the app folder (default ~/.hostino-data/<app>), so a new deploy never erases them.
// Set DATA_DIR to keep them somewhere else.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const crypto = require('node:crypto')

function createStore(appId) {
  const dir = process.env.DATA_DIR || path.join(os.homedir(), '.hostino-data', appId)
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
  let queue = Promise.resolve()
  const file = (name) => path.join(dir, `${name}.json`)

  const read = (name) => {
    try { return JSON.parse(fs.readFileSync(file(name), 'utf8')) } catch (e) { if (e.code === 'ENOENT') return []; throw e }
  }
  const write = (name, rows) => {
    const tmp = `${file(name)}.${process.pid}.tmp`
    fs.writeFileSync(tmp, JSON.stringify(rows, null, 1), { mode: 0o600 })
    fs.renameSync(tmp, file(name)) // atomic: a crash never leaves half a file
  }
  // Writes run one after another, so two visitors submitting at once never overwrite each other.
  const locked = (fn) => (queue = queue.then(fn, fn))

  return {
    dir,
    list: (name) => read(name),
    add: (name, record, check) => locked(() => {
      const rows = read(name)
      if (check) check(rows) // may throw to reject (e.g. the slot was just taken)
      const row = { id: crypto.randomBytes(5).toString('hex'), created_at: new Date().toISOString(), ...record }
      rows.push(row)
      write(name, rows)
      return row
    }),
    update: (name, id, patch) => locked(() => {
      const rows = read(name)
      const row = rows.find((r) => r.id === id)
      if (row) { Object.assign(row, patch); write(name, rows) }
      return row || null
    }),
  }
}

module.exports = { createStore }
