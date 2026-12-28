const crypto = require('crypto')

const COOKIE_NAME = 'kc_admin_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 12 // 12 hours
const SCRYPT_OPTS = { N: 16384, r: 8, p: 1 }

/**
 * Helmet-equivalent HTTP security headers without extra native dependencies.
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
 * Sliding-window in-memory rate limiter per client IP.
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

function parseCookies(req) {
  const header = req.headers.cookie
  const result = {}
  if (!header) return result
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=')
    if (idx === -1) return
    const key = part.slice(0, idx).trim()
    try {
      result[key] = decodeURIComponent(part.slice(idx + 1).trim())
    } catch {
      result[key] = ''
    }
  })
  return result
}

function timingSafeEqualStr(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64, SCRYPT_OPTS).toString('hex')
  return `scrypt:${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  if (typeof password !== 'string' || typeof storedHash !== 'string') return false
  const parts = storedHash.split(':')
  const isTagged = parts[0] === 'scrypt' && parts.length === 3
  const salt = isTagged ? parts[1] : parts[0]
  const expectedHex = isTagged ? parts[2] : parts[1]
  if (!salt || !expectedHex) return false
  try {
    const derived = crypto.scryptSync(password, salt, 64, SCRYPT_OPTS)
    const expected = Buffer.from(expectedHex, 'hex')
    if (derived.length !== expected.length) return false
    return crypto.timingSafeEqual(derived, expected)
  } catch {
    return false
  }
}

// Precomputed dummy hash to equalize timing when email does not match
const DUMMY_PASSWORD_HASH = hashPassword(crypto.randomBytes(24).toString('hex'))

function validateStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 10) {
    return 'Password must be at least 10 characters long.'
  }
  if (password.length > 128) {
    return 'Password must be 128 characters or fewer.'
  }
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
    return 'Password must include both uppercase and lowercase letters.'
  }
  if (!/[0-9]/.test(password) && !/[^A-Za-z0-9]/.test(password)) {
    return 'Password must include at least one number or symbol.'
  }
  return null
}

function hashSessionToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex')
}

function generateSessionRecord({ email, role }) {
  const rawToken = crypto.randomBytes(32).toString('base64url')
  const csrfToken = crypto.randomBytes(24).toString('base64url')
  const now = Date.now()
  return {
    rawToken,
    record: {
      tokenHash: hashSessionToken(rawToken),
      csrfToken,
      email,
      role: role || 'owner',
      createdAt: now,
      expiresAt: now + SESSION_TTL_MS,
    },
  }
}

function pruneExpiredSessions(store) {
  const now = Date.now()
  const existing = Array.isArray(store.sessions) ? store.sessions : []
  store.sessions = existing.filter((s) => s && s.expiresAt > now)
  return store.sessions
}

function findSessionFromRequest(req, store) {
  const cookies = parseCookies(req)
  const rawToken = cookies[COOKIE_NAME]
  if (!rawToken || rawToken.length < 20) return null
  const tokenHash = hashSessionToken(rawToken)
  const sessions = pruneExpiredSessions(store)
  return sessions.find((s) => timingSafeEqualStr(s.tokenHash, tokenHash)) || null
}

function getCookieSameSite() {
  const configured = (process.env.COOKIE_SAMESITE || 'Strict').trim()
  return ['Strict', 'Lax', 'None'].includes(configured) ? configured : 'Strict'
}

function setSessionCookie(res, rawToken) {
  const isProd = process.env.NODE_ENV === 'production'
  const sameSite = getCookieSameSite()
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ]
  if (isProd || sameSite === 'None') parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

function clearSessionCookie(res) {
  const isProd = process.env.NODE_ENV === 'production'
  const sameSite = getCookieSameSite()
  const parts = [
    `${COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    'Max-Age=0',
  ]
  if (isProd || sameSite === 'None') parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

function createAuthMiddleware(getStore, allowedOrigins) {
  function requireAdmin(req, res, next) {
    const store = getStore()
    const session = findSessionFromRequest(req, store)
    if (!session) {
      return res.status(401).json({ error: 'Authentication required.' })
    }
    req.admin = { email: session.email, role: session.role }
    req.session = session
    next()
  }

  function verifyCsrf(req, res, next) {
    const method = (req.method || 'GET').toUpperCase()
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return next()
    }
    const origin = req.headers.origin
    if (origin) {
      const allowed =
        typeof allowedOrigins === 'function'
          ? allowedOrigins(origin)
          : Array.isArray(allowedOrigins)
            ? allowedOrigins.includes(origin)
            : true
      if (!allowed) {
        return res.status(403).json({ error: 'Cross-origin request denied.' })
      }
    }
    const provided = String(req.headers['x-csrf-token'] || '')
    const expected = req.session?.csrfToken || ''
    if (!provided || !expected || !timingSafeEqualStr(provided, expected)) {
      return res.status(403).json({ error: 'Invalid or missing CSRF token.' })
    }
    next()
  }

  return { requireAdmin, verifyCsrf }
}

/**
 * Validates URLs used for product/category/brand/gallery images to prevent
 * javascript: or arbitrary data: XSS vectors.
 */
function isSafeMediaUrl(url) {
  if (!url) return true
  const trimmed = String(url).trim()
  if (trimmed.startsWith('/uploads/') && !trimmed.includes('..')) return true
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

/**
 * Inspects binary magic bytes to verify uploaded files are genuinely PNG/JPEG/WebP.
 */
function verifyImageMagicBytes(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false
  if (ext === 'png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    )
  }
  if (ext === 'jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (ext === 'webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }
  return false
}

module.exports = {
  COOKIE_NAME,
  DUMMY_PASSWORD_HASH,
  securityHeaders,
  createRateLimiter,
  hashPassword,
  verifyPassword,
  validateStrongPassword,
  hashSessionToken,
  generateSessionRecord,
  pruneExpiredSessions,
  findSessionFromRequest,
  setSessionCookie,
  clearSessionCookie,
  createAuthMiddleware,
  isSafeMediaUrl,
  verifyImageMagicBytes,
  timingSafeEqualStr,
}
