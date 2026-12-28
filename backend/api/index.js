const {
  app,
  ensureStoreReady,
  assertProductionOriginsConfigured,
} = require('../src/server')

/**
 * Vercel Serverless Function entrypoint wrapping the existing Express app.
 * Reuses the cached MongoDB Atlas connection across warm invocations and
 * initializes it safely on cold starts before routing any request.
 */
module.exports = async (req, res) => {
  try {
    assertProductionOriginsConfigured()
  } catch (err) {
    console.error('[Serverless Config Error]', err.message)
    return res.status(500).json({
      error: 'Server configuration error. Please contact the site administrator.',
    })
  }

  try {
    await ensureStoreReady({ strict: true })
  } catch (err) {
    console.error('[Serverless DB Init Error]', err.message)
    // Always let /api/health report structured 503 status through Express.
    if (!String(req.url || '').startsWith('/api/health')) {
      return res.status(503).json({
        error: 'Database is currently unavailable. Please try again shortly.',
        code: 'DB_UNAVAILABLE',
      })
    }
  }

  return app(req, res)
}
