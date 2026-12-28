const fs = require('fs')
const path = require('path')
const mongoose = require('mongoose')
const {
  INITIAL_CATEGORIES,
  INITIAL_BRANDS,
  INITIAL_PRODUCTS,
  INITIAL_GALLERY,
  INITIAL_SETTINGS,
} = require('../data/seed')

const DATA_DIR = path.join(__dirname, '..', '..', 'data')
const STORE_FILE = path.join(DATA_DIR, 'store.json')
const STATE_KEY = 'kumar-center-state'
const IS_VERCEL = Boolean(process.env.VERCEL)
const QUERY_MAX_TIME_MS = IS_VERCEL ? 5_000 : 15_000
const MONGO_CONNECT_OPTS = {
  // Serverless must fail fast well inside Vercel's invocation window (never 15s x 2 = 31s!).
  serverSelectionTimeoutMS: IS_VERCEL ? 5_000 : 15_000,
  connectTimeoutMS: IS_VERCEL ? 5_000 : 15_000,
  socketTimeoutMS: IS_VERCEL ? 15_000 : 45_000,
  heartbeatFrequencyMS: 10_000,
  maxPoolSize: IS_VERCEL ? 5 : 10,
  minPoolSize: 0,
  maxIdleTimeMS: 30_000,
  retryWrites: true,
  retryReads: true,
  family: 4,
}
const RETRY_DELAY_MS = 10_000

// Disable Mongoose query buffering globally so disconnected states fail fast
// with an accurate DB_UNAVAILABLE error instead of hanging for 10s.
mongoose.set('bufferCommands', false)

class DatabaseUnavailableError extends Error {
  constructor(
    message = 'Database is currently unavailable. Please check the MongoDB connection and try again.',
    cause = null,
  ) {
    super(message)
    this.name = 'DatabaseUnavailableError'
    this.code = 'DB_UNAVAILABLE'
    this.statusCode = 503
    if (cause) this.cause = cause
  }
}

function getDefaultStore() {
  return {
    categories: INITIAL_CATEGORIES,
    brands: INITIAL_BRANDS,
    products: INITIAL_PRODUCTS,
    gallery: INITIAL_GALLERY,
    settings: INITIAL_SETTINGS,
    enquiries: [],
    activityLog: [],
    adminAuth: null,
    sessions: [],
  }
}

// Single-document Mongoose store for MongoDB deployments.
const StateSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: STATE_KEY },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true, bufferCommands: false },
)

const StateModel =
  mongoose.models.AppState || mongoose.model('AppState', StateSchema)

// Single source of truth for storage state
let mongoConfigured = false
let hydrated = false
let lastDbError = null
let cache = null
let listenersRegistered = false
let initialConnectInProgress = false
let reconnectTimer = null
let reconnectInFlight = false
let configuredUri = ''
let initPromise = null

/**
 * Strips any MongoDB URI or embedded credential substring before logging or
 * returning diagnostics.
 */
function sanitizeErrorMessage(err) {
  const raw = String(err?.message || err || 'Unknown database error')
  return raw
    .replace(/mongodb(\+srv)?:\/\/[^\s"'<>]+/gi, '[REDACTED_MONGODB_URI]')
    .replace(/(password|passwd|pwd)=([^&\s]+)/gi, '$1=[REDACTED]')
}

function getAtlasDiagnosticHint(err) {
  const msg = String(err?.message || '')
  if (
    /ERR_SSL_TLSV1_ALERT_INTERNAL_ERROR|whitelist|IP address|MongooseServerSelectionError|Could not connect to any servers/i.test(
      `${err?.name || ''} ${msg}`,
    )
  ) {
    return 'Hint: Verify your current public IP is allowed in MongoDB Atlas → Network Access (IP Access List) and that outbound port 27017 is open.'
  }
  if (/ECONNREFUSED|ENOTFOUND|querySrv/i.test(msg)) {
    return 'Hint: DNS/SRV lookup failed. Check internet connectivity, DNS resolver, or firewall settings.'
  }
  if (/Authentication failed|bad auth/i.test(msg)) {
    return 'Hint: MongoDB authentication failed. Verify the database user credentials in backend/.env.'
  }
  return ''
}

/**
 * Single source of truth for database readiness across health checks,
 * middleware, authentication, and store writes.
 */
function getDatabaseStatus() {
  if (!mongoConfigured) {
    return {
      storage: 'file',
      ready: true,
      mongoConfigured: false,
      mongoConnected: false,
      hydrated,
      readyState: 0,
      lastError: null,
    }
  }

  const readyState = mongoose.connection.readyState
  const mongoConnected = readyState === 1
  const ready = mongoConnected && hydrated

  return {
    storage: ready ? 'mongo' : 'mongo_unavailable',
    ready,
    mongoConfigured: true,
    mongoConnected,
    hydrated,
    readyState,
    lastError: ready ? null : lastDbError,
  }
}

function isMongoReady() {
  return getDatabaseStatus().ready
}

function isMongoConfigured() {
  return mongoConfigured
}

function getStorageMode() {
  return getDatabaseStatus().storage
}

function getLastDbError() {
  return getDatabaseStatus().lastError
}

function assertDatabaseReady() {
  const status = getDatabaseStatus()
  if (status.mongoConfigured && !status.ready) {
    throw new DatabaseUnavailableError(
      'Database is currently unavailable. Please check the MongoDB Atlas connection and try again shortly.',
    )
  }
}

function isConnectionError(err) {
  if (!err) return false
  const name = String(err.name || '')
  const msg = String(err.message || '')
  return (
    name === 'MongoNetworkError' ||
    name === 'MongoServerSelectionError' ||
    name === 'MongooseServerSelectionError' ||
    name === 'MongoNotConnectedError' ||
    name === 'MongoNetworkTimeoutError' ||
    /not connected|buffering timed out|server selection|ECONNRESET|ECONNREFUSED|ETIMEDOUT|TLSV1_ALERT|Client must be connected/i.test(
      msg,
    )
  )
}

async function hydrateFromMongo() {
  const doc = await StateModel.findOne({ key: STATE_KEY })
    .maxTimeMS(QUERY_MAX_TIME_MS)
    .lean()
  if (doc && doc.payload) {
    cache = doc.payload
  } else {
    cache = getDefaultStore()
    await StateModel.create({ key: STATE_KEY, payload: cache })
  }
  hydrated = true
  lastDbError = null
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
}

/**
 * Schedules a reconnect OR hydration retry whenever MongoDB is configured and
 * not yet fully ready (`readyState !== 1 || !hydrated`).
 *
 * Unlike the old implementation, this NEVER deadlocks when `readyState === 1`
 * but `hydrated === false`.
 */
function scheduleReconnect() {
  // Never run background retry timers inside Vercel serverless functions;
  // fail fast with 503 and let the next incoming request retry cleanly.
  if (IS_VERCEL) return
  if (!mongoConfigured || !configuredUri || initialConnectInProgress) return
  if (reconnectTimer || reconnectInFlight) return
  if (mongoose.connection.readyState === 1 && hydrated) return

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null
    if (!mongoConfigured || reconnectInFlight || initialConnectInProgress) return
    if (mongoose.connection.readyState === 1 && hydrated) return

    reconnectInFlight = true
    try {
      if (mongoose.connection.readyState !== 1) {
        await mongoose.connect(configuredUri, MONGO_CONNECT_OPTS)
      }
      await hydrateFromMongo()
      console.log(
        `[DB] MongoDB ready after recovery (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
      )
    } catch (err) {
      lastDbError = sanitizeErrorMessage(err)
      const hint = getAtlasDiagnosticHint(err)
      console.warn(
        `[DB] Background MongoDB recovery failed: ${lastDbError}${hint ? ` | ${hint}` : ''} Retrying in ${RETRY_DELAY_MS / 1000}s.`,
      )
      scheduleReconnect()
    } finally {
      reconnectInFlight = false
    }
  }, RETRY_DELAY_MS)
  reconnectTimer.unref?.()
}

function registerConnectionListeners() {
  if (listenersRegistered) return
  listenersRegistered = true

  mongoose.connection.on('connected', () => {
    lastDbError = null
    console.log(
      `[DB] MongoDB connected (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
    )
    // If connected externally / recovered while cache wasn't hydrated yet, hydrate now.
    if (mongoConfigured && !initialConnectInProgress && !hydrated && !reconnectInFlight) {
      reconnectInFlight = true
      hydrateFromMongo()
        .then(() => {
          clearReconnectTimer()
          console.log('[DB] State cache hydrated from MongoDB.')
        })
        .catch((err) => {
          lastDbError = sanitizeErrorMessage(err)
          console.error('[DB] Failed to hydrate state after connect:', lastDbError)
          scheduleReconnect()
        })
        .finally(() => {
          reconnectInFlight = false
        })
    }
  })

  mongoose.connection.on('reconnected', () => {
    lastDbError = null
    console.log('[DB] MongoDB reconnected. Refreshing state cache from database...')
    hydrateFromMongo()
      .then(() => {
        clearReconnectTimer()
        console.log('[DB] State cache refreshed after reconnect.')
      })
      .catch((err) => {
        hydrated = false
        lastDbError = sanitizeErrorMessage(err)
        console.error('[DB] Failed to refresh state after reconnect:', lastDbError)
        scheduleReconnect()
      })
  })

  mongoose.connection.on('disconnected', () => {
    if (!mongoConfigured) return
    hydrated = false
    if (!initialConnectInProgress) {
      console.warn('[DB] MongoDB disconnected. Local JSON fallback is disabled.')
      scheduleReconnect()
    }
  })

  mongoose.connection.on('error', (err) => {
    lastDbError = sanitizeErrorMessage(err)
    console.error('[DB] MongoDB error:', lastDbError)
  })
}

async function connectMongoWithRetry(mongoUri, attempts = 2) {
  let lastErr = null
  for (let i = 1; i <= attempts; i++) {
    try {
      await mongoose.connect(mongoUri, MONGO_CONNECT_OPTS)
      return
    } catch (err) {
      lastErr = err
      const safeMsg = sanitizeErrorMessage(err)
      console.error(`[DB] MongoDB connection attempt ${i}/${attempts} failed: ${safeMsg}`)
      if (i < attempts) {
        await new Promise((r) => setTimeout(r, 1000 * i))
      }
    }
  }
  throw lastErr
}

async function initStore({ strict = false } = {}) {
  const mongoUri = (process.env.MONGODB_URI || '').trim()
  const isProd = process.env.NODE_ENV === 'production'

  if (mongoUri) {
    mongoConfigured = true
    configuredUri = mongoUri
    hydrated = false
    initialConnectInProgress = true
    registerConnectionListeners()

    try {
      // Single fast attempt on Vercel serverless; 2 retries only for persistent local servers.
      await connectMongoWithRetry(mongoUri, IS_VERCEL ? 1 : 2)
      await hydrateFromMongo()
      clearReconnectTimer()
      console.log(
        `[DB] Connected to MongoDB successfully (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
      )
      return { mode: getStorageMode() }
    } catch (err) {
      hydrated = false
      lastDbError = sanitizeErrorMessage(err)
      const hint = getAtlasDiagnosticHint(err)
      console.error(`[DB] MongoDB connection failed: ${lastDbError}`)
      if (hint) console.error(`[DB] ${hint}`)
      console.error(
        '[DB] Refusing to fall back to local JSON store while MONGODB_URI is configured. Admin authentication and writes will return 503 until MongoDB reconnects.',
      )

      // Clean up half-open/stuck sockets in serverless so the next request retries cleanly.
      if (IS_VERCEL && mongoose.connection.readyState !== 1 && mongoose.connection.readyState !== 0) {
        await mongoose.disconnect().catch(() => {})
      }

      if (strict || isProd) {
        throw new DatabaseUnavailableError(
          `MongoDB connection failed: ${lastDbError}${hint ? ` ${hint}` : ''}`,
          err,
        )
      }

      return { mode: getStorageMode(), error: lastDbError }
    } finally {
      initialConnectInProgress = false
      if (!IS_VERCEL && mongoConfigured && !getDatabaseStatus().ready) {
        scheduleReconnect()
      }
    }
  }

  // Never silently use ephemeral JSON storage in production.
  if (isProd) {
    lastDbError = 'MONGODB_URI is required in production.'
    throw new DatabaseUnavailableError(
      'MONGODB_URI is required in production. Refusing to start with local JSON storage.',
    )
  }

  mongoConfigured = false
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true })
  }

  if (fs.existsSync(STORE_FILE)) {
    try {
      const raw = fs.readFileSync(STORE_FILE, 'utf8')
      cache = { ...getDefaultStore(), ...JSON.parse(raw) }
    } catch {
      cache = getDefaultStore()
      fs.writeFileSync(STORE_FILE, JSON.stringify(cache, null, 2), 'utf8')
    }
  } else {
    cache = getDefaultStore()
    fs.writeFileSync(STORE_FILE, JSON.stringify(cache, null, 2), 'utf8')
  }
  hydrated = true

  console.log(`[DB] MONGODB_URI not set; using local persistent JSON store at ${STORE_FILE}`)
  return { mode: getStorageMode() }
}

function getStore() {
  if (!cache) {
    cache = getDefaultStore()
  }
  return cache
}

/**
 * Reloads only authentication state (`adminAuth` and `sessions`) directly from
 * MongoDB or the local JSON file (only when MONGODB_URI is unset) so CLI
 * provisioning, credential rotation, and session revocation take effect
 * immediately without overwriting catalog or enquiry data.
 */
async function reloadAuthState() {
  if (mongoConfigured) {
    assertDatabaseReady()
    try {
      const current = getStore()
      const doc = await StateModel.findOne(
        { key: STATE_KEY },
        { 'payload.adminAuth': 1, 'payload.sessions': 1 },
      )
        .maxTimeMS(QUERY_MAX_TIME_MS)
        .lean()
      if (doc?.payload) {
        current.adminAuth = doc.payload.adminAuth ?? null
        current.sessions = Array.isArray(doc.payload.sessions) ? doc.payload.sessions : []
      } else {
        current.adminAuth = null
        current.sessions = []
      }
      return current
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) throw err
      if (isConnectionError(err) || mongoose.connection.readyState !== 1) {
        lastDbError = sanitizeErrorMessage(err)
        if (mongoose.connection.readyState !== 1) hydrated = false
        scheduleReconnect()
        throw new DatabaseUnavailableError(
          'Database is currently unavailable. Cannot verify admin authentication right now.',
          err,
        )
      }
      throw err
    }
  }

  const current = getStore()
  if (fs.existsSync(STORE_FILE)) {
    try {
      const disk = JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'))
      current.adminAuth = disk.adminAuth ?? null
      current.sessions = Array.isArray(disk.sessions) ? disk.sessions : []
    } catch {
      // Keep existing cache if file is temporarily unavailable
    }
  }
  return current
}

async function saveStore(nextStore) {
  if (mongoConfigured) {
    assertDatabaseReady()
    try {
      await StateModel.findOneAndUpdate(
        { key: STATE_KEY },
        { payload: nextStore },
        { upsert: true, new: true },
      )
      cache = nextStore
      return
    } catch (err) {
      if (err instanceof DatabaseUnavailableError) throw err
      if (isConnectionError(err) || mongoose.connection.readyState !== 1) {
        lastDbError = sanitizeErrorMessage(err)
        if (mongoose.connection.readyState !== 1) hydrated = false
        scheduleReconnect()
        throw new DatabaseUnavailableError(
          'Database connection lost while saving changes. Please retry shortly.',
          err,
        )
      }
      throw err
    }
  }

  cache = nextStore
  const tmpFile = `${STORE_FILE}.tmp`
  fs.writeFileSync(tmpFile, JSON.stringify(cache, null, 2), 'utf8')
  fs.renameSync(tmpFile, STORE_FILE)
}

function appendActivity(action, detail) {
  const store = getStore()
  const entry = {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    detail,
    timestamp: new Date().toISOString(),
  }
  store.activityLog = [entry, ...(store.activityLog || [])].slice(0, 60)
}

async function ensureStoreReady({ strict = true } = {}) {
  const status = getDatabaseStatus()
  if (status.ready && cache) {
    return { mode: status.storage }
  }
  const shared = globalThis.__kcMongoInitPromise || initPromise
  if (shared) {
    return shared
  }
  initPromise = initStore({ strict }).finally(() => {
    initPromise = null
    if (globalThis.__kcMongoInitPromise) {
      globalThis.__kcMongoInitPromise = null
    }
  })
  globalThis.__kcMongoInitPromise = initPromise
  return initPromise
}

async function closeStore() {
  clearReconnectTimer()
  hydrated = false
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect().catch(() => {})
  }
}

module.exports = {
  DatabaseUnavailableError,
  initStore,
  ensureStoreReady,
  getStore,
  reloadAuthState,
  saveStore,
  getDatabaseStatus,
  getStorageMode,
  isMongoConfigured,
  isMongoReady,
  getLastDbError,
  assertDatabaseReady,
  appendActivity,
  closeStore,
  sanitizeErrorMessage,
}
