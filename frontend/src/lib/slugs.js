export function slugifyText(value) {
  return String(value || 'product')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'product'
}

/**
 * Generates a readable, unique, crawlable URL slug for a product while encoding
 * its stable ID suffix so direct URL opens always resolve uniquely without
 * needing extra database columns or duplicate records.
 */
export function getProductSlug(product) {
  if (!product) return ''
  if (product.slug && String(product.slug).trim()) {
    return String(product.slug).trim()
  }
  const base = slugifyText(product.name)
  const idPart = String(product.id || '').trim()
  return idPart ? `${base}--${idPart}` : base
}

export function getProductUrl(product) {
  return `/products/${encodeURIComponent(getProductSlug(product))}`
}

export function findProductBySlug(products, rawSlug) {
  if (!Array.isArray(products) || !rawSlug) return null
  const decoded = decodeURIComponent(rawSlug).trim()
  // Exact custom slug or raw id match first
  const exact = products.find(
    (p) => p.slug === decoded || p.id === decoded || getProductSlug(p) === decoded,
  )
  if (exact) return exact

  // Fallback match on the id portion after `--`
  const sepIdx = decoded.lastIndexOf('--')
  if (sepIdx !== -1) {
    const idPart = decoded.slice(sepIdx + 2)
    const byId = products.find((p) => p.id === idPart)
    if (byId) return byId
  }

  // Fallback match on slugified product name
  const normalized = slugifyText(decoded)
  return products.find((p) => slugifyText(p.name) === normalized) || null
}
