import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import { Check, ClipboardPlus, Heart, MessageCircle, Scale } from 'lucide-react'
import { memo, useState } from 'react'
import { Link } from 'react-router-dom'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import { buildWhatsAppLink, formatProductPrice, normalizeAvailability } from '../lib/api'
import { getProductUrl } from '../lib/slugs'
import IllustrativeVisual from './IllustrativeVisual'

function ProductCard({
  product,
  categoryName,
  whatsappNumber,
  lang,
  t,
  isFavorite,
  isInBasket,
  isComparing,
  onToggleFavorite,
  onToggleBasket,
  onToggleCompare,
  onOpenDetail,
}) {
  const shouldReduceMotion = useReducedMotion()
  const [failedSrc, setFailedSrc] = useState(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), {
    stiffness: 200,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4, 4]), {
    stiffness: 200,
    damping: 22,
  })

  const rawImgSrc = resolveImageSrc(product)
  const imgSrc = rawImgSrc && rawImgSrc !== failedSrc ? rawImgSrc : null
  const productUrl = getProductUrl(product)
  const isSample =
    product.isIllustrative || isIllustrativeKey(product.imageKey, product.imageUrl)

  const availMap = {
    in_stock: { label: t.catalogue.inStock, cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    confirm: { label: t.catalogue.confirmAvailability, cls: 'bg-[#FFF8DC] text-[#7A5900] border-[#FFC400]/45' },
    out_of_stock: { label: t.catalogue.unavailable, cls: 'bg-slate-200 text-slate-700 border-slate-300' },
  }
  const avail = availMap[normalizeAvailability(product.availability)] || availMap.confirm

  const localizedDesc =
    lang === 'hi' && t.productDescriptions?.[product.id]
      ? t.productDescriptions[product.id]
      : product.description

  const waUrl = buildWhatsAppLink(
    whatsappNumber,
    `Hello Kumar Center, I would like to enquire about "${product.name}"${
      product.brand ? ` (${product.brand})` : ''
    }. Please share availability and details.`,
  )

  return (
    <motion.article
      style={{
        rotateX: shouldReduceMotion ? 0 : rotateX,
        rotateY: shouldReduceMotion ? 0 : rotateY,
        transformPerspective: 900,
      }}
      onMouseMove={(e) => {
        if (shouldReduceMotion) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-[0_10px_28px_-16px_rgba(16,47,104,0.2)] transition-all duration-300 hover:border-[#FFC400]/80 hover:shadow-[0_24px_46px_-18px_rgba(16,47,104,0.34)]"
    >
      {/* Large Editorial Product Visual linking to dedicated product page */}
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#EAE2D0]/70 bg-white">
        <Link
          to={productUrl}
          onClick={() => onOpenDetail?.(product)}
          aria-label={product.name}
          className="flex h-full w-full items-center justify-center p-2.5"
        >
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={product.name}
              loading="lazy"
              decoding="async"
              onError={() => setFailedSrc(imgSrc)}
              className="h-full w-full object-contain object-center brightness-[1.02] contrast-[1.02] transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <IllustrativeVisual
              imageKey={product.imageKey}
              sampleLabel={t.catalogue.sampleVisual}
            />
          )}
        </Link>

        {/* Top Badges */}
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-start justify-between gap-2">
          {product.featured ? (
            <span className="rounded-full bg-[#FFC400] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#102F68] shadow-sm">
              {t.catalogue.featuredTag}
            </span>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onToggleFavorite?.(product.id)
              }}
              aria-label={isFavorite ? t.catalogue.savedBtn : t.catalogue.saveBtn}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                isFavorite
                  ? 'border-[#FFC400] bg-[#FFC400] text-[#102F68]'
                  : 'border-white/75 bg-white/92 text-[#172033]/75 hover:bg-white hover:text-[#102F68]'
              }`}
            >
              <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                onToggleCompare?.(product.id)
              }}
              aria-label={t.catalogue.compareFloating}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                isComparing
                  ? 'border-[#102F68] bg-[#102F68] text-[#FFC400]'
                  : 'border-white/75 bg-white/92 text-[#172033]/75 hover:bg-white hover:text-[#102F68]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Honest source badge (Shop Photo vs Sample Visual) */}
        {imgSrc && (
          <span
            className={`absolute bottom-2 left-2 rounded-md px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${
              isSample
                ? 'border border-[#102F68]/10 bg-white/92 text-[#102F68]'
                : 'bg-[#0B214B]/72 text-white'
            }`}
          >
            {isSample ? t.catalogue.sampleVisual : t.catalogue.shopPhoto}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
          {categoryName}
        </span>

        <Link
          to={productUrl}
          onClick={() => onOpenDetail?.(product)}
          className="mt-1 block text-left"
        >
          <h3 className="font-display line-clamp-2 text-[15px] font-extrabold leading-snug text-[#102F68] transition-colors group-hover:text-[#1A428A]">
            {product.name}
          </h3>
        </Link>

        {product.brand && (
          <p className="mt-1 text-xs font-semibold text-[#172033]/75">
            {t.catalogue.brandLabel}:{' '}
            <span className="text-[#102F68]">{product.brand}</span>
          </p>
        )}

        <p
          className={`mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#172033]/75 ${
            lang === 'hi' ? 'font-hindi' : ''
          }`}
        >
          {localizedDesc}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${avail.cls}`}
          >
            {avail.label}
          </span>
          <span
            className={`text-xs font-extrabold ${
              product.priceType === 'fixed' && Number(product.price) > 0
                ? 'text-[#102F68]'
                : 'text-[#172033]/65'
            } ${lang === 'hi' ? 'font-hindi' : ''}`}
          >
            {formatProductPrice(product, lang)}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[#FFC400] px-2 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.catalogue.whatsappBtn}</span>
          </a>

          <button
            type="button"
            onClick={() => onToggleBasket?.(product)}
            className={`inline-flex min-h-[40px] min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-bold transition ${
              isInBasket
                ? 'border-[#102F68] bg-[#102F68] text-white'
                : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#102F68]/40 hover:bg-white'
            }`}
          >
            {isInBasket ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
                <span className="truncate">{t.catalogue.addedBtn}</span>
              </>
            ) : (
              <>
                <ClipboardPlus className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{t.catalogue.bulkListBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  )
}

export default memo(ProductCard)
