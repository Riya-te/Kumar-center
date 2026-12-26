import { AnimatePresence, motion } from 'framer-motion'
import { Award, ChevronLeft, ChevronRight, Grid, Info, Search, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import OrnamentalDivider from './OrnamentalDivider'

// Tasteful varied retail accent palettes for text-based brand identities
const BRAND_PALETTES = [
  { bg: 'from-[#102F68] to-[#1A428A]', text: 'text-white', dot: '#FFC400' },
  { bg: 'from-[#FFFFFF] to-[#F4F6FA]', text: 'text-[#102F68]', dot: '#EAB308', border: true },
  { bg: 'from-[#172033] to-[#102F68]', text: 'text-[#FFC400]', dot: '#FFFFFF' },
  { bg: 'from-[#FFF8DC] to-[#FFFDF5]', text: 'text-[#102F68]', dot: '#102F68', border: true },
  { bg: 'from-[#1A428A] to-[#0B214B]', text: 'text-white', dot: '#FFC400' },
]

export default function BrandsSection({ brands, t, onSelectBrand }) {
  const railRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [brandQuery, setBrandQuery] = useState('')

  // Gentle auto-scroll carousel with pause-on-hover (disabled on reduced motion)
  useEffect(() => {
    if (paused || modalOpen) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const id = setInterval(() => {
      const el = railRef.current
      if (!el) return
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        el.scrollBy({ left: 260, behavior: 'smooth' })
      }
    }, 3200)
    return () => clearInterval(id)
  }, [paused, modalOpen])

  const scrollRail = (dir) => {
    railRef.current?.scrollBy({ left: dir * 320, behavior: 'smooth' })
  }

  const filteredBrands = useMemo(() => {
    const q = brandQuery.trim().toLowerCase()
    if (!q) return brands
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        (b.categories || []).some((c) => c.toLowerCase().includes(q)),
    )
  }, [brands, brandQuery])

  return (
    <section
      id="brands"
      className="relative border-y border-[#DCE4F0] bg-white py-14 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Compact Header */}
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
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] transition hover:bg-[#102F68] hover:text-[#FFC400] sm:inline-flex"
            >
              <ChevronLeft className="h-4.5 w-4.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollRail(1)}
              aria-label="Scroll brands right"
              className="hidden h-9 w-9 items-center justify-center rounded-full border border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68] transition hover:bg-[#102F68] hover:text-[#FFC400] sm:inline-flex"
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

        {/* Compact Horizontal Auto-Scrolling Brand Showcase */}
        <div
          ref={railRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="no-scrollbar mt-7 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth"
        >
          {brands.map((brand, idx) => {
            const palette = BRAND_PALETTES[idx % BRAND_PALETTES.length]
            return (
              <motion.button
                key={brand.id}
                type="button"
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onSelectBrand?.(brand.name)}
                className={`group relative flex h-28 w-[205px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-left shadow-sm transition-shadow hover:shadow-[0_16px_30px_-14px_rgba(16,47,104,0.35)] hover:ring-2 hover:ring-[#FFC400] sm:w-[225px] ${
                  palette.bg
                } ${palette.border ? 'border border-[#DCE4F0]' : 'border border-white/10'}`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: palette.dot }}
                  />
                  <span className="font-display text-[10px] font-bold uppercase tracking-widest opacity-60">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                <div>
                  {brand.logoUrl ? (
                    <img
                      src={brand.logoUrl}
                      alt={brand.name}
                      className="h-8 max-w-[140px] object-contain"
                    />
                  ) : (
                    <span
                      className={`font-display block truncate text-lg font-extrabold tracking-tight ${palette.text}`}
                    >
                      {brand.name}
                    </span>
                  )}
                  <p
                    className={`mt-0.5 truncate text-[11px] font-medium ${
                      palette.border ? 'text-[#172033]/65' : 'text-[#DCE4F0]/85'
                    }`}
                  >
                    {brand.categories?.[0] || 'Hardware & Utility'}
                  </p>
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Compact Honest Note + Hindi Disclaimer */}
        <div className="mt-4 flex flex-col items-start justify-between gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-4 py-3 text-xs sm:flex-row sm:items-center">
          <p className="flex items-start gap-2 text-[#172033]/75">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#102F68]" />
            <span>{t.brands.note}</span>
          </p>
          <p className="font-hindi shrink-0 rounded-full bg-[#FFC400]/20 px-3 py-1 text-[11px] font-bold text-[#102F68]">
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
              className="flex max-h-[84vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-2xl"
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

              <div className="grid flex-1 grid-cols-2 gap-3 overflow-y-auto p-5 sm:grid-cols-3">
                {filteredBrands.map((b, idx) => {
                  const palette = BRAND_PALETTES[idx % BRAND_PALETTES.length]
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setModalOpen(false)
                        onSelectBrand?.(b.name)
                      }}
                      className="rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-3.5 text-left transition hover:border-[#FFC400] hover:bg-white hover:shadow-md"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display truncate text-sm font-extrabold text-[#102F68]">
                          {b.name}
                        </span>
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{
                            backgroundColor:
                              palette.dot === '#FFFFFF' ? '#FFC400' : palette.dot,
                          }}
                        />
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-[#172033]/65">
                        {(b.categories || []).join(', ')}
                      </p>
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
