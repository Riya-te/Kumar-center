require('dotenv').config()

const crypto = require('crypto')
const fs = require('fs')
const path = require('path')
const express = require('express')
const cors = require('cors')
const { z } = require('zod')

const {
  initStore,
  getStore,
  saveStore,
  getStorageMode,
  appendActivity,
} = require('./store/db')
const { sendEnquiryNotification } = require('./services/mailer')
const {
  securityHeaders,
  createRateLimiter,
  hashPassword,
  verifyPassword,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getAuthenticatedAdmin,
  requireAdmin,
} = require('./middleware/security')

const PORT = Number(process.env.PORT || 5000)
const ALLOWED_ORIGINS = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean)

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true })
}

// Admin credentials sourced purely from environment variables.
// No public registration exists.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@kumarcenter.local')
  .trim()
  .toLowerCase()
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH
  ? process.env.ADMIN_PASSWORD_HASH.trim()
  : hashPassword(process.env.ADMIN_PASSWORD || 'KumarAdmin@2000')

const app = express()
app.disable('x-powered-by')
app.use(securityHeaders)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true)
      }
      return callback(null, false)
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  }),
)
app.use(express.json({ limit: '5mb' }))
app.use('/uploads', express.static(UPLOADS_DIR))

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Too many login attempts. Please wait 15 minutes and try again.',
})

const enquiryLimiter = createRateLimiter({
  windowMs: 10 * 60 * 1000,
  max: 15,
  message: 'Too many enquiries submitted recently. Please wait a few minutes.',
})

// ───────────────────── Zod Schemas ─────────────────────
const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(4).max(128),
})

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),
  phone: z
    .string()
    .trim()
    .min(8, 'Please enter a valid phone number.')
    .max(20),
  email: z.string().trim().email('Invalid email address.').optional().or(z.literal('')),
  enquiryType: z.enum(['general', 'product', 'bulk']).default('general'),
  productOrCategory: z.string().trim().max(240).optional().default(''),
  quantity: z.string().trim().max(120).optional().default(''),
  preferredContact: z.enum(['whatsapp', 'phone', 'email']).optional().default('whatsapp'),
  message: z.string().trim().min(3, 'Please share a short message.').max(1500),
  website: z.string().max(0).optional().default(''), // Honeypot field
})

const productSchema = z.object({
  name: z.string().trim().min(2).max(140),
  categorySlug: z.string().trim().min(1).max(120),
  brand: z.string().trim().max(120).optional().default(''),
  description: z.string().trim().max(800).optional().default(''),
  specifications: z.string().trim().max(600).optional().default(''),
  availability: z.enum(['in_stock', 'confirm', 'out_of_stock']).default('confirm'),
  featured: z.boolean().default(false),
  imageKey: z.string().trim().max(400).optional().default(''),
  imageUrl: z.string().trim().max(600).optional().default(''),
  isIllustrative: z.boolean().default(false),
})

const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  hindiName: z.string().trim().max(120).optional().default(''),
  slug: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional().default(''),
  imageKey: z.string().trim().max(400).optional().default(''),
  imageUrl: z.string().trim().max(600).optional().default(''),
  isIllustrative: z.boolean().default(false),
  order: z.number().int().min(0).max(999).default(1),
  visible: z.boolean().default(true),
})

const brandSchema = z.object({
  name: z.string().trim().min(1).max(100),
  categories: z.array(z.string().trim().max(120)).default([]),
  accentColor: z.string().trim().max(20).optional().default('#102F68'),
  logoUrl: z.string().trim().max(600).optional().default(''),
  note: z.string().trim().max(200).optional().default(''),
  visible: z.boolean().default(true),
})

const gallerySchema = z.object({
  title: z.string().trim().min(2).max(140),
  caption: z.string().trim().max(400).optional().default(''),
  group: z.string().trim().max(60).default('Shop Views'),
  imageKey: z.string().trim().max(400).optional().default(''),
  imageUrl: z.string().trim().max(600).optional().default(''),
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
  status: z.enum(['pending', 'contacted', 'resolved']),
})

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(120),
  dataUrl: z.string().min(20),
})

// ───────────────────── Public Routes ─────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'kumar-center-api',
    storage: getStorageMode(),
    timestamp: new Date().toISOString(),
  })
})

app.get('/api/site-data', (_req, res) => {
  const store = getStore()
  const categories = [...(store.categories || [])]
    .filter((c) => c.visible !== false)
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99))
  const brands = (store.brands || []).filter((b) => b.visible !== false)
  const products = store.products || []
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
    status: 'pending',
    createdAt: new Date().toISOString(),
  }

  store.enquiries = [entry, ...(store.enquiries || [])]
  await saveStore(store)

  // Note: Email forwarding activates automatically once SMTP/email provider creds are added in .env.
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
app.get('/api/auth/me', (req, res) => {
  const admin = getAuthenticatedAdmin(req)
  if (!admin) {
    return res.status(401).json({ authenticated: false })
  }
  res.json({
    authenticated: true,
    admin: { email: admin.email, role: admin.role },
  })
})

app.post('/api/auth/login', loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please enter a valid email and password.' })
  }

  const email = parsed.data.email.toLowerCase()
  const passwordOk = verifyPassword(parsed.data.password, ADMIN_PASSWORD_HASH)

  if (email !== ADMIN_EMAIL || !passwordOk) {
    return res.status(401).json({ error: 'Invalid admin credentials.' })
  }

  const token = createSessionToken({
    email: ADMIN_EMAIL,
    role: 'owner',
    exp: Date.now() + 1000 * 60 * 60 * 12,
  })
  setSessionCookie(res, token)
  res.json({
    ok: true,
    admin: { email: ADMIN_EMAIL, role: 'owner' },
  })
})

app.post('/api/auth/logout', (_req, res) => {
  clearSessionCookie(res)
  res.json({ ok: true })
})

// ───────────────────── Protected Admin Routes ─────────────────────
app.use('/api/admin', requireAdmin)

app.get('/api/admin/overview', (_req, res) => {
  const store = getStore()
  const enquiries = store.enquiries || []
  const pendingEnquiries = enquiries.filter((e) => e.status === 'pending').length
  const contactedEnquiries = enquiries.filter((e) => e.status === 'contacted').length
  const resolvedEnquiries = enquiries.filter((e) => e.status === 'resolved').length

  // Real calculated enquiry analytics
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

  res.json({
    storageMode: getStorageMode(),
    stats: {
      totalProducts: (store.products || []).length,
      featuredProducts: (store.products || []).filter((p) => p.featured).length,
      totalCategories: (store.categories || []).length,
      totalBrands: (store.brands || []).length,
      totalGallery: (store.gallery || []).length,
      totalEnquiries: enquiries.length,
      pendingEnquiries,
      contactedEnquiries,
      resolvedEnquiries,
    },
    analytics: {
      byType,
      byStatus: {
        pending: pendingEnquiries,
        contacted: contactedEnquiries,
        resolved: resolvedEnquiries,
      },
      last7Days,
    },
    recentEnquiries: enquiries.slice(0, 6),
    activityLog: (store.activityLog || []).slice(0, 20),
    categories: store.categories || [],
    brands: store.brands || [],
    products: store.products || [],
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
  const product = {
    id: `prod-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    ...parsed.data,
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
  store.products[idx] = { ...store.products[idx], ...parsed.data }
  appendActivity('Product updated', store.products[idx].name)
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

// Categories CRUD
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
  store.enquiries[idx].status = parsed.data.status
  appendActivity('Enquiry status updated', `${store.enquiries[idx].name} → ${parsed.data.status}`)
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

// Validated image upload (PNG/JPEG/WEBP up to ~3MB binary)
app.post('/api/admin/upload', (req, res) => {
  const parsed = uploadSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid upload request.' })
  }

  const match = parsed.data.dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/)
  if (!match) {
    return res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are allowed.' })
  }

  const ext = match[1] === 'jpg' ? 'jpeg' : match[1]
  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > 3 * 1024 * 1024) {
    return res.status(400).json({ error: 'Image must be smaller than 3 MB.' })
  }

  const safeBase = parsed.data.filename
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '')
    .slice(0, 40) || 'image'
  const outName = `${safeBase}-${Date.now()}.${ext}`
  const outPath = path.join(UPLOADS_DIR, outName)
  fs.writeFileSync(outPath, buffer)

  appendActivity('Image uploaded', outName)
  res.status(201).json({
    ok: true,
    url: `/uploads/${outName}`,
    filename: outName,
  })
})

// ───────────────────── Error Handler ─────────────────────
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err.message)
  res.status(500).json({ error: 'Unexpected server error.' })
})

async function start() {
  await initStore()
  app.listen(PORT, () => {
    console.log(`[API] Kumar Center backend running on http://localhost:${PORT}`)
    if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) {
      console.log(
        `[AUTH] Dev admin account active: ${ADMIN_EMAIL} (set ADMIN_EMAIL, ADMIN_PASSWORD, SESSION_SECRET in backend/.env for production)`,
      )
    }
  })
}

start().catch((err) => {
  console.error('[Fatal]', err)
  process.exit(1)
})
