import { AnimatePresence, motion } from 'framer-motion'
import { Award, ChevronLeft, ChevronRight, Grid, Info, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { resolveBrandLogo } from '../data/media'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

// Crisp accent stripe colours for typographic fallback brands
const ACCENT_STRIPES = [
  'bg-[#102F68] text-white',
  'bg-[#1A428A] text-white',
  'bg-[#172033] text-[#FFC400]',
  'bg-[#0E3978] text-white',
  'bg-[#B45309] text-white',
]

function BrandCard({ brand, idx, onClick }) {
  const logoSrc = resolveBrandLogo(brand)
  const stripe = ACCENT_STRIPES[idx % ACCENT_STRIPES.length]
  const [imgFailed, setImgFailed] = useState(false)

  return (
    <motion.button
      type="button"
      whileHover={{ y: -5, rotateX: 3, rotateY: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      style={{ transformPerspective: 700 }}
      onClick={() => onClick?.(brand.name)}
      className="group relative flex h-34 w-[200px] shrink-0 snap-start flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white p-4 text-center shadow-[0_8px_24px_-14px_rgba(16,47,104,0.18)] transition-all duration-300 hover:border-[#FFC400] hover:shadow-[0_18px_36px_-14px_rgba(16,47,104,0.3)] sm:w-[218px]"
    >
      {/* Top subtle gold hover line */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      {/* Logo Slot (consistent dimensions, original proportions preserved) */}
      <div className="flex h-14 w-full items-center justify-center px-2">
        {logoSrc && !imgFailed ? (
          <img
            src={logoSrc}
            alt={`${brand.name} logo`}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="max-h-12 max-w-[148px] object-contain transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <span
            className={`inline-flex h-11 min-w-[116px] items-center justify-center rounded-xl px-3.5 font-display text-sm font-extrabold tracking-tight shadow-sm ${stripe}`}
          >
            {brand.name}
          </span>
        )}
      </div>

      {/* Brand Name & Primary Category */}
      <div className="w-full border-t border-[#F4F6FA] pt-2">
        <p className="font-display truncate text-xs font-extrabold text-[#102F68]">
          {brand.name}
        </p>
        <p className="mt-0.5 truncate text-[10px] font-medium text-[#172033]/60">
          {brand.categories?.[0] || 'Hardware & Utility'}
        </p>
      </div>
    </motion.button>
  )
}

export default function BrandsSection({ brands, t, onSelectBrand }) {
  const railRef = useRef(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [brandQuery, setBrandQuery] = useState('')
  const [manualMode, setManualMode] = useState(false)

  useEffect(() => {
    if (!modalOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setModalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [modalOpen])

  // Show brands with official logos first in the compact carousel
  const orderedBrands = useMemo(() => {
    return [...brands].sort((a, b) => {
      const aHas = resolveBrandLogo(a) ? 0 : 1
      const bHas = resolveBrandLogo(b) ? 0 : 1
      return aHas - bHas
    })
  }, [brands])

  const scrollRail = (dir) => {
    setManualMode(true)
    setTimeout(() => {
      railRef.current?.scrollBy({ left: dir * 300, behavior: 'smooth' })
    }, 30)
  }

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase()
    if (!q) return orderedBrands
    return orderedBrands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.categories || []).some((c) => c.toLowerCase().includes(q)),
    )
  }, [orderedBrands, brandQuery])

  return (
    <section
      id="brands"
      className="relative overflow-hidden border-y border-[#E9E2D2] bg-gradient-to-b from-white via-[#FFFEFA] to-white py-14 sm:py-16"
    >
      <LightAmbientBackdrop preset="brands" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#102F68]">
              <Award className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{t.brands.badge}</span>
            </p>
            <h2 className="font-display mt-2.5 text-2xl font-extrabold tracking-tight text-[#102F68] sm:text-3xl">
              {t.brands.title}
            </h2>
            <div className="mt-2">
              <OrnamentalDivider />
            </div>
            <p className="mt-2 max-w-xl text-sm text-[#172033]/75">
              {t.brands.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollRail(-1)}
              aria-label="Scroll brands left"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-white text-[#102F68] shadow-sm transition hover:bg-[#102F68] hover:text-[#FFC400] sm:inline-flex"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll brands right"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-white text-[#102F68] shadow-sm transition hover:bg-[#102F68] hover:text-[#FFC400] sm:inline-flex"
            >
              <ChevronRight className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#102F68] px-4 text-xs font-bold text-[#FFC400] shadow-sm transition hover:bg-[#1A428A]"
            >
              <Grid className="h-3.5 w-3.5" />
              <span>
                {t.brands.viewAll} ({brands.length})
              </span>
            </button>
          </div>
        </div>

        {/* Smooth Continuous Marquee (Desktop) & Touch-Swipe Carousel (Mobile / Manual Controls) */}
        {!manualMode ? (
          <div className="brand-marquee-wrapper relative mt-7 overflow-hidden py-2">
            {/* Subtle edge fades */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent" />

            {/* Desktop continuous marquee (pauses on hover & keyboard focus) */}
            <div className="hidden md:block">
              <div className="brand-marquee-track gap-4">
                {[...orderedBrands, ...orderedBrands].map((brand, idx) => (
                  <BrandCard
                    key={`${brand.id}-${idx}`}
                    brand={brand}
                    idx={idx % orderedBrands.length}
                    onClick={onSelectBrand}
                  />
                ))}
              </div>
            </div>

            {/* Mobile smooth touch-swipe rail */}
            <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 md:hidden">
              {orderedBrands.map((brand, idx) => (
                <BrandCard
                  key={brand.id}
                  brand={brand}
                  idx={idx}
                  onClick={onSelectBrand}
                />
              ))}
            </div>
          </div>
        ) : (
          <div
            ref={railRef}
            className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 pt-2 scroll-smooth"
          >
            {orderedBrands.map((brand, idx) => (
              <BrandCard
                key={brand.id}
                brand={brand}
                idx={idx}
                onClick={onSelectBrand}
              />
            ))}
          </div>
        )}

        {/* Honest Disclaimer + Hindi Notice */}
        <div className="mt-3 flex flex-col items-start justify-between gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-4 py-3 text-xs sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 text-[#172033]/75">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#102F68]" />
            <span>{t.brands.note}</span>
          </p>
          <p className="font-hindi shrink-0 rounded-full bg-[#FFC400]/22 px-3 py-1 text-[11px] font-bold text-[#102F68]">
            {t.brands.hindiNote}
          </p>
        </div>
      </div>

      {/* Expandable View All Brands Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/75 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={t.brands.allBrandsTitle}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-2xl"
            >
              <div className="flex items-center justify-between gap-3 bg-[#102F68] px-5 py-4 text-white">
                <div>
                  <h3 className="font-display text-lg font-extrabold">
                    {t.brands.allBrandsTitle} ({brands.length})
                  </h3>
                  <p className="font-hindi text-[11px] text-[#FFC400]">
                    {t.brands.hindiNote}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close brands dialog"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              <div className="border-b border-[#DCE4F0] bg-[#F4F6FA] px-5 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#102F68]/50" />
                  <input
                    type="search"
                    value={brandQuery}
                    onChange={(e) => setBrandQuery(e.target.value)}
                    placeholder={t.brands.searchBrand}
                    className="h-10 w-full rounded-xl border border-[#DCE4F0] bg-white pl-9 pr-3 text-sm focus:border-[#102F68] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid flex-1 grid-cols-2 gap-3.5 overflow-y-auto p-5 sm:grid-cols-3 md:grid-cols-4">
                {filteredBrands.map((b, idx) => {
                  const logo = resolveBrandLogo(b)
                  const stripe = ACCENT_STRIPES[idx % ACCENT_STRIPES.length]
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setModalOpen(false)
                        onSelectBrand?.(b.name)
                      }}
                      className="flex flex-col items-center justify-between gap-2.5 rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-3.5 text-center transition hover:border-[#FFC400] hover:bg-white hover:shadow-md"
                    >
                      <div className="flex h-11 w-full items-center justify-center">
                        {logo ? (
                          <img
                            src={logo}
                            alt={`${b.name} logo`}
                            loading="lazy"
                            decoding="async"
                            className="max-h-10 max-w-[120px] object-contain"
                          />
                        ) : (
                          <span
                            className={`inline-flex h-8 items-center justify-center rounded-lg px-2.5 font-display text-xs font-extrabold ${stripe}`}
                          >
                            {b.name}
                          </span>
                        )}
                      </div>
                      <div className="w-full">
                        <p className="font-display truncate text-xs font-extrabold text-[#102F68]">
                          {b.name}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-[10px] text-[#172033]/60">
                          {b.categories?.[0] || 'Hardware'}
                        </p>
                      </div>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
