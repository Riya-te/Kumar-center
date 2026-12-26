const crypto = require('crypto')

const COOKIE_NAME = 'kc_admin_session'

/**
 * Helmet-equivalent HTTP security headers without external native dependencies.
 */
function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  res.setHeader('X-DNS-Prefetch-Control', 'off')
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site')
  if (process.env.NODE_ENV === 'production') {
    res.setHeader(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains',
    )
  }
  next()
}

/**
 * Simple in-memory sliding-window rate limiter per IP.
 */
function createRateLimiter({ windowMs, max, message }) {
  const hits = new Map()

  const timer = setInterval(() => {
    const now = Date.now()
    for (const [key, timestamps] of hits.entries()) {
      const fresh = timestamps.filter((t) => now - t < windowMs)
      if (fresh.length === 0) hits.delete(key)
      else hits.set(key, fresh)
    }
  }, Math.max(windowMs, 60_000))
  timer.unref?.()

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown'
    const now = Date.now()
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs)
    if (list.length >= max) {
      return res.status(429).json({ error: message })
    }
    list.push(now)
    hits.set(key, list)
    next()
  }
}

/**
 * Minimal RFC-compliant Cookie header parser.
 */
function parseCookies(req) {
  const header = req.headers.cookie
  const result = {}
  if (!header) return result
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=')
    if (idx === -1) return
    const key = part.slice(0, idx).trim()
    const val = decodeURIComponent(part.slice(idx + 1).trim())
    result[key] = val
  })
  return result
}

function getSessionSecret() {
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    return process.env.SESSION_SECRET
  }
  // Ephemeral runtime secret fallback for local dev only
  if (!global.__kcDevSecret) {
    global.__kcDevSecret = crypto.randomBytes(32).toString('hex')
  }
  return global.__kcDevSecret
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  const [salt, expectedHex] = (storedHash || '').split(':')
  if (!salt || !expectedHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(expectedHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function createSessionToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url')
  return `${data}.${sig}`
}

function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return null
  const [data, sig] = token.split('.')
  if (!data || !sig) return null
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url')
  const a = Buffer.from(sig)
  const b = Buffer.from(expectedSig)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'))
    if (!parsed.exp || Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

function setSessionCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production'
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${60 * 60 * 12}`, // 12 hours
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  )
}

function getAuthenticatedAdmin(req) {
  const cookies = parseCookies(req)
  const token = cookies[COOKIE_NAME]
  return verifySessionToken(token)
}

function requireAdmin(req, res, next) {
  const admin = getAuthenticatedAdmin(req)
  if (!admin) {
    return res.status(401).json({ error: 'Authentication required.' })
  }
  req.admin = admin
  next()
}

module.exports = {
  securityHeaders,
  createRateLimiter,
  hashPassword,
  verifyPassword,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getAuthenticatedAdmin,
  requireAdmin,
}
