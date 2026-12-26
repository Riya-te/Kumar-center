import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion'
import {
  Check,
  ClipboardPlus,
  Heart,
  MessageCircle,
  Scale,
} from 'lucide-react'
import { isIllustrativeKey, resolveImageSrc } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'
import IllustrativeVisual from './IllustrativeVisual'

const AVAILABILITY_META = {
  in_stock: { label: 'In Stock', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  confirm: { label: 'Confirm Availability', cls: 'bg-[#FFF8DC] text-[#7A5900] border-[#FFC400]/45' },
  out_of_stock: { label: 'Currently Unavailable', cls: 'bg-slate-200 text-slate-700 border-slate-300' },
}

export default function ProductCard({
  product,
  categoryName,
  whatsappNumber,
  isFavorite,
  isInBasket,
  isComparing,
  onToggleFavorite,
  onToggleBasket,
  onToggleCompare,
  onOpenDetail,
  compact = false,
}) {
  const shouldReduceMotion = useReducedMotion()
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

  const imgSrc = resolveImageSrc(product)
  const illustrative =
    product.isIllustrative || isIllustrativeKey(product.imageKey, product.imageUrl)
  const avail = AVAILABILITY_META[product.availability] || AVAILABILITY_META.confirm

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
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-[0_10px_28px_-16px_rgba(16,47,104,0.2)] transition-shadow duration-300 hover:border-[#102F68]/25 hover:shadow-[0_22px_42px_-16px_rgba(16,47,104,0.3)]"
    >
      {/* Image Frame */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetail?.(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onOpenDetail?.(product)
          }
        }}
        className={`relative w-full cursor-pointer overflow-hidden bg-[#F4F6FA] ${
          compact ? 'aspect-[4/3]' : 'aspect-[4/3]'
        }`}
      >
        {illustrative || !imgSrc ? (
          <IllustrativeVisual imageKey={product.imageKey} />
        ) : (
          <img
            src={imgSrc}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-center brightness-[1.03] contrast-[1.03] transition-transform duration-500 group-hover:scale-105"
          />
        )}

        {/* Top Badges */}
        <div className="absolute left-2.5 right-2.5 top-2.5 flex items-start justify-between gap-2">
          {product.featured ? (
            <span className="rounded-full bg-[#FFC400] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#102F68] shadow-sm">
              Featured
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
              aria-label={isFavorite ? 'Remove from favourites' : 'Save to favourites'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                isFavorite
                  ? 'border-[#FFC400] bg-[#FFC400] text-[#102F68]'
                  : 'border-white/70 bg-white/90 text-[#172033]/75 hover:bg-white hover:text-[#102F68]'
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
              aria-label={isComparing ? 'Remove from compare' : 'Compare product'}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-sm transition ${
                isComparing
                  ? 'border-[#102F68] bg-[#102F68] text-[#FFC400]'
                  : 'border-white/70 bg-white/90 text-[#172033]/75 hover:bg-white hover:text-[#102F68]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Real vs Illustrative Photo Clarity */}
        {!illustrative && (
          <span className="absolute bottom-2 left-2 rounded-md bg-[#0B214B]/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            Shop Photo
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
            {categoryName}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenDetail?.(product)}
          className="mt-1 text-left"
        >
          <h3 className="font-display line-clamp-2 text-[15px] font-extrabold leading-snug text-[#102F68] transition-colors group-hover:text-[#1A428A]">
            {product.name}
          </h3>
        </button>

        {product.brand && (
          <p className="mt-1 text-xs font-semibold text-[#172033]/75">
            Brand: <span className="text-[#102F68]">{product.brand}</span>
          </p>
        )}

        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-[#172033]/75">
          {product.description}
        </p>

        <div className="mt-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${avail.cls}`}
          >
            {avail.label}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#FFC400] px-2.5 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => onToggleBasket?.(product)}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold transition ${
              isInBasket
                ? 'border-[#102F68] bg-[#102F68] text-white'
                : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] hover:border-[#102F68]/40 hover:bg-white'
            }`}
          >
            {isInBasket ? (
              <>
                <Check className="h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ClipboardPlus className="h-3.5 w-3.5 shrink-0" />
                <span>Bulk List</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  )
}
