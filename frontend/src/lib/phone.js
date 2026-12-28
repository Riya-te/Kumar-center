const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const SHOP_OPEN_HOUR_IST = 7 // 7:00 AM IST (inclusive)
export const SHOP_CLOSE_HOUR_IST = 20 // 8:00 PM IST (exclusive)
export const CALL_HOURS_MESSAGE = 'Calls available from 7:00 AM to 8:00 PM.'
export const ENQUIRY_EMAIL_SUBJECT = 'Kumar Center - Response to Your Enquiry'

const IST_TIME_FORMATTER = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/**
 * Returns whether customer phone calls are currently allowed according to
 * Kumar Center's shop hours (7:00 AM – 8:00 PM IST, Asia/Kolkata),
 * independent of the browser's local timezone.
 *
 * Boundaries:
 *  - 6:59 AM IST → open: false
 *  - 7:00 AM IST → open: true
 *  - 7:59 PM IST → open: true
 *  - 8:00 PM IST → open: false
 */
export function isCallWindowOpenIST(now = new Date()) {
  const date = now instanceof Date ? now : new Date(now)
  const parts = IST_TIME_FORMATTER.formatToParts(date)
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? '0')
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0')
  const normalizedHour = hour === 24 ? 0 : hour
  const totalMinutes = normalizedHour * 60 + minute
  const openMinutes = SHOP_OPEN_HOUR_IST * 60
  const closeMinutes = SHOP_CLOSE_HOUR_IST * 60
  const open = totalMinutes >= openMinutes && totalMinutes < closeMinutes

  return {
    open,
    hour: normalizedHour,
    minute,
    totalMinutes,
    message: open ? '' : CALL_HOURS_MESSAGE,
  }
}

/**
 * Normalizes an Indian mobile phone number into E.164 (`+91XXXXXXXXXX`),
 * WhatsApp digits (`91XXXXXXXXXX`), 10-digit local format, and readable display.
 *
 * Handles spaces, hyphens, parentheses, leading zeros, `+91`, `0091`, and
 * accidental duplicate `91` country codes (e.g. `+91 91 98765-43210`).
 */
export function normalizeIndianPhone(rawPhone) {
  const raw = String(rawPhone ?? '').trim()
  if (!raw) {
    return { valid: false, raw: '', reason: 'No phone number provided.' }
  }

  // Reject numbers containing unexpected letters
  if (/[a-zA-Z]/.test(raw)) {
    return { valid: false, raw, reason: 'Phone number contains invalid characters.' }
  }

  let digits = raw.replace(/\D/g, '')
  if (!digits) {
    return { valid: false, raw, reason: 'No valid digits found in phone number.' }
  }

  // Remove international dialing prefix `00` (e.g. 0091...)
  if (digits.startsWith('00')) {
    digits = digits.slice(2)
  }

  // Remove duplicate Indian country code prefixes (`9191...`) when length > 10
  while (digits.length > 10 && digits.startsWith('91')) {
    digits = digits.slice(2)
  }

  // Remove single trunk leading zero before a 10-digit mobile number (e.g. 09876543210)
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1)
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      valid: false,
      raw,
      reason: 'Not a valid 10-digit Indian mobile number.',
    }
  }

  return {
    valid: true,
    raw,
    digits10: digits,
    e164: `+91${digits}`,
    waDigits: `91${digits}`,
    display: `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`,
  }
}

export function isValidCustomerEmail(email) {
  return EMAIL_RE.test(String(email ?? '').trim())
}

/**
 * Builds the personalized free reply message for Kumar Center customer enquiries
 * (used for WhatsApp and Email).
 */
export function buildCustomerEnquiryReplyMessage(enquiry) {
  const name = String(enquiry?.name || 'Customer').trim()
  const product = String(enquiry?.productOrCategory || '').trim()
  const quantity = String(enquiry?.quantity || '').trim()

  let detail = 'your enquiry'
  if (product && quantity) {
    detail = `your enquiry for ${product}, quantity ${quantity}`
  } else if (product) {
    detail = `your enquiry for ${product}`
  } else if (quantity) {
    detail = `your enquiry (quantity ${quantity})`
  }

  return `Hello ${name}, thank you for contacting Kumar Center. We received ${detail}. Please contact us for availability and pricing. Kumar Center, Getalsud Bazar, Angara, Ranchi.`
}

export function buildWhatsAppReplyUrl(rawPhone, message) {
  const norm = normalizeIndianPhone(rawPhone)
  if (!norm.valid) return null
  return `https://wa.me/${norm.waDigits}?text=${encodeURIComponent(String(message || ''))}`
}

export function buildTelUrl(rawPhone) {
  const norm = normalizeIndianPhone(rawPhone)
  if (!norm.valid) return null
  return `tel:${norm.e164}`
}

export function buildCustomerEmailBody(enquiry) {
  const name = String(enquiry?.name || 'Customer').trim()
  const product = String(enquiry?.productOrCategory || '').trim()
  const quantity = String(enquiry?.quantity || '').trim()
  const originalMessage = String(enquiry?.message || '').trim()

  const lines = [
    `Hello ${name},`,
    '',
    'Thank you for contacting Kumar Center. We have received your enquiry and are happy to assist you.',
  ]
  if (product || quantity || originalMessage) {
    lines.push('', 'Enquiry Details:')
    if (product) lines.push(`- Product / Category: ${product}`)
    if (quantity) lines.push(`- Quantity: ${quantity}`)
    if (originalMessage) lines.push(`- Message: ${originalMessage}`)
  }
  lines.push(
    '',
    'Please reply to this email or contact us on WhatsApp / phone during shop hours (7:00 AM – 8:00 PM IST) for current availability and pricing.',
    '',
    'Warm regards,',
    'Kumar Center',
    'Getalsud Bazar, Angara, Ranchi, Jharkhand – 835103',
    'Phone / WhatsApp: +91 62067 72179',
  )
  return lines.join('\n')
}

export function buildMailtoUrl(email, subject, body) {
  const clean = String(email ?? '').trim()
  if (!isValidCustomerEmail(clean)) return null
  return `mailto:${encodeURIComponent(clean)}?subject=${encodeURIComponent(
    String(subject || ENQUIRY_EMAIL_SUBJECT),
  )}&body=${encodeURIComponent(String(body || ''))}`
}

export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent || '')
}

export async function copyTextSafely(text) {
  const value = String(text ?? '')
  if (!value) return false
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const el = document.createElement('textarea')
    el.value = value
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.left = '-9999px'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  } catch {
    return false
  }
}
