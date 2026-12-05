// Express + MySQL for Hostino Node.js hosting.
// Ask your AI tool to "create a database for this app": Hostino's create_app_database sets DATABASE_URL on the app.
const express = require('express')
const mysql = require('mysql2/promise')

// Published on a path (e.g. https://example.com/api/)? The app still receives the full path, so set BASE_PATH=/api
// (the Hostino deploy action does this for you when you give it an app-uri) and the prefix is removed here.
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '')

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Ask your AI tool to create a database for this app (create_app_database).')
}
const pool = process.env.DATABASE_URL ? mysql.createPool({ uri: process.env.DATABASE_URL, connectionLimit: 5 }) : null

async function migrate() {
  if (!pool) return
  await pool.query(`CREATE TABLE IF NOT EXISTS notes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    body VARCHAR(500) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  ) CHARACTER SET utf8mb4`)
}

const app = express()
app.disable('x-powered-by')
if (BASE) {
  app.use((req, res, next) => {
    if (req.url === BASE || req.url.startsWith(BASE + '/') || req.url.startsWith(BASE + '?')) req.url = req.url.slice(BASE.length) || '/'
    next()
  })
}
app.use(express.json())

app.get('/health', async (req, res) => {
  if (!pool) return res.status(503).json({ ok: false, database: 'not_configured' })
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, database: 'up' })
  } catch (e) {
    res.status(503).json({ ok: false, database: 'down', error: e.code })
  }
})

app.get('/notes', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'database_not_configured' })
  const [rows] = await pool.query('SELECT id, body, created_at FROM notes ORDER BY id DESC LIMIT 50')
  res.json({ notes: rows })
})

app.post('/notes', async (req, res) => {
  if (!pool) return res.status(503).json({ error: 'database_not_configured' })
  const body = String(req.body?.body || '').trim().slice(0, 500)
  if (!body) return res.status(400).json({ error: 'body_required' })
  const [r] = await pool.query('INSERT INTO notes (body) VALUES (?)', [body])
  res.status(201).json({ id: r.insertId, body })
})

app.use((req, res) => res.status(404).json({ error: 'not_found' }))

const port = process.env.PORT || 3000
migrate()
  .catch((e) => console.error('Migration failed:', e.message))
  .finally(() => app.listen(port, () => console.log(`Listening on ${port}`)))
