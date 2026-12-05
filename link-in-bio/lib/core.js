// Shared server helpers for the Hostino Persian templates. This file is copied into every template by
// scripts/sync-shared.mjs: edit it in _shared/lib, not inside a template.
const path = require('node:path')
const fs = require('node:fs')
const express = require('express')

// Published on a path (e.g. https://example.com/menu/)? The app still receives the full path, so set
// BASE_PATH=/menu and the prefix is removed here. Every link in the pages is relative to <base href>.
const BASE = (process.env.BASE_PATH || '').replace(/\/+$/, '')

function createApp(root) {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', true) // behind the hosting web server: the visitor's IP is in X-Forwarded-For
  if (BASE) {
    app.use((req, res, next) => {
      if (req.url === BASE || req.url.startsWith(BASE + '/') || req.url.startsWith(BASE + '?')) req.url = req.url.slice(BASE.length) || '/'
      next()
    })
  }
  app.use((req, res, next) => {
    res.set({
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; form-action 'self'; frame-ancestors 'self'; base-uri 'self'",
    })
    next()
  })
  app.use(express.urlencoded({ extended: false, limit: '20kb' }))
  app.use(express.json({ limit: '20kb' }))
  app.use(express.static(path.join(root, 'public'), { maxAge: '1h' }))
  app.get('/health', (req, res) => res.json({ ok: true }))
  return app
}

// content.json is read again whenever it changes, so edits show up without a restart.
function contentLoader(file) {
  let cache = null
  let mtime = 0
  return () => {
    const m = fs.statSync(file).mtimeMs
    if (!cache || m !== mtime) {
      cache = JSON.parse(fs.readFileSync(file, 'utf8'))
      mtime = m
    }
    return cache
  }
}

function listen(app) {
  app.use((req, res) => res.status(404).type('html').send('<!doctype html><meta charset="utf-8"><title>یافت نشد</title><p style="font-family:sans-serif;text-align:center;margin-top:20vh" dir="rtl">این صفحه پیدا نشد. <a href="./">بازگشت</a></p>'))
  app.use((err, req, res, next) => {
    console.error(err)
    res.status(500).type('html').send('<!doctype html><meta charset="utf-8"><title>خطا</title><p style="font-family:sans-serif;text-align:center;margin-top:20vh" dir="rtl">خطایی پیش آمد. لطفاً دوباره تلاش کنید.</p>')
  })
  const port = process.env.PORT || 3000
  app.listen(port, () => console.log(`Listening on ${port}`))
}

module.exports = { BASE, createApp, contentLoader, listen }
