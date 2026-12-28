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
const MONGO_CONNECT_OPTS = {
  serverSelectionTimeoutMS: 15_000,
  connectTimeoutMS: 15_000,
  socketTimeoutMS: 45_000,
  heartbeatFrequencyMS: 10_000,
  maxPoolSize: 10,
  retryWrites: true,
  retryReads: true,
  family: 4,
}
const RETRY_DELAY_MS = 15_000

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
  { timestamps: true },
)

const StateModel =
  mongoose.models.AppState || mongoose.model('AppState', StateSchema)

let mode = 'file' // 'mongo' | 'mongo_unavailable' | 'file'
let mongoConfigured = false
let lastDbError = null
let cache = null
let listenersRegistered = false
let reconnectTimer = null
let reconnectInFlight = false
let configuredUri = ''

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

function isMongoReady() {
  return mongoConfigured && mode === 'mongo' && mongoose.connection.readyState === 1
}

function isMongoConfigured() {
  return mongoConfigured
}

function getLastDbError() {
  return lastDbError
}

function assertDatabaseReady() {
  if (!mongoConfigured) return
  if (mongoose.connection.readyState !== 1 || mode !== 'mongo') {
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
    /not connected|buffering timed out|server selection|ECONNRESET|ECONNREFUSED|ETIMEDOUT|TLSV1_ALERT/i.test(
      msg,
    )
  )
}

async function hydrateFromMongo() {
  const doc = await StateModel.findOne({ key: STATE_KEY }).lean()
  if (doc && doc.payload) {
    cache = doc.payload
  } else {
    cache = getDefaultStore()
    await StateModel.create({ key: STATE_KEY, payload: cache })
  }
}

function registerConnectionListeners() {
  if (listenersRegistered) return
  listenersRegistered = true

  mongoose.connection.on('connected', () => {
    mode = 'mongo'
    lastDbError = null
    console.log(
      `[DB] MongoDB connected (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
    )
  })

  mongoose.connection.on('reconnected', async () => {
    mode = 'mongo'
    lastDbError = null
    console.log('[DB] MongoDB reconnected. Refreshing state cache from database...')
    try {
      await hydrateFromMongo()
    } catch (err) {
      lastDbError = sanitizeErrorMessage(err)
      console.error('[DB] Failed to refresh state after reconnect:', lastDbError)
    }
  })

  mongoose.connection.on('disconnected', () => {
    if (mongoConfigured) {
      mode = 'mongo_unavailable'
      console.warn('[DB] MongoDB disconnected. Local JSON fallback is disabled.')
      scheduleReconnect()
    }
  })

  mongoose.connection.on('error', (err) => {
    lastDbError = sanitizeErrorMessage(err)
    console.error('[DB] MongoDB error:', lastDbError)
  })
}

function clearReconnectTimer() {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
}

function scheduleReconnect() {
  if (!mongoConfigured || !configuredUri || reconnectTimer || reconnectInFlight) return
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) return

  reconnectTimer = setTimeout(async () => {
    reconnectTimer = null
    if (!mongoConfigured || mongoose.connection.readyState === 1 || reconnectInFlight) return
    reconnectInFlight = true
    try {
      await mongoose.connect(configuredUri, MONGO_CONNECT_OPTS)
      await hydrateFromMongo()
      mode = 'mongo'
      lastDbError = null
      console.log(
        `[DB] Background reconnect succeeded (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
      )
    } catch (err) {
      lastDbError = sanitizeErrorMessage(err)
      const hint = getAtlasDiagnosticHint(err)
      console.warn(
        `[DB] Background MongoDB reconnect failed: ${lastDbError}${hint ? ` | ${hint}` : ''} Retrying in ${RETRY_DELAY_MS / 1000}s.`,
      )
      scheduleReconnect()
    } finally {
      reconnectInFlight = false
    }
  }, RETRY_DELAY_MS)
  reconnectTimer.unref?.()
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
    registerConnectionListeners()

    try {
      await connectMongoWithRetry(mongoUri, strict ? 2 : 2)
      await hydrateFromMongo()
      mode = 'mongo'
      lastDbError = null
      console.log(
        `[DB] Connected to MongoDB successfully (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
      )
      return { mode }
    } catch (err) {
      mode = 'mongo_unavailable'
      lastDbError = sanitizeErrorMessage(err)
      const hint = getAtlasDiagnosticHint(err)
      console.error(`[DB] MongoDB connection failed: ${lastDbError}`)
      if (hint) console.error(`[DB] ${hint}`)
      console.error(
        '[DB] Refusing to fall back to local JSON store while MONGODB_URI is configured. Admin authentication and writes will return 503 until MongoDB reconnects.',
      )

      if (strict || isProd) {
        throw new DatabaseUnavailableError(
          `MongoDB connection failed: ${lastDbError}${hint ? ` ${hint}` : ''}`,
          err,
        )
      }

      // Keep running in development with explicit unavailable state and retry in background
      scheduleReconnect()
      return { mode, error: lastDbError }
    }
  }

  // Never silently use ephemeral JSON storage in production.
  if (isProd) {
    throw new DatabaseUnavailableError(
      'MONGODB_URI is required in production. Refusing to start with local JSON storage.',
    )
  }

  mongoConfigured = false
  mode = 'file'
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

  console.log(`[DB] MONGODB_URI not set; using local persistent JSON store at ${STORE_FILE}`)
  return { mode }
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
 *
 * Throws DatabaseUnavailableError (HTTP 503) if MongoDB is configured and
 * unreachable so authentication NEVER silently uses stale or local JSON data.
 */
async function reloadAuthState() {
  if (mongoConfigured) {
    assertDatabaseReady()
    try {
      const current = getStore()
      const doc = await StateModel.findOne(
        { key: STATE_KEY },
        { 'payload.adminAuth': 1, 'payload.sessions': 1 },
      ).lean()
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
      lastDbError = sanitizeErrorMessage(err)
      mode = 'mongo_unavailable'
      scheduleReconnect()
      throw new DatabaseUnavailableError(
        'Database is currently unavailable. Cannot verify admin authentication right now.',
        err,
      )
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
      if (isConnectionError(err)) {
        lastDbError = sanitizeErrorMessage(err)
        mode = 'mongo_unavailable'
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

function getStorageMode() {
  return mode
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

async function closeStore() {
  clearReconnectTimer()
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect().catch(() => {})
  }
}

module.exports = {
  DatabaseUnavailableError,
  initStore,
  getStore,
  reloadAuthState,
  saveStore,
  getStorageMode,
  isMongoConfigured,
  isMongoReady,
  getLastDbError,
  assertDatabaseReady,
  appendActivity,
  closeStore,
  sanitizeErrorMessage,
}
