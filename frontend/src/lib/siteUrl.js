/**
 * Resolves the canonical public website URL used for the Share QR code,
 * displayed link, Copy button, and native Share sheet.
 *
 * Uses `VITE_PUBLIC_SITE_URL` when configured and valid (e.g. a LAN IP URL in
 * `.env.local` for mobile Wi-Fi testing, or the deployed HTTPS domain in
 * production), avoiding hardcoded local IP addresses in source code.
 */
export function resolvePublicSiteUrl(
  configuredUrl = import.meta.env?.VITE_PUBLIC_SITE_URL,
  fallbackOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://kumarcenter.in',
) {
  const raw = String(configuredUrl ?? '').trim()
  if (raw) {
    try {
      const parsed = new URL(raw)
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        const cleanPath = parsed.pathname.replace(/\/+$/, '')
        return `${parsed.origin}${cleanPath}`
      }
    } catch {
      // Fall back safely if env value is malformed
    }
  }
  return String(fallbackOrigin || 'https://kumarcenter.in').replace(/\/+$/, '')
}
