const crypto = require('crypto')
const dns = require('dns').promises
const fs = require('fs')
const net = require('net')
const path = require('path')
const { verifyImageMagicBytes } = require('./security')

const MAX_IMAGE_BYTES = 3 * 1024 * 1024 // 3 MB strict cap
const FETCH_TIMEOUT_MS = 10_000
const MAX_REDIRECTS = 3

const BLOCKED_SEARCH_PATTERNS = [
  /^https?:\/\/(www\.)?google\.[a-z.]+\/(search|imgres|url)\b/i,
  /^https?:\/\/(www\.)?bing\.com\/images\/search\b/i,
  /^https?:\/\/(www\.)?images\.google\.[a-z.]+\b/i,
  /^https?:\/\/([a-z-]+\.)?pinterest\.[a-z.]+\/pin\b/i,
  /^https?:\/\/(www\.)?yandex\.[a-z.]+\/images\b/i,
  /^https?:\/\/(www\.)?duckduckgo\.com\/\?/i,
]

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  'metadata.google.internal',
  'metadata',
  'kubernetes.default',
  'kubernetes.default.svc',
])

function isPrivateOrReservedIpv4(ip) {
  const parts = ip.split('.').map(Number)
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true
  }
  const [a, b] = parts
  if (a === 0) return true // 0.0.0.0/8
  if (a === 10) return true // 10.0.0.0/8 RFC1918
  if (a === 100 && b >= 64 && b <= 127) return true // 100.64.0.0/10 CGNAT
  if (a === 127) return true // 127.0.0.0/8 Loopback
  if (a === 169 && b === 254) return true // 169.254.0.0/16 Link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true // 172.16.0.0/12 RFC1918
  if (a === 192 && b === 168) return true // 192.168.0.0/16 RFC1918
  if (a === 192 && b === 0 && parts[2] === 2) return true // TEST-NET-1
  if (a === 198 && (b === 18 || b === 19)) return true // Benchmarking
  if (a >= 224) return true // Multicast / reserved
  return false
}

function isPrivateOrReservedIp(ip) {
  const normalized = String(ip || '').toLowerCase().replace(/^\[|\]$/g, '')
  const version = net.isIP(normalized)
  if (version === 4) return isPrivateOrReservedIpv4(normalized)
  if (version === 6) {
    if (normalized === '::1' || normalized === '::') return true
    if (normalized.startsWith('fc') || normalized.startsWith('fd')) return true // Unique local fc00::/7
    if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
      return true // Link-local fe80::/10
    }
    if (normalized.startsWith('::ffff:')) {
      const mapped = normalized.slice(7)
      if (net.isIP(mapped) === 4) return isPrivateOrReservedIpv4(mapped)
      return true
    }
    return false
  }
  return true
}

function assertSafeImageUrl(rawUrl) {
  let parsed
  try {
    parsed = new URL(String(rawUrl || '').trim())
  } catch {
    throw new Error('Please enter a valid image URL starting with https://')
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Only https:// or http:// image URLs are allowed.')
  }

  if (parsed.username || parsed.password) {
    throw new Error('Image URLs must not contain embedded credentials.')
  }

  if (BLOCKED_SEARCH_PATTERNS.some((re) => re.test(parsed.href))) {
    throw new Error(
      'That looks like a search-result webpage, not a direct image URL. Right-click the photo, choose "Copy image address", or upload the file instead.',
    )
  }

  const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (!host || BLOCKED_HOSTNAMES.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('That image host is blocked for security reasons.')
  }

  if (net.isIP(host) && isPrivateOrReservedIp(host)) {
    throw new Error('Private or internal network URLs are not allowed.')
  }

  // Allow standard web ports only
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new Error('Image URLs must use standard HTTP/HTTPS ports.')
  }

  return parsed
}

async function resolveAndAssertPublicHost(hostname) {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (net.isIP(cleanHost)) {
    if (isPrivateOrReservedIp(cleanHost)) {
      throw new Error('Private or internal IP addresses are not allowed.')
    }
    return
  }

  let records
  try {
    records = await dns.lookup(cleanHost, { all: true, verbatim: true })
  } catch {
    throw new Error('Could not resolve the image host domain. Please check the URL.')
  }

  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('Could not resolve the image host domain.')
  }

  for (const rec of records) {
    if (isPrivateOrReservedIp(rec.address)) {
      throw new Error('Image URL resolves to a blocked private/internal IP address.')
    }
  }
}

function detectImageExtensionByMagicBytes(buffer) {
  if (verifyImageMagicBytes(buffer, 'jpeg')) return { ext: 'jpeg', mime: 'image/jpeg' }
  if (verifyImageMagicBytes(buffer, 'png')) return { ext: 'png', mime: 'image/png' }
  if (verifyImageMagicBytes(buffer, 'webp')) return { ext: 'webp', mime: 'image/webp' }
  return null
}

async function fetchImageBufferSafely(rawUrl) {
  let currentUrl = assertSafeImageUrl(rawUrl)

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await resolveAndAssertPublicHost(currentUrl.hostname)

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS)
    let res
    try {
      res = await fetch(currentUrl.href, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'image/webp,image/png,image/jpeg;q=0.9,*/*;q=0.1',
          'User-Agent': 'KumarCenterImageImporter/1.0',
        },
      })
    } catch (err) {
      clearTimeout(timer)
      if (err.name === 'AbortError') {
        throw new Error('Image download timed out. Please try a direct image URL or upload the photo.')
      }
      throw new Error('Could not download the image from that URL. The host may block automated requests.')
    }

    // Handle redirects safely by re-checking every hop against SSRF rules
    if (res.status >= 300 && res.status < 400) {
      clearTimeout(timer)
      const location = res.headers.get('location')
      if (!location) {
        throw new Error('Image URL redirected to an invalid location.')
      }
      if (hop === MAX_REDIRECTS) {
        throw new Error('Image URL redirected too many times.')
      }
      const nextHref = new URL(location, currentUrl.href).href
      currentUrl = assertSafeImageUrl(nextHref)
      continue
    }

    if (!res.ok) {
      clearTimeout(timer)
      throw new Error(`Image host returned HTTP ${res.status}. Please use a working direct image URL or upload the photo.`)
    }

    const declaredLen = Number(res.headers.get('content-length') || '0')
    if (declaredLen > MAX_IMAGE_BYTES) {
      clearTimeout(timer)
      throw new Error('Image is larger than the 3 MB limit.')
    }

    const contentType = String(res.headers.get('content-type') || '').toLowerCase()
    if (contentType && (contentType.includes('text/html') || contentType.includes('image/svg') || contentType.includes('application/json'))) {
      clearTimeout(timer)
      throw new Error(
        'That URL returned a webpage or unsupported format (not JPEG, PNG, or WebP). Copy the direct image address or upload the file.',
      )
    }

    // Read stream incrementally with strict byte cap
    const reader = res.body?.getReader?.()
    if (!reader) {
      clearTimeout(timer)
      throw new Error('Could not read response body from image host.')
    }

    const chunks = []
    let total = 0
    try {
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        total += value.byteLength
        if (total > MAX_IMAGE_BYTES) {
          await reader.cancel()
          throw new Error('Image exceeds the maximum allowed size of 3 MB.')
        }
        chunks.push(Buffer.from(value))
      }
    } finally {
      clearTimeout(timer)
    }

    const buffer = Buffer.concat(chunks, total)
    const detected = detectImageExtensionByMagicBytes(buffer)
    if (!detected) {
      throw new Error(
        'Downloaded content is not a valid JPEG, PNG, or WebP image (file signature mismatch).',
      )
    }

    return { buffer, ext: detected.ext, mime: detected.mime, size: buffer.length }
  }

  throw new Error('Too many redirects while fetching image.')
}

function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET,
  )
}

async function uploadToCloudinary(buffer, mime, safeBase) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim()
  const apiKey = process.env.CLOUDINARY_API_KEY.trim()
  const apiSecret = process.env.CLOUDINARY_API_SECRET.trim()
  const folder = (process.env.CLOUDINARY_FOLDER || 'kumar-center/products').trim()
  const timestamp = Math.floor(Date.now() / 1000)
  const publicId = `${safeBase}-${Date.now()}`

  const toSign = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`
  const signature = crypto.createHash('sha1').update(toSign).digest('hex')

  const form = new FormData()
  form.append('file', `data:${mime};base64,${buffer.toString('base64')}`)
  form.append('api_key', apiKey)
  form.append('timestamp', String(timestamp))
  form.append('folder', folder)
  form.append('public_id', publicId)
  form.append('signature', signature)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
    method: 'POST',
    body: form,
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary image upload failed.')
  }
  return { url: data.secure_url, filename: data.public_id, storage: 'cloudinary' }
}

/**
 * Persists a validated image buffer to Cloudinary when configured (recommended
 * for production/serverless hosts like Vercel), or falls back to local disk
 * inside backend/uploads/ for local development.
 */
async function storeImageBuffer({ buffer, ext, mime, baseName, uploadsDir }) {
  const safeBase =
    String(baseName || 'image')
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, '')
      .slice(0, 40) || 'image'

  if (isCloudinaryConfigured()) {
    return uploadToCloudinary(buffer, mime, safeBase)
  }

  // Vercel serverless filesystem is read-only/ephemeral — require persistent object storage.
  if (process.env.VERCEL) {
    throw new Error(
      'Image uploads in production require Cloudinary configuration (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).',
    )
  }

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true })
  }

  const outName = `${safeBase}-${Date.now()}.${ext}`
  const outPath = path.join(uploadsDir, outName)
  fs.writeFileSync(outPath, buffer)
  return { url: `/uploads/${outName}`, filename: outName, storage: 'local' }
}

module.exports = {
  MAX_IMAGE_BYTES,
  isPrivateOrReservedIp,
  assertSafeImageUrl,
  fetchImageBufferSafely,
  detectImageExtensionByMagicBytes,
  storeImageBuffer,
  isCloudinaryConfigured,
}
