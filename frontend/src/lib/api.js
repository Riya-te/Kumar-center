export const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '')
  .trim()
  .replace(/\/+$/, '')

export function resolveApiUrl(path) {
  const raw = String(path || '')
  if (!API_BASE_URL || /^https?:\/\//i.test(raw)) return raw
  return `${API_BASE_URL}${raw.startsWith('/') ? raw : `/${raw}`}`
}

export function resolveAssetUrl(url) {
  const raw = String(url || '').trim()
  if (!raw) return ''
  if (raw.startsWith('/uploads/') && API_BASE_URL) {
    return `${API_BASE_URL}${raw}`
  }
  return raw
}

// CSRF token is kept strictly in JS memory (never localStorage or sessionStorage).
let csrfTokenMemory = ''

export function setCsrfToken(token) {
  csrfTokenMemory = typeof token === 'string' ? token : ''
}

export function clearCsrfToken() {
  csrfTokenMemory = ''
}

async function request(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase()
  const isMutation = method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS'
  const headers = {
    'Content-Type': 'application/json',
    ...(isMutation && csrfTokenMemory ? { 'X-CSRF-Token': csrfTokenMemory } : {}),
    ...(options.headers || {}),
  }

  const res = await fetch(resolveApiUrl(url), {
    credentials: 'include',
    ...options,
    headers,
  })
  const contentType = res.headers.get('content-type') || ''
  const data = contentType.includes('application/json') ? await res.json() : null
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  getSiteData: () => request('/api/site-data'),
  submitEnquiry: (payload) =>
    request('/api/enquiries', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin auth
  checkAuth: async () => {
    const data = await request('/api/auth/me')
    if (data?.csrfToken) setCsrfToken(data.csrfToken)
    return data
  },
  login: async (credentials) => {
    const data = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    })
    if (data?.csrfToken) setCsrfToken(data.csrfToken)
    return data
  },
  logout: async () => {
    try {
      return await request('/api/auth/logout', { method: 'POST' })
    } finally {
      clearCsrfToken()
    }
  },
  changePassword: async (payload) => {
    const data = await request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    if (data?.csrfToken) setCsrfToken(data.csrfToken)
    return data
  },

  // Admin overview & CRUD
  getAdminOverview: () => request('/api/admin/overview'),
  createProduct: (payload) =>
    request('/api/admin/products', { method: 'POST', body: JSON.stringify(payload) }),
  updateProduct: (id, payload) =>
    request(`/api/admin/products/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  quickUpdateProduct: (id, payload) =>
    request(`/api/admin/products/${id}/quick`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  deleteProduct: (id) =>
    request(`/api/admin/products/${id}`, { method: 'DELETE' }),

  createCategory: (payload) =>
    request('/api/admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    request(`/api/admin/categories/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteCategory: (id) =>
    request(`/api/admin/categories/${id}`, { method: 'DELETE' }),

  createBrand: (payload) =>
    request('/api/admin/brands', { method: 'POST', body: JSON.stringify(payload) }),
  updateBrand: (id, payload) =>
    request(`/api/admin/brands/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBrand: (id) =>
    request(`/api/admin/brands/${id}`, { method: 'DELETE' }),

  createGallery: (payload) =>
    request('/api/admin/gallery', { method: 'POST', body: JSON.stringify(payload) }),
  updateGallery: (id, payload) =>
    request(`/api/admin/gallery/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteGallery: (id) =>
    request(`/api/admin/gallery/${id}`, { method: 'DELETE' }),

  updateEnquiryStatus: (id, status) =>
    request(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteEnquiry: (id) =>
    request(`/api/admin/enquiries/${id}`, { method: 'DELETE' }),

  updateSettings: (payload) =>
    request('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }),

  uploadImage: (filename, dataUrl) =>
    request('/api/admin/upload', {
      method: 'POST',
      body: JSON.stringify({ filename, dataUrl }),
    }),

  importImage: (url, filename = 'imported-product') =>
    request('/api/admin/import-image', {
      method: 'POST',
      body: JSON.stringify({ url, filename }),
    }),
}

export function buildWhatsAppLink(phoneDigits, message) {
  const digits = String(phoneDigits || '916206772179').replace(/\D/g, '')
  const formatted = digits.length === 10 ? `91${digits}` : digits
  return `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`
}

export function buildMapsUrl(query) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query || 'Getalsud Bazar, Angara, Ranchi, Jharkhand 835103',
  )}`
}

export function normalizeAvailability(value) {
  const raw = String(value || '').trim().toLowerCase().replace(/[\s-]+/g, '_')
  if (raw === 'in_stock' || raw === 'instock' || raw === 'available') return 'in_stock'
  if (raw === 'out_of_stock' || raw === 'outofstock' || raw === 'unavailable') return 'out_of_stock'
  return 'confirm'
}

export function formatProductPrice(product, lang = 'en') {
  if (product?.priceType === 'fixed' && Number(product.price) > 0) {
    return `₹${Number(product.price).toLocaleString('en-IN')}`
  }
  return lang === 'hi' ? 'पूछताछ पर मूल्य' : 'Price on Request'
}
