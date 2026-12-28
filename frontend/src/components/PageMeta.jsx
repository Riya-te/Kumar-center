import { useEffect } from 'react'

function upsertMeta(selector, attrs) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = document.createElement('meta')
    Object.entries(attrs).forEach(([k, v]) => {
      if (k !== 'content') el.setAttribute(k, v)
    })
    document.head.appendChild(el)
  }
  el.setAttribute('content', attrs.content)
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]')
  if (!link) {
    link = document.createElement('link')
    link.setAttribute('rel', 'canonical')
    document.head.appendChild(link)
  }
  link.setAttribute('href', href)
}

/**
 * Sets unique per-route title, meta description, canonical URL, and Open Graph
 * tags without adding external dependencies or setting noindex on public pages.
 */
export default function PageMeta({
  title,
  description,
  path = '/',
  image = '/og-logo.png',
  type = 'website',
}) {
  useEffect(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://kumarcenter.in'
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    const canonicalUrl = `${origin}${normalizedPath}`
    const ogImage = image.startsWith('http') ? image : `${origin}${image}`

    document.title = title
    upsertMeta('meta[name="description"]', { name: 'description', content: description })
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: type })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title })
    upsertMeta('meta[property="og:description"]', {
      property: 'og:description',
      content: description,
    })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: canonicalUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: ogImage })
    upsertCanonical(canonicalUrl)
  }, [title, description, path, image, type])

  return null
}
