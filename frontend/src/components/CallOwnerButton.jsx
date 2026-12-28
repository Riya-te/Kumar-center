import { Check, Copy, Phone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CALL_HOURS_MESSAGE,
  buildTelUrl,
  copyTextSafely,
  isCallWindowOpenIST,
  isMobileDevice,
  normalizeIndianPhone,
} from '../lib/phone'

const DEFAULT_OWNER_NAME = 'Birendra Kumar'
const DEFAULT_OWNER_PHONE = '6206772179'

/**
 * Reusable public "Call Owner" button restricted strictly to Kumar Center's
 * business hours (7:00 AM inclusive – 8:00 PM exclusive, Asia/Kolkata / IST),
 * independent of the visitor's device timezone.
 *
 * - Mobile during open hours: opens native `tel:+916206772179` dialer.
 * - Desktop during open hours: opens a dialog with the number + Copy Number button.
 * - Outside business hours: disabled with "Calls available from 7:00 AM to 8:00 PM."
 */
export default function CallOwnerButton({
  phone = DEFAULT_OWNER_PHONE,
  ownerName = DEFAULT_OWNER_NAME,
  variant = 'dark', // 'dark' | 'light'
  size = 'md', // 'sm' | 'md'
  showClosedNote = true,
  className = '',
}) {
  const [callWindow, setCallWindow] = useState(() => isCallWindowOpenIST())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  // Recheck Asia/Kolkata calling window every 30s, on focus, and on visibility change
  useEffect(() => {
    const refresh = () => setCallWindow(isCallWindowOpenIST())
    const interval = window.setInterval(refresh, 30_000)
    const onVisibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  // Close desktop dialog cleanly with Escape key
  useEffect(() => {
    if (!dialogOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDialogOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [dialogOpen])

  const normalized = normalizeIndianPhone(phone || DEFAULT_OWNER_PHONE)
  const targetPhone = normalized.valid ? normalized : normalizeIndianPhone(DEFAULT_OWNER_PHONE)
  const telUrl = buildTelUrl(targetPhone.digits10)
  const mobile = isMobileDevice()
  const isOpen = callWindow.open

  const sizeCls =
    size === 'sm'
      ? 'min-h-[42px] px-4 text-xs sm:text-sm'
      : 'min-h-[48px] px-5 text-sm sm:text-base'

  const openStyle =
    variant === 'light'
      ? 'bg-[#102F68] text-white shadow-sm hover:bg-[#1A428A]'
      : 'border border-[#FFC400]/55 bg-[#0B214B]/70 text-white shadow-sm backdrop-blur-sm hover:border-[#FFC400] hover:bg-[#102F68]'

  const disabledStyle =
    variant === 'light'
      ? 'cursor-not-allowed border border-[#DCE4F0] bg-[#EEF2F7] text-[#172033]/50'
      : 'cursor-not-allowed border border-white/15 bg-white/[0.06] text-white/50'

  const noteCls =
    variant === 'light'
      ? 'text-[11px] font-semibold text-amber-800'
      : 'text-[11px] font-semibold text-[#FFE082]'

  const handleOpenClick = (e) => {
    const latest = isCallWindowOpenIST()
    setCallWindow(latest)
    if (!latest.open) {
      e.preventDefault()
      return
    }
    if (!mobile) {
      e.preventDefault()
      setCopied(false)
      setDialogOpen(true)
    }
  }

  const handleCopy = async () => {
    const ok = await copyTextSafely(targetPhone.e164)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <div className={`inline-flex flex-col items-start gap-1.5 ${className}`}>
      {isOpen ? (
        mobile ? (
          <a
            href={telUrl}
            onClick={handleOpenClick}
            className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition ${sizeCls} ${openStyle}`}
          >
            <Phone className="h-4 w-4 shrink-0 text-[#FFC400]" />
            <span>Call Owner</span>
          </a>
        ) : (
          <button
            type="button"
            onClick={handleOpenClick}
            className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold transition ${sizeCls} ${openStyle}`}
          >
            <Phone className="h-4 w-4 shrink-0 text-[#FFC400]" />
            <span>Call Owner</span>
          </button>
        )
      ) : (
        <button
          type="button"
          disabled
          aria-disabled="true"
          title={CALL_HOURS_MESSAGE}
          className={`inline-flex items-center justify-center gap-2 rounded-xl font-bold ${sizeCls} ${disabledStyle}`}
        >
          <Phone className="h-4 w-4 shrink-0" />
          <span>Call Owner</span>
        </button>
      )}

      {!isOpen && showClosedNote && (
        <span className={noteCls}>{CALL_HOURS_MESSAGE}</span>
      )}

      {dialogOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="call-owner-dialog-title"
            className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0B214B]/70 p-4 backdrop-blur-sm"
            onClick={() => setDialogOpen(false)}
          >
            <div
              className="relative w-full max-w-md rounded-3xl border border-[#DCE4F0] bg-white p-6 text-left text-[#172033] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Close call dialog"
                onClick={() => setDialogOpen(false)}
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F6FA] text-[#102F68] transition hover:bg-[#DCE4F0]"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#102F68] text-[#FFC400] shadow-sm">
                <Phone className="h-5 w-5" />
              </span>

              <h3
                id="call-owner-dialog-title"
                className="font-display mt-3 text-lg font-extrabold text-[#102F68]"
              >
                Call {ownerName} — Kumar Center
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#172033]/75">
                Desktop devices may not support direct calling. Copy the number below to call from your phone during business hours (7:00 AM to 8:00 PM IST).
              </p>

              <div className="mt-4 rounded-2xl border border-[#E6DEC9] bg-[#FAF8F2] p-4 text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/70">
                  Owner Phone Number
                </p>
                <p className="font-display mt-1 text-2xl font-extrabold tracking-wide text-[#102F68]">
                  {targetPhone.display}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-[#172033]/65">
                  {targetPhone.e164}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#102F68] px-4 text-sm font-bold text-[#FFC400] transition hover:bg-[#1A428A]"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy Number</span>
                    </>
                  )}
                </button>
                <a
                  href={telUrl}
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-4 text-sm font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Open Dialer</span>
                </a>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
