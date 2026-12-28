const {
  app,
  ensureStoreReady,
  assertProductionOriginsConfigured,
} = require('../src/server')
const { getDatabaseStatus, sanitizeErrorMessage } = require('../src/store/db')

// Hard deadline well below Vercel's function timeout so routes ALWAYS return
// a structured JSON 503 instead of hanging until 504 FUNCTION_INVOCATION_TIMEOUT.
const DB_INIT_DEADLINE_MS = 8_000

/**
 * Writes a JSON response using pure Node http.ServerResponse methods so it
 * works both before Express runs (raw Vercel req/res) and in local tests.
 */
function sendJson(res, statusCode, payload) {
  if (res.headersSent) return
  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(payload))
}

function withDeadline(promise, ms) {
  let timer = null
  const timeout = new Promise((_resolve, reject) => {
    timer = setTimeout(() => {
      const err = new Error(
        `MongoDB initialization timed out after ${ms}ms. Check Atlas Network Access (allow 0.0.0.0/0 for Vercel), MONGODB_URI, and cluster status.`,
      )
      err.code = 'DB_INIT_TIMEOUT'
      reject(err)
    }, ms)
    timer.unref?.()
  })
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer)
  })
}

/**
 * Vercel Serverless Function entrypoint wrapping the existing Express app.
 * Reuses the cached MongoDB Atlas connection across warm invocations and
 * fails fast with structured 503 JSON if Atlas is unreachable.
 */
module.exports = async (req, res) => {
  try {
    assertProductionOriginsConfigured()
  } catch (err) {
    console.error('[Serverless Config Error]', err.message)
    return sendJson(res, 500, {
      error: 'Server configuration error. Please contact the site administrator.',
    })
  }

  let initFailure = null
  try {
    await withDeadline(ensureStoreReady({ strict: true }), DB_INIT_DEADLINE_MS)
  } catch (err) {
    initFailure = sanitizeErrorMessage(err)
    console.error('[Serverless DB Init Error]', initFailure)
  }

  if (initFailure) {
    const dbStatus = getDatabaseStatus()
    return sendJson(res, 503, {
      ok: false,
      service: 'kumar-center-api',
      storage: dbStatus.storage,
      mongoConfigured: dbStatus.mongoConfigured,
      mongoConnected: dbStatus.mongoConnected,
      hydrated: dbStatus.hydrated,
      readyState: dbStatus.readyState,
      code: 'DB_UNAVAILABLE',
      error: 'Database is currently unavailable. Please try again shortly.',
      lastError: dbStatus.lastError || initFailure,
      timestamp: new Date().toISOString(),
    })
  }

  return app(req, res)
}
