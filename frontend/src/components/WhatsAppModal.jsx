import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, MessageCircle, X } from 'lucide-react'
import { useEffect } from 'react'
import { BUSINESS } from '../data/business'

export default function WhatsAppModal({ isOpen, onClose, productName }) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/70 p-4 backdrop-blur-sm"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl"
          >
            {/* Top Brand Ribbon */}
            <div className="h-1.5 w-full bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68]" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close enquiry dialog"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033] transition hover:bg-[#102F68] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-6 sm:p-7">
              <div className="mb-4 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400] shadow-md">
                  <MessageCircle className="h-6 w-6" />
                </div>
                <div>
                  <h3
                    id="whatsapp-modal-title"
                    className="font-display text-lg font-bold text-[#102F68]"
                  >
                    WhatsApp Enquiry
                  </h3>
                  <p className="text-xs font-medium text-[#172033]/65">
                    {BUSINESS.name} · {BUSINESS.hindiName}
                  </p>
                </div>
              </div>

              <p className="text-sm leading-relaxed text-[#172033]/80">
                {productName ? (
                  <>
                    Direct WhatsApp enquiry for{' '}
                    <span className="font-semibold text-[#102F68]">
                      {productName}
                    </span>{' '}
                    will be active as soon as the official shop contact number is
                    added.
                  </>
                ) : (
                  <>
                    Direct WhatsApp contact for {BUSINESS.name} will be connected
                    here once the official shop phone number is provided.
                  </>
                )}
              </p>

              <div className="mt-5 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-4">
                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#102F68]" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#102F68]">
                      Visit Our Shop
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#172033]">
                      {BUSINESS.address}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-[#102F68] px-5 text-sm font-semibold text-white transition hover:bg-[#1A428A]"
                >
                  Got It
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
