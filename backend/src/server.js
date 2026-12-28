require('dotenv').config()

const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const express = require('express')
const cors = require('cors')
const { z } = require('zod')

const {
  DatabaseUnavailableError,
  initStore,
  ensureStoreReady,
  getStore,
  reloadAuthState,
  saveStore,
  getDatabaseStatus,
  getStorageMode,
  assertDatabaseReady,
  appendActivity,
  closeStore,
} = require('./store/db')
const { sendEnquiryNotification } = require('./services/mailer')
const {
  DUMMY_PASSWORD_HASH,
  securityHeaders,
  createRateLimiter,
  hashPassword,
  verifyPassword,
  validateStrongPassword,
  generateSessionRecord,
  pruneExpiredSessions,
  findSessionFromRequest,
  setSessionCookie,
  clearSessionCookie,
  createAuthMiddleware,
  isSafeMediaUrl,
  verifyImageMagicBytes,
  timingSafeEqualStr,
} = require('./middleware/security')
const {
  fetchImageBufferSafely,
  storeImageBuffer,
} = require('./middleware/imageImport')

const IS_PROD = process.env.NODE_ENV === 'production'
const IS_VERCEL = Boolean(process.env.VERCEL)
const PORT = Number(process.env.PORT || 5000)
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || (IS_PROD ? '' : 'http://localhost:5173'))
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean)

function assertProductionOriginsConfigured() {
  if (IS_PROD && (ALLOWED_ORIGINS.length === 0 || ALLOWED_ORIGINS.includes('*'))) {
    throw new Error(
      'CLIENT_ORIGIN must be set to exact HTTPS frontend origin(s) in production (no wildcard *).',
    )
  }
}

const MAX_FAILED_ATTEMPTS = 5
const LOCKOUT_MS = 15 * 60 * 1000 // 15 minutes

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')
// Avoid mkdir on Vercel's read-only serverless bundle filesystem.
if (!IS_VERCEL && !fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

function isValidIpv4Octets(parts) {
  return parts.length === 4 && parts.every((n) => Number.isInteger(n) && n >= 0 && n <= 255)
}

/**
 * In development ONLY, allow Vite dev/preview origins from the same private
 * Wi-Fi LAN (e.g. http://192.168.31.230:5173) so mobile testing works through
 * the Vite proxy while production remains locked to exact HTTPS CLIENT_ORIGIN.
 */
function isAllowedDevLanOrigin(origin) {
  if (IS_PROD || !origin) return false
  try {
    const parsed = new URL(origin)
    if (parsed.protocol !== 'http:') return false
    const allowedPorts = new Set(['5173', '4173'])
    if (!allowedPorts.has(parsed.port)) return false
    const host = parsed.hostname
    if (host === 'localhost' || host === '127.0.0.1') return true
    const parts = host.split('.').map(Number)
    if (!isValidIpv4Octets(parts)) return false
    const [a, b] = parts
    return (
      a === 10 ||
      (a === 192 && b === 168) ||
      (a === 172 && b >= 16 && b <= 31)
    )
  } catch {
    return false
  }
}

function isOriginAllowed(origin) {
  if (!origin) return true
  if (ALLOWED_ORIGINS.includes(origin)) return true
  return isAllowedDevLanOrigin(origin)
}

const app = express()
app.disable('x-powered-by')
if (IS_PROD) app.set('trust proxy', 1)
app.use(securityHeaders)
app.use(
  cors({
    origin(origin, callback) {
      if (isOriginAllowed(origin)) {
        return callback(null, true)
      }
      return callback(null, false)
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
  }),
)
app.use(express.json({ limit: '5mb' }))
app.use('/uploads', express.static(UPLOADS_DIR))

const { requireAdmin, verifyCsrf } = createAuthMiddleware(getStore, isOriginAllowed)

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  message: 'Too many login attempts. Please wait 15 minutes and try again.',
})

const enquiryLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many enquiries submitted recently. Please wait a few minutes.',
})

// ───────────────────── Safe URL & Zod Schemas ─────────────────────
const safeUrlField = z
  .string()
  .trim()
  .max(600)
  .optional()
  .default('')
  .refine((val) => isSafeMediaUrl(val), 'Image URL must use http(s) or /uploads/.')

const loginSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(1).max(128),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password.').max(128),
  newPassword: z.string().min(10, 'New password must be at least 10 characters.').max(128),
})

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  phone: z.string().trim().min(8, 'Please enter a valid phone number.').max(20),
  email: z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() : v),
    z
      .union([z.literal(''), z.string().email('Invalid email address.').max(160)])
      .optional()
      .default(''),
  ),
  enquiryType: z.enum(['general', 'product', 'bulk']).default('general'),
  productOrCategory: z.string().trim().max(240).optional().default(''),
  quantity: z.string().trim().max(120).optional().default(''),
  preferredContact: z.enum(['whatsapp', 'phone', 'email']).optional().default('whatsapp'),
  message: z.string().trim().min(3, 'Please share a short message.').max(1500),
  website: z.string().max(0).optional().default(''), // Honeypot field
})

const productSchema = z
  .object({
    name: z.string().trim().min(2).max(140),
    categorySlug: z.string().trim().min(1).max(120),
    subcategory: z.string().trim().max(120).optional().default(''),
    brand: z.string().trim().max(120).optional().default(''),
    description: z.string().trim().max(800).optional().default(''),
    specifications: z.string().trim().max(600).optional().default(''),
    priceType: z.enum(['enquiry', 'fixed']).default('enquiry'),
    price: z.number().finite().positive().max(10_000_000).nullable().optional().default(null),
    availability: z.preprocess((v) => normalizeAvailability(v), z.enum(['in_stock', 'confirm', 'out_of_stock'])).default('confirm'),
    active: z.boolean().default(true),
    featured: z.boolean().default(false),
    imageKey: z.string().trim().max(400).optional().default(''),
    imageUrl: safeUrlField,
    isIllustrative: z.boolean().default(false),
  })
  .superRefine((val, ctx) => {
    if (val.priceType === 'fixed' && (val.price === null || val.price === undefined || val.price <= 0)) {
      ctx.addIssue({
        code: 'custom',
        path: ['price'],
        message: 'Enter a positive fixed price or switch pricing to Price on Enquiry.',
      })
    }
  })

const quickProductSchema = z.object({
  availability: z.preprocess((v) => (v === undefined ? undefined : normalizeAvailability(v)), z.enum(['in_stock', 'confirm', 'out_of_stock']).optional()),
  active: z.boolean().optional(),
  featured: z.boolean().optional(),
})

const importImageSchema = z.object({
  url: z.string().trim().min(8, 'Please enter a direct image URL.').max(1500),
  filename: z.string().trim().max(120).optional().default('imported-product'),
})

const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  hindiName: z.string().trim().max(120).optional().default(''),
  slug: z.string().trim().min(2).max(120),
  subcategories: z.array(z.string().trim().min(1).max(100)).max(40).optional().default([]),
  description: z.string().trim().max(500).optional().default(''),
  imageKey: z.string().trim().max(400).optional().default(''),
  imageUrl: safeUrlField,
  isIllustrative: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(1),
  visible: z.boolean().default(true),
})

const brandSchema = z.object({
  name: z.string().trim().min(1).max(100),
  categories: z.array(z.string().trim().max(120)).default([]),
  accentColor: z.string().trim().max(20).optional().default('#102F68'),
  logoUrl: safeUrlField,
  note: z.string().trim().max(200).optional().default(''),
  visible: z.boolean().default(true),
})

const gallerySchema = z.object({
  title: z.string().trim().min(2).max(140),
  caption: z.string().trim().max(400).optional().default(''),
  group: z.string().trim().max(60).default('Shop Views'),
  imageKey: z.string().trim().max(400).optional().default(''),
  imageUrl: safeUrlField,
  order: z.number().int().min(0).max(999).default(1),
  visible: z.boolean().default(true),
})

const settingsSchema = z.object({
  businessName: z.string().trim().min(2).max(100),
  hindiName: z.string().trim().max(100),
  ownerName: z.string().trim().min(2).max(100),
  established: z.string().trim().max(20),
  tagline: z.string().trim().max(160),
  heroHeadline: z.string().trim().max(200),
  heroSubtext: z.string().trim().max(400),
  hindiBanner: z.string().trim().max(200),
  phone: z.string().trim().min(6).max(25),
  whatsappNumber: z.string().trim().min(6).max(25),
  email: z.string().trim().max(150).optional().default(''),
  address: z.string().trim().max(280),
  pinCode: z.string().trim().max(20),
  openingHoursLabel: z.string().trim().max(140),
  openHour: z.number().int().min(0).max(23),
  closeHour: z.number().int().min(1).max(24),
  mapsQuery: z.string().trim().max(240),
  ownerBio: z.string().trim().max(1200),
  ownerTimeline: z
    .array(
      z.object({
        id: z.string().trim().max(60),
        year: z.string().trim().max(40),
        title: z.string().trim().max(140),
        description: z.string().trim().max(500),
        isPlaceholder: z.boolean().optional().default(false),
      }),
    )
    .max(20),
})

const enquiryStatusSchema = z.object({
  status: z.enum(['new', 'pending', 'contacted', 'resolved']),
})

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(120),
  dataUrl: z.string().min(20),
})

function resolveAdminAuth(store) {
  // Prefer persistent store record provisioned via `npm run provision-admin`.
  if (store.adminAuth?.email && store.adminAuth?.passwordHash) {
    return {
      ...store.adminAuth,
      email: String(store.adminAuth.email).trim().toLowerCase(),
      passwordHash: String(store.adminAuth.passwordHash).trim(),
    }
  }
  // Optional environment-only hash bootstrap (never a hardcoded password!)
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD_HASH) {
    return {
      email: process.env.ADMIN_EMAIL.trim().toLowerCase(),
      passwordHash: process.env.ADMIN_PASSWORD_HASH.trim(),
      role: 'owner',
      failedAttempts: store.adminAuth?.failedAttempts || 0,
      lockedUntil: store.adminAuth?.lockedUntil || null,
      passwordChangedAt: null,
      fromEnv: true,
    }
  }
  return null
}

function normalizeEnquiryStatus(status) {
  if (status === 'pending' || !status) return 'new'
  return status
}

function normalizeAvailability(value) {
  const raw = String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (raw === 'in_stock' || raw === 'instock' || raw === 'available') return 'in_stock'
  if (raw === 'out_of_stock' || raw === 'outofstock' || raw === 'unavailable') return 'out_of_stock'
  return 'confirm'
}

// ───────────────────── Public Routes ─────────────────────
app.get('/api/health', (_req, res) => {
  const dbStatus = getDatabaseStatus()
  res.status(dbStatus.ready ? 200 : 503).json({
    ok: dbStatus.ready,
    service: 'kumar-center-api',
    storage: dbStatus.storage,
    mongoConfigured: dbStatus.mongoConfigured,
    mongoConnected: dbStatus.mongoConnected,
    hydrated: dbStatus.hydrated,
    readyState: dbStatus.readyState,
    ...(dbStatus.ready
      ? {}
      : { error: 'MongoDB is currently unavailable.', lastError: dbStatus.lastError }),
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/site-data', (_req, res) => {
  assertDatabaseReady()
  const store = getStore()
  const categories = [...(store.categories || [])]
    .filter((c) => c.visible !== false)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
    .map((c) => ({
      ...c,
      subcategories: Array.isArray(c.subcategories) ? c.subcategories : [],
    }))
  const brands = (store.brands || []).filter((b) => b.visible !== false)
  // Visibility is controlled STRICTLY by `active !== false` — NEVER by availability status.
  // Active products with `in_stock`, `confirm`, or `out_of_stock` ALL remain visible publicly.
  const products = (store.products || [])
    .filter((p) => p.active !== false)
    .map((p) => ({
      ...p,
      active: true,
      featured: Boolean(p.featured),
      availability: normalizeAvailability(p.availability),
      priceType: p.priceType === 'fixed' && Number(p.price) > 0 ? 'fixed' : 'enquiry',
      price: p.priceType === 'fixed' && Number(p.price) > 0 ? Number(p.price) : null,
      subcategory: p.subcategory || '',
    }))
  const gallery = [...(store.gallery || [])]
    .filter((g) => g.visible !== false)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

  res.json({
    settings: store.settings,
    categories,
    brands,
    products,
    gallery,
  })
})

app.post('/api/enquiries', enquiryLimiter, async (req, res) => {
  const parsed = enquirySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your enquiry details.',
      issues: parsed.error.issues,
    })
  }

  const data = parsed.data
  assertDatabaseReady()
  const store = getStore()
  const entry = {
    id: `enq-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    name: data.name,
    phone: data.phone,
    email: data.email || '',
    enquiryType: data.enquiryType,
    productOrCategory: data.productOrCategory || '',
    quantity: data.quantity || '',
    preferredContact: data.preferredContact || 'whatsapp',
    message: data.message,
    status: 'new',
    createdAt: new Date().toISOString(),
  }

  store.enquiries = [entry, ...(store.enquiries || [])]
  await saveStore(store)

  const businessEmail = (
    store.settings?.email ||
    process.env.BUSINESS_EMAIL ||
    'kumarcenter0103@gmail.com'
  ).trim()

  const emailResult = await sendEnquiryNotification(entry, businessEmail)

  res.status(201).json({
    ok: true,
    emailSent: emailResult.sent,
    enquiry: {
      id: entry.id,
      status: entry.status,
      createdAt: entry.createdAt,
    },
    message: emailResult.sent
      ? `Thank you! Your enquiry has been saved and emailed to ${businessEmail}.`
      : `Thank you! Your enquiry has been saved for Kumar Center (${businessEmail}). For fastest reply, you can also tap WhatsApp.`,
  })
})

// ───────────────────── Admin Auth Routes ─────────────────────
app.get('/api/auth/me', async (req, res) => {
  await reloadAuthState()
  const store = getStore()
  const session = findSessionFromRequest(req, store)
  if (!session) {
    return res.status(401).json({ authenticated: false })
  }
  const adminRecord = resolveAdminAuth(store)
  res.json({
    authenticated: true,
    csrfToken: session.csrfToken,
    admin: {
      email: session.email,
      role: session.role,
      passwordChangedAt: adminRecord?.passwordChangedAt || null,
    },
  })
})

app.post('/api/auth/login', loginLimiter, async (req, res) => {
  // Fail fast with HTTP 503 when MongoDB is configured but unreachable —
  // never fall back to local JSON or return a misleading Invalid Credentials error.
  assertDatabaseReady()

  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid credentials.' })
  }

  // Always read latest adminAuth & lockout state so CLI provisioning/rotation
  // takes effect immediately even if the server was already running.
  await reloadAuthState()
  const store = getStore()
  const adminAuth = resolveAdminAuth(store)
  const now = Date.now()

  // Enforce temporary lockout after repeated failed attempts (generic response prevents enumeration)
  if (store.adminAuth?.lockedUntil && now < store.adminAuth.lockedUntil) {
    const minsLeft = Math.max(1, Math.ceil((store.adminAuth.lockedUntil - now) / 60_000))
    return res.status(429).json({
      error: `Account temporarily locked after repeated failed attempts. Try again in ${minsLeft} minute(s).`,
    })
  }

  const submittedEmail = parsed.data.email.toLowerCase()
  const emailMatches = adminAuth ? timingSafeEqualStr(submittedEmail, adminAuth.email) : false
  // Always execute scrypt even on unknown email to mitigate timing-based account enumeration
  const passwordMatches = verifyPassword(
    parsed.data.password,
    adminAuth?.passwordHash || DUMMY_PASSWORD_HASH,
  )

  if (!adminAuth || !emailMatches || !passwordMatches) {
    if (store.adminAuth) {
      const nextFails = (store.adminAuth.failedAttempts || 0) + 1
      store.adminAuth.failedAttempts = nextFails
      if (nextFails >= MAX_FAILED_ATTEMPTS) {
        store.adminAuth.lockedUntil = now + LOCKOUT_MS
        store.adminAuth.failedAttempts = 0
        appendActivity('Admin login locked', 'Too many failed login attempts')
      }
      await saveStore(store)
    }
    return res.status(401).json({ error: 'Invalid credentials.' })
  }

  if (store.adminAuth) {
    store.adminAuth.failedAttempts = 0
    store.adminAuth.lockedUntil = null
  }

  // Create server-managed opaque session stored as SHA-256 hash
  const sessions = pruneExpiredSessions(store)
  const { rawToken, record } = generateSessionRecord({
    email: adminAuth.email,
    role: adminAuth.role || 'owner',
  })
  // Cap concurrent sessions cleanly
  store.sessions = [record, ...sessions].slice(0, 10)
  appendActivity('Admin signed in', 'Authenticated session started')
  await saveStore(store)

  setSessionCookie(res, rawToken)
  res.json({
    ok: true,
    csrfToken: record.csrfToken,
    admin: {
      email: record.email,
      role: record.role,
      passwordChangedAt: adminAuth.passwordChangedAt || null,
    },
  })
})

async function refreshAuthMiddleware(_req, _res, next) {
  try {
    await reloadAuthState()
    next()
  } catch (err) {
    next(err)
  }
}

app.post('/api/auth/logout', refreshAuthMiddleware, requireAdmin, verifyCsrf, async (req, res) => {
  const store = getStore()
  const targetHash = req.session?.tokenHash
  store.sessions = (store.sessions || []).filter((s) => s.tokenHash !== targetHash)
  appendActivity('Admin signed out', 'Session revoked')
  await saveStore(store)
  clearSessionCookie(res)
  res.json({ ok: true })
})

app.post('/api/auth/change-password', refreshAuthMiddleware, requireAdmin, verifyCsrf, async (req, res) => {
  const parsed = changePasswordSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your password fields.',
    })
  }

  const weakMsg = validateStrongPassword(parsed.data.newPassword)
  if (weakMsg) {
    return res.status(400).json({ error: weakMsg })
  }

  const store = getStore()
  const adminAuth = resolveAdminAuth(store)
  if (!adminAuth || !verifyPassword(parsed.data.currentPassword, adminAuth.passwordHash)) {
    return res.status(401).json({ error: 'Current password is incorrect.' })
  }

  if (parsed.data.currentPassword === parsed.data.newPassword) {
    return res.status(400).json({ error: 'New password must be different from the current password.' })
  }

  // Persist new hashed password and immediately invalidate ALL prior sessions
  store.adminAuth = {
    email: adminAuth.email,
    passwordHash: hashPassword(parsed.data.newPassword),
    role: adminAuth.role || 'owner',
    failedAttempts: 0,
    lockedUntil: null,
    passwordChangedAt: new Date().toISOString(),
  }

  const { rawToken, record } = generateSessionRecord({
    email: store.adminAuth.email,
    role: store.adminAuth.role,
  })
  store.sessions = [record]
  appendActivity('Password changed', 'All previous sessions revoked')
  await saveStore(store)

  setSessionCookie(res, rawToken)
  res.json({
    ok: true,
    csrfToken: record.csrfToken,
    message: 'Password updated successfully. All other sessions were signed out.',
  })
})

// ───────────────────── Protected Admin Routes ─────────────────────
// Refresh auth state before validating sessions so CLI revocations apply immediately.
app.use('/api/admin', refreshAuthMiddleware, requireAdmin, verifyCsrf)

app.get('/api/admin/overview', (_req, res) => {
  const store = getStore()
  const products = store.products || []
  const enquiries = (store.enquiries || []).map((e) => ({
    ...e,
    status: normalizeEnquiryStatus(e.status),
  }))

  const newEnquiries = enquiries.filter((e) => e.status === 'new').length
  const contactedEnquiries = enquiries.filter((e) => e.status === 'contacted').length
  const resolvedEnquiries = enquiries.filter((e) => e.status === 'resolved').length

  const availableProducts = products.filter(
    (p) => p.active !== false && normalizeAvailability(p.availability) === 'in_stock',
  ).length
  const unavailableProducts = products.filter(
    (p) => p.active === false || normalizeAvailability(p.availability) === 'out_of_stock',
  ).length
  const confirmProducts = products.filter(
    (p) => p.active !== false && normalizeAvailability(p.availability) === 'confirm',
  ).length

  const byType = {
    general: enquiries.filter((e) => e.enquiryType === 'general').length,
    product: enquiries.filter((e) => e.enquiryType === 'product').length,
    bulk: enquiries.filter((e) => e.enquiryType === 'bulk').length,
  }
  const now = new Date()
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now)
    d.setDate(now.getDate() - (6 - i))
    const key = d.toISOString().slice(0, 10)
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' })
    const count = enquiries.filter((e) => (e.createdAt || '').slice(0, 10) === key).length
    return { date: key, label, count }
  })

  // Note: NEVER include adminAuth, passwordHash, or sessions in any response!
  res.json({
    storageMode: getStorageMode(),
    security: {
      activeSessions: pruneExpiredSessions(store).length,
      passwordChangedAt: store.adminAuth?.passwordChangedAt || null,
      csrfEnabled: true,
      lockoutPolicy: `${MAX_FAILED_ATTEMPTS} attempts / 15 min`,
    },
    stats: {
      totalProducts: products.length,
      availableProducts,
      unavailableProducts,
      confirmProducts,
      activeProducts: products.filter((p) => p.active !== false).length,
      featuredProducts: products.filter((p) => p.featured).length,
      totalCategories: (store.categories || []).length,
      totalBrands: (store.brands || []).length,
      totalGallery: (store.gallery || []).length,
      totalEnquiries: enquiries.length,
      pendingEnquiries: newEnquiries,
      contactedEnquiries,
      resolvedEnquiries,
    },
    analytics: {
      byType,
      byStatus: {
        new: newEnquiries,
        contacted: contactedEnquiries,
        resolved: resolvedEnquiries,
      },
      last7Days,
    },
    recentEnquiries: enquiries.slice(0, 6),
    activityLog: (store.activityLog || []).slice(0, 20),
    categories: (store.categories || []).map((c) => ({
      ...c,
      subcategories: Array.isArray(c.subcategories) ? c.subcategories : [],
    })),
    brands: store.brands || [],
    products: products.map((p) => ({
      ...p,
      active: p.active !== false,
      featured: Boolean(p.featured),
      availability: normalizeAvailability(p.availability),
      subcategory: p.subcategory || '',
      priceType: p.priceType === 'fixed' && Number(p.price) > 0 ? 'fixed' : 'enquiry',
      price: p.priceType === 'fixed' && Number(p.price) > 0 ? Number(p.price) : null,
    })),
    gallery: store.gallery || [],
    enquiries,
    settings: store.settings,
  })
})

// Products CRUD
app.post('/api/admin/products', async (req, res) => {
  const parsed = productSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' })
  }
  const store = getStore()
  const payload = {
    ...parsed.data,
    price: parsed.data.priceType === 'fixed' ? parsed.data.price : null,
  }
  const product = {
    id: `prod-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...payload,
  }
  store.products = [product, ...(store.products || [])]
  appendActivity('Product added', product.name)
  await saveStore(store)
  res.status(201).json({ product })
})

app.put('/api/admin/products/:id', async (req, res) => {
  const parsed = productSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid product data.' })
  }
  const store = getStore()
  const idx = (store.products || []).findIndex((p) => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' })
  const payload = {
    ...parsed.data,
    price: parsed.data.priceType === 'fixed' ? parsed.data.price : null,
  }
  store.products[idx] = { ...store.products[idx], ...payload }
  appendActivity('Product updated', store.products[idx].name)
  await saveStore(store)
  res.json({ product: store.products[idx] })
})

app.patch('/api/admin/products/:id/quick', async (req, res) => {
  const parsed = quickProductSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid quick update payload.' })
  }
  const store = getStore()
  const idx = (store.products || []).findIndex((p) => p.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Product not found.' })
  const updates = {}
  if (parsed.data.availability !== undefined) updates.availability = parsed.data.availability
  if (parsed.data.active !== undefined) updates.active = parsed.data.active
  if (parsed.data.featured !== undefined) updates.featured = parsed.data.featured
  store.products[idx] = { ...store.products[idx], ...updates }
  appendActivity('Product status changed', store.products[idx].name)
  await saveStore(store)
  res.json({ product: store.products[idx] })
})

app.delete('/api/admin/products/:id', async (req, res) => {
  const store = getStore()
  const target = (store.products || []).find((p) => p.id === req.params.id)
  if (!target) return res.status(404).json({ error: 'Product not found.' })
  store.products = store.products.filter((p) => p.id !== req.params.id)
  appendActivity('Product deleted', target.name)
  await saveStore(store)
  res.json({ ok: true })
})

// Categories & Subcategories CRUD
app.post('/api/admin/categories', async (req, res) => {
  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' })
  }
  const store = getStore()
  const category = {
    id: `cat-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...parsed.data,
  }
  store.categories = [...(store.categories || []), category]
  appendActivity('Category added', category.name)
  await saveStore(store)
  res.status(201).json({ category })
})

app.put('/api/admin/categories/:id', async (req, res) => {
  const parsed = categorySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid category data.' })
  }
  const store = getStore()
  const idx = (store.categories || []).findIndex((c) => c.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Category not found.' })
  store.categories[idx] = { ...store.categories[idx], ...parsed.data }
  appendActivity('Category updated', store.categories[idx].name)
  await saveStore(store)
  res.json({ category: store.categories[idx] })
})

app.delete('/api/admin/categories/:id', async (req, res) => {
  const store = getStore()
  const target = (store.categories || []).find((c) => c.id === req.params.id)
  if (!target) return res.status(404).json({ error: 'Category not found.' })
  store.categories = store.categories.filter((c) => c.id !== req.params.id)
  appendActivity('Category deleted', target.name)
  await saveStore(store)
  res.json({ ok: true })
})

// Brands CRUD
app.post('/api/admin/brands', async (req, res) => {
  const parsed = brandSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid brand data.' })
  }
  const store = getStore()
  const brand = {
    id: `brand-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...parsed.data,
  }
  store.brands = [...(store.brands || []), brand]
  appendActivity('Brand added', brand.name)
  await saveStore(store)
  res.status(201).json({ brand })
})

app.put('/api/admin/brands/:id', async (req, res) => {
  const parsed = brandSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid brand data.' })
  }
  const store = getStore()
  const idx = (store.brands || []).findIndex((b) => b.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Brand not found.' })
  store.brands[idx] = { ...store.brands[idx], ...parsed.data }
  appendActivity('Brand updated', store.brands[idx].name)
  await saveStore(store)
  res.json({ brand: store.brands[idx] })
})

app.delete('/api/admin/brands/:id', async (req, res) => {
  const store = getStore()
  const target = (store.brands || []).find((b) => b.id === req.params.id)
  if (!target) return res.status(404).json({ error: 'Brand not found.' })
  store.brands = store.brands.filter((b) => b.id !== req.params.id)
  appendActivity('Brand deleted', target.name)
  await saveStore(store)
  res.json({ ok: true })
})

// Gallery CRUD
app.post('/api/admin/gallery', async (req, res) => {
  const parsed = gallerySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid gallery item.' })
  }
  const store = getStore()
  const item = {
    id: `gal-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...parsed.data,
  }
  store.gallery = [...(store.gallery || []), item]
  appendActivity('Gallery photo added', item.title)
  await saveStore(store)
  res.status(201).json({ item })
})

app.put('/api/admin/gallery/:id', async (req, res) => {
  const parsed = gallerySchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid gallery item.' })
  }
  const store = getStore()
  const idx = (store.gallery || []).findIndex((g) => g.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Gallery item not found.' })
  store.gallery[idx] = { ...store.gallery[idx], ...parsed.data }
  appendActivity('Gallery photo updated', store.gallery[idx].title)
  await saveStore(store)
  res.json({ item: store.gallery[idx] })
})

app.delete('/api/admin/gallery/:id', async (req, res) => {
  const store = getStore()
  const target = (store.gallery || []).find((g) => g.id === req.params.id)
  if (!target) return res.status(404).json({ error: 'Gallery item not found.' })
  store.gallery = store.gallery.filter((g) => g.id !== req.params.id)
  appendActivity('Gallery photo deleted', target.title)
  await saveStore(store)
  res.json({ ok: true })
})

// Enquiries status & delete
app.patch('/api/admin/enquiries/:id', async (req, res) => {
  const parsed = enquiryStatusSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid status.' })
  }
  const store = getStore()
  const idx = (store.enquiries || []).findIndex((e) => e.id === req.params.id)
  if (idx === -1) return res.status(404).json({ error: 'Enquiry not found.' })
  const normalized = normalizeEnquiryStatus(parsed.data.status)
  store.enquiries[idx].status = normalized
  appendActivity('Enquiry status updated', `${store.enquiries[idx].name} → ${normalized}`)
  await saveStore(store)
  res.json({ enquiry: store.enquiries[idx] })
})

app.delete('/api/admin/enquiries/:id', async (req, res) => {
  const store = getStore()
  const target = (store.enquiries || []).find((e) => e.id === req.params.id)
  if (!target) return res.status(404).json({ error: 'Enquiry not found.' })
  store.enquiries = store.enquiries.filter((e) => e.id !== req.params.id)
  appendActivity('Enquiry deleted', target.name)
  await saveStore(store)
  res.json({ ok: true })
})

// Website settings
app.put('/api/admin/settings', async (req, res) => {
  const parsed = settingsSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid settings.' })
  }
  const store = getStore()
  store.settings = { ...store.settings, ...parsed.data }
  appendActivity('Website settings updated', store.settings.businessName)
  await saveStore(store)
  res.json({ settings: store.settings })
})

// SSRF-safe server-side image import from a direct URL (JPEG/PNG/WebP <= 3 MB)
app.post('/api/admin/import-image', async (req, res) => {
  const parsed = importImageSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid image URL.' })
  }
  try {
    const { buffer, ext, mime, size } = await fetchImageBufferSafely(parsed.data.url)
    const stored = await storeImageBuffer({
      buffer,
      ext,
      mime,
      baseName: parsed.data.filename,
      uploadsDir: UPLOADS_DIR,
    })
    appendActivity('Image imported from URL', stored.filename)
    res.status(201).json({
      ok: true,
      url: stored.url,
      filename: stored.filename,
      storage: stored.storage,
      mime,
      size,
    })
  } catch (err) {
    res.status(400).json({ error: err.message || 'Could not import image from that URL.' })
  }
})

// Validated direct file upload (magic-byte verified PNG/JPEG/WebP <= 3 MB)
app.post('/api/admin/upload', async (req, res) => {
  const parsed = uploadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid upload request.' })
  }

  const match = parsed.data.dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/)
  if (!match) {
    return res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are allowed.' })
  }

  const ext = match[1] === 'jpg' ? 'jpeg' : match[1]
  const mime = `image/${ext}`
  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > 3 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be smaller than 3 MB.' })
  }
  if (!verifyImageMagicBytes(buffer, ext)) {
    return res.status(400).json({ error: 'Uploaded file does not match a valid image format.' })
  }

  try {
    const stored = await storeImageBuffer({
      buffer,
      ext,
      mime,
      baseName: parsed.data.filename,
      uploadsDir: UPLOADS_DIR,
    })
    appendActivity('Image uploaded', stored.filename)
    res.status(201).json({
      ok: true,
      url: stored.url,
      filename: stored.filename,
      storage: stored.storage,
    })
  } catch (err) {
    res.status(500).json({ error: err.message || 'Could not store uploaded image.' })
  }
})

// ───────────────────── Error Handler ─────────────────────
app.use((err, _req, res, _next) => {
  if (err instanceof DatabaseUnavailableError || err?.code === 'DB_UNAVAILABLE') {
    console.error('[DB Unavailable]', err.message)
    return res.status(503).json({
      error: err.message || 'Database is currently unavailable. Please try again shortly.',
      code: 'DB_UNAVAILABLE',
    })
  }
  console.error('[API Error]', err.message)
  res.status(500).json({ error: 'Unexpected server error.' })
})

async function start() {
  assertProductionOriginsConfigured()
  await initStore({ strict: IS_PROD })
  const store = getStore()
  const server = app.listen(PORT, () => {
    console.log(`[API] Kumar Center backend running on http://localhost:${PORT}`)
    if (getStorageMode() === 'mongo_unavailable') {
      console.log(
        '[AUTH] Waiting for MongoDB connection before loading admin account. Retrying in background...',
      )
    } else if (!resolveAdminAuth(store)) {
      console.log(
        '[AUTH] No admin account provisioned yet. Run `npm run provision-admin` inside backend/ before logging in.',
      )
    }
  })

  server.on('error', async (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(
        `[Fatal] Port ${PORT} is already in use by another backend process. Stop the old node/nodemon process before starting a new one.`,
      )
    } else {
      console.error('[Fatal] Server listen error:', err.message)
    }
    await closeStore()
    process.exit(1)
  })

  const shutdown = async () => {
    server.close(async () => {
      await closeStore()
      process.exit(0)
    })
  }
  process.once('SIGINT', shutdown)
  process.once('SIGTERM', shutdown)
}

if (require.main === module) {
  start().catch((err) => {
    console.error('[Fatal]', err)
    process.exit(1)
  })
}

module.exports = {
  app,
  ensureStoreReady,
  assertProductionOriginsConfigured,
  start,
}
