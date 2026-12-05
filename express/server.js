// Express app for Hostino Node.js hosting. Hostino starts the file in "main" and passes the port in PORT.
const path = require('node:path')
const express = require('express')

// Published on a path (e.g. https://example.com/api/)? The app still receives the full path, so set BASE_PATH=/api
// (the Hostino deploy action does this for you when you give it an app-uri) and the prefix is removed here.
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '')

const app = express()
app.disable('x-powered-by')
if (BASE) {
  app.use((req, res, next) => {
    if (req.url === BASE || req.url.startsWith(BASE + '/') || req.url.startsWith(BASE + '?')) req.url = req.url.slice(BASE.length) || '/'
    next()
  })
}
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

app.get('/health', (req, res) => {
  res.json({ ok: true, node: process.version, time: new Date().toISOString() })
})

app.get('/api/hello', (req, res) => {
  res.json({ message: `Hello, ${req.query.name || 'world'}!` })
})

app.use((req, res) => res.status(404).json({ error: 'not_found' }))

const port = process.env.PORT || 3000
app.listen(port, () => console.log(`Listening on ${port}`))
