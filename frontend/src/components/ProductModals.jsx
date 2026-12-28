import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  ClipboardList,
  ClipboardPlus,
  Heart,
  MessageCircle,
  Scale,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import { buildWhatsAppLink, formatProductPrice, normalizeAvailability } from '../lib/api'
import IllustrativeVisual from './IllustrativeVisual'

export function ProductDetailModal({
  product,
  categoryName,
  whatsappNumber,
  lang,
  t,
  isFavorite,
  isInBasket,
  onToggleFavorite,
  onToggleBasket,
  onClose,
}) {
  const [failedSrc, setFailedSrc] = useState(null)

  useEffect(() => {
    if (!product) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [product, onClose])

  const availMap = {
    in_stock: { label: t.catalogue.inStock, cls: 'bg-emerald-100 text-emerald-800' },
    confirm: { label: t.catalogue.confirmAvailability, cls: 'bg-[#FFF8DC] text-[#7A5900]' },
    out_of_stock: { label: t.catalogue.unavailable, cls: 'bg-slate-200 text-slate-700' },
  }

  const rawImgSrc = product ? resolveImageSrc(product) : null
  const imgSrc = rawImgSrc && rawImgSrc !== failedSrc ? rawImgSrc : null
  const localizedDesc = product
    ? lang === 'hi' && t.productDescriptions?.[product.id]
      ? t.productDescriptions[product.id]
      : product.description
    : ''

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/75 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-detail-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92svh] w-full max-w-2xl grid-cols-1 overflow-y-auto rounded-3xl border border-[#DCE4F0] bg-white shadow-2xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute right-3.5 top-3.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#102F68] shadow transition hover:bg-[#102F68] hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            <div className="relative flex aspect-[4/3] items-center justify-center bg-white p-3 md:aspect-auto md:min-h-[340px]">
              {imgSrc ? (
                <img
                  src={imgSrc}
                  alt={product.name}
                  decoding="async"
                  onError={() => setFailedSrc(imgSrc)}
                  className="h-full w-full object-contain object-center"
                />
              ) : (
                <IllustrativeVisual
                  imageKey={product.imageKey}
                  sampleLabel={t.catalogue.sampleVisual}
                />
              )}
              {imgSrc && (product.isIllustrative || isIllustrativeKey(product.imageKey, product.imageUrl)) && (
                <span className="absolute bottom-2.5 left-2.5 rounded-md bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-[#102F68] shadow">
                  {t.catalogue.sampleVisual}
                </span>
              )}
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  {categoryName}
                </p>
                <h3
                  id="product-detail-title"
                  className="font-display mt-1 text-xl font-extrabold text-[#102F68]"
                >
                  {product.name}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      (availMap[normalizeAvailability(product.availability)] || availMap.confirm).cls
                    }`}
                  >
                    {(availMap[normalizeAvailability(product.availability)] || availMap.confirm).label}
                  </span>
                  {product.brand && (
                    <span className="rounded-full bg-[#F4F6FA] px-2.5 py-0.5 text-[11px] font-bold text-[#102F68]">
                      {product.brand}
                    </span>
                  )}
                  <span
                    className={`rounded-full border border-[#FFC400]/50 bg-[#FFF8DC] px-2.5 py-0.5 text-[11px] font-extrabold text-[#102F68] ${
                      lang === 'hi' ? 'font-hindi' : ''
                    }`}
                  >
                    {formatProductPrice(product, lang)}
                  </span>
                </div>

                <p className={`mt-4 text-sm leading-relaxed text-[#172033]/80 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                  {localizedDesc}
                </p>

                {product.specifications && (
                  <div className="mt-4 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#102F68]/65">
                      {t.catalogue.specsLabel}
                    </p>
                    <p className="mt-1 whitespace-pre-line text-xs text-[#172033]">
                      {product.specifications}
                    </p>
                  </div>
                )}

                <p className="mt-4 text-[11px] text-[#172033]/60">
                  {t.catalogue.priceNote}
                </p>
              </div>

              <div className="mt-6 flex flex-col gap-2.5">
                <a
                  href={buildWhatsAppLink(
                    whatsappNumber,
                    `Hello Kumar Center, I would like details and availability for "${product.name}"${
                      product.brand ? ` (${product.brand})` : ''
                    }.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-4 text-sm font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.catalogue.enquireWhatsapp}</span>
                </a>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleBasket?.(product)}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                      isInBasket
                        ? 'border-[#102F68] bg-[#102F68] text-white'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68]'
                    }`}
                  >
                    {isInBasket ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#FFC400]" />
                        <span>{t.catalogue.inBulkList}</span>
                      </>
                    ) : (
                      <>
                        <ClipboardPlus className="h-3.5 w-3.5" />
                        <span>{t.catalogue.bulkListBtn}</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleFavorite?.(product.id)}
                    className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition ${
                      isFavorite
                        ? 'border-[#FFC400] bg-[#FFF8DC] text-[#102F68]'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68]'
                    }`}
                  >
                    <Heart
                      className={`h-3.5 w-3.5 ${isFavorite ? 'fill-[#FFC400] text-[#FFC400]' : ''}`}
                    />
                    <span>{isFavorite ? t.catalogue.savedBtn : t.catalogue.saveBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function CompareModal({
  isOpen,
  products,
  categoryMap,
  whatsappNumber,
  lang,
  t,
  onRemove,
  onClear,
  onClose,
}) {
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, onClose])

  const availMap = {
    in_stock: t.catalogue.inStock,
    confirm: t.catalogue.confirmAvailability,
    out_of_stock: t.catalogue.unavailable,
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="compare-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[92svh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#DCE4F0] bg-[#102F68] px-5 py-4 text-white">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-[#FFC400]" />
                <h3 id="compare-modal-title" className="font-display text-base font-extrabold">
                  {t.catalogue.compareTitle} ({products.length}/3)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                {products.length > 0 && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="rounded-lg bg-white/10 px-3 py-1 text-xs font-semibold hover:bg-white/20"
                  >
                    {t.catalogue.clearAll}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close comparison"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-y-auto p-4 sm:overflow-x-auto sm:p-5">
              {products.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#172033]/70">
                  {t.catalogue.compareEmpty}
                </p>
              ) : (
                <div className="grid min-w-0 grid-cols-1 gap-4 sm:min-w-[540px] sm:grid-cols-2 md:grid-cols-3">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-col rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase text-[#102F68]/65">
                          {categoryMap[p.categorySlug] || 'Hardware'}
                        </p>
                        <button
                          type="button"
                          onClick={() => onRemove(p.id)}
                          aria-label={`Remove ${p.name}`}
                          className="text-[#172033]/50 hover:text-[#102F68]"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <h4 className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                        {p.name}
                      </h4>
                      <p className="mt-2 text-xs text-[#172033]/80">
                        <span className="font-bold">{t.catalogue.brandLabel}:</span>{' '}
                        {p.brand || t.catalogue.askCounter}
                      </p>
                      <p className="mt-1 text-xs text-[#172033]/80">
                        <span className="font-bold">{t.catalogue.statusLabel}:</span>{' '}
                        {availMap[normalizeAvailability(p.availability)] || t.catalogue.confirmAvailability}
                      </p>
                      <p className={`mt-2 flex-1 text-xs leading-relaxed text-[#172033]/75 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                        {lang === 'hi' && t.productDescriptions?.[p.id]
                          ? t.productDescriptions[p.id]
                          : p.description}
                      </p>
                      <a
                        href={buildWhatsAppLink(
                          whatsappNumber,
                          `Hello Kumar Center, I am comparing items and would like details for "${p.name}".`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-[#FFC400] text-xs font-bold text-[#102F68]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{t.catalogue.enquireShort}</span>
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function FloatingActions({
  whatsappNumber,
  basketCount,
  compareCount,
  t,
  onOpenBasket,
  onOpenCompare,
}) {
  const waUrl = buildWhatsAppLink(
    whatsappNumber,
    'Hello Kumar Center, I would like to enquire about a product.',
  )

  return (
    <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2.5 pb-[env(safe-area-inset-bottom)] sm:bottom-6 sm:right-6">
      {compareCount > 0 && (
        <button
          type="button"
          onClick={onOpenCompare}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#DCE4F0] bg-white px-4 text-xs font-bold text-[#102F68] shadow-xl transition hover:-translate-y-0.5"
        >
          <Scale className="h-4 w-4 text-[#102F68]" />
          <span>
            {t.catalogue.compareFloating} ({compareCount})
          </span>
        </button>
      )}

      {basketCount > 0 && (
        <button
          type="button"
          onClick={onOpenBasket}
          className="inline-flex h-11 items-center gap-2 rounded-full border border-[#FFC400]/60 bg-[#102F68] px-4 text-xs font-bold text-white shadow-xl transition hover:-translate-y-0.5"
        >
          <ClipboardList className="h-4 w-4 text-[#FFC400]" />
          <span>
            {t.catalogue.bulkFloating} ({basketCount})
          </span>
        </button>
      )}

      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t.catalogue.enquireWhatsapp}
        className="inline-flex h-13 w-13 items-center justify-center gap-2 rounded-full bg-[#FFC400] px-0 text-sm font-extrabold text-[#102F68] shadow-[0_14px_30px_-8px_rgba(16,47,104,0.45)] ring-2 ring-white transition hover:-translate-y-0.5 hover:bg-[#FFD02C] sm:w-auto sm:px-5"
      >
        <MessageCircle className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">{t.nav.whatsapp}</span>
      </a>
    </div>
  )
}
