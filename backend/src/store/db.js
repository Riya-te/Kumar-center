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

// Optional Mongoose single-document store when MONGODB_URI is provided.
const StateSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'kumar-center-state' },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
)

const StateModel =
  mongoose.models.AppState || mongoose.model('AppState', StateSchema)

let mode = 'file' // 'mongo' | 'file'
let cache = null

async function initStore() {
  const mongoUri = (process.env.MONGODB_URI || '').trim()

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
      mode = 'mongo'
      const doc = await StateModel.findOne({ key: 'kumar-center-state' }).lean()
      if (doc && doc.payload) {
        cache = doc.payload
      } else {
        cache = getDefaultStore()
        await StateModel.create({ key: 'kumar-center-state', payload: cache })
      }
      console.log(
        `[DB] Connected to MongoDB successfully (database: ${mongoose.connection.name}, collection: ${StateModel.collection.name}).`,
      )
      return { mode }
    } catch (err) {
      console.warn(
        '[DB] MongoDB connection unavailable, falling back to local JSON store:',
        err.message,
      )
    }
  }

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

  console.log(`[DB] Using local persistent JSON store at ${STORE_FILE}`)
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
 * MongoDB or the JSON file so CLI provisioning, credential rotation, and session
 * revocation performed in another process take effect immediately without
 * overwriting products, categories, brands, gallery, settings, or enquiries.
 */
async function reloadAuthState() {
  const current = getStore()
  if (mode === 'mongo') {
    const doc = await StateModel.findOne(
      { key: 'kumar-center-state' },
      { 'payload.adminAuth': 1, 'payload.sessions': 1 },
    ).lean()
    if (doc?.payload) {
      current.adminAuth = doc.payload.adminAuth ?? null
      current.sessions = Array.isArray(doc.payload.sessions) ? doc.payload.sessions : []
    }
    return current
  }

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
  cache = nextStore
  if (mode === 'mongo') {
    await StateModel.findOneAndUpdate(
      { key: 'kumar-center-state' },
      { payload: cache },
      { upsert: true, new: true },
    )
    return
  }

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

module.exports = {
  initStore,
  getStore,
  reloadAuthState,
  saveStore,
  getStorageMode,
  appendActivity,
}
