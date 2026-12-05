// Abuse protection for public forms and the admin page: per-IP rate limits, a hidden honeypot field,
// and password protection for /admin (ADMIN_PASSWORD).
const crypto = require('node:crypto')

function rateLimit({ windowMs, max }) {
  const hits = new Map()
  setInterval(() => { const now = Date.now(); for (const [k, v] of hits) if (v.reset < now) hits.delete(k) }, windowMs).unref()
  return (key) => {
    const now = Date.now()
    let h = hits.get(key)
    if (!h || h.reset < now) { h = { n: 0, reset: now + windowMs }; hits.set(key, h) }
    h.n += 1
    return h.n <= max
  }
}

// Bots fill every field; people never see this one.
const isBot = (body) => Boolean(body && body.website)
const honeypot = '<div class="hp" aria-hidden="true"><label>وب‌سایت<input name="website" tabindex="-1" autocomplete="off"></label></div>'

const formLimit = rateLimit({ windowMs: 10 * 60 * 1000, max: 8 })
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 })
const hash = (s) => crypto.createHash('sha256').update(String(s)).digest()

// Browser password prompt (HTTP Basic). Any user name; the password is ADMIN_PASSWORD.
function requireAdmin(req, res, next) {
  const pass = process.env.ADMIN_PASSWORD
  if (!pass || pass.length < 8) {
    return res.status(503).type('html').send('<!doctype html><meta charset="utf-8"><div dir="rtl" style="font-family:sans-serif;max-width:560px;margin:15vh auto;line-height:2">بخش مدیریت هنوز فعال نیست. متغیر محیطی <b>ADMIN_PASSWORD</b> (حداقل ۸ نویسه) را تنظیم کنید و برنامه را دوباره راه بیندازید.</div>')
  }
  const ip = req.ip || 'unknown'
  const m = /^Basic (.+)$/.exec(req.get('authorization') || '')
  if (m) {
    const given = Buffer.from(m[1], 'base64').toString('utf8').split(':').slice(1).join(':')
    if (crypto.timingSafeEqual(hash(given), hash(pass))) return next()
    if (!loginLimit(ip)) return res.status(429).send('Too many attempts. Try again in 15 minutes.')
  }
  res.set('WWW-Authenticate', 'Basic realm="admin", charset="UTF-8"').status(401).send('Password required')
}

// Admin forms (cancel, mark done) must come from this site: blocks cross-site requests that would ride on the
// browser's saved admin password.
function sameOrigin(req, res, next) {
  const src = req.get('origin') || req.get('referer') || ''
  try { if (new URL(src).host === req.get('host')) return next() } catch {}
  res.status(403).send('Forbidden')
}

// CSV for Excel: UTF-8 BOM so Persian shows correctly, and cells that start with = + - @ are neutralised.
function toCsv(columns, rows) {
  const cell = (v) => {
    let s = String(v ?? '')
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return '﻿' + [columns.map((c) => cell(c.label)), ...rows.map((r) => columns.map((c) => cell((c.csv || c.value)(r))))].map((l) => l.join(',')).join('\r\n')
}

module.exports = { rateLimit, isBot, honeypot, formLimit, requireAdmin, sameOrigin, toCsv }
