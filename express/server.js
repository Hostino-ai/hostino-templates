// Express app for Hostino Node.js hosting. Hostino starts the file in "main" and passes the port in PORT.
const path = require('node:path')
const express = require('express')

const app = express()
app.disable('x-powered-by')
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
