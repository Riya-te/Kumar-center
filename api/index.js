/**
 * Root Vercel Serverless Function entrypoint for the single-project deployment.
 * Delegates all `/api/*` and `/uploads/*` requests to the existing Express
 * serverless handler in `backend/api/index.js`.
 */
module.exports = require('../backend/api/index.js')
