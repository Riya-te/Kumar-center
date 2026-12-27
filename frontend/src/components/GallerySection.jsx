import { AnimatePresence, motion } from 'framer-motion'
import { Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { resolveImageSrc } from '../data/media'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

export default function GallerySection({ gallery, t }) {
  const [activeGroup, setActiveGroup] = useState('All')
  const [lightboxIndex, setLightboxIndex] = useState(null)

  const groups = useMemo(() => {
    const set = new Set(gallery.map((g) => g.group || 'Shop Views'))
    return ['All', ...Array.from(set)]
  }, [gallery])

  const filtered = useMemo(() => {
    if (activeGroup === 'All') return gallery
    return gallery.filter((g) => g.group === activeGroup)
  }, [gallery, activeGroup])

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i + 1) % filtered.length)
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length)
      }
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [lightboxIndex, filtered.length])

  const currentItem = lightboxIndex !== null ? filtered[lightboxIndex] : null
  const labelForGroup = (grp) =>
    grp === 'All' ? t.gallery.all : t.gallery.groups?.[grp] || grp

  return (
    <section
      id="gallery"
      className="relative overflow-hidden border-t border-[#EAE2D0] bg-[#FAF7F0] py-16 sm:py-24"
    >
      <LightAmbientBackdrop preset="gallery" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <Camera className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{t.gallery.badge}</span>
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
              {t.gallery.title}
            </h2>
            <div className="mt-2.5">
              <OrnamentalDivider />
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#172033]/75 sm:text-base">
              {t.gallery.subtitle}
            </p>
          </div>

          <div className="no-scrollbar flex max-w-full gap-2 overflow-x-auto pb-1">
            {groups.map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => {
                  setActiveGroup(grp)
                  setLightboxIndex(null)
                }}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activeGroup === grp
                    ? 'bg-[#102F68] text-[#FFC400]'
                    : 'border border-[#DCE4F0] bg-[#F4F6FA] text-[#172033] hover:border-[#102F68]/30'
                }`}
              >
                {labelForGroup(grp)}
              </button>
            ))}
          </div>
        </div>

        {/* Editorial Masonry Grid */}
        <div className="mt-8 columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
          {filtered.map((item, idx) => {
            const src = resolveImageSrc(item)
            if (!src) return null
            return (
              <motion.figure
                key={item.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                whileHover={{ y: -4, rotateX: 2.2, rotateY: -1.8 }}
                style={{ transformPerspective: 900 }}
                transition={{ duration: 0.42, delay: Math.min(idx * 0.03, 0.25) }}
                className="group relative break-inside-avoid overflow-hidden rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] shadow-sm transition-shadow duration-300 hover:border-[#FFC400]/75 hover:shadow-[0_22px_40px_-16px_rgba(16,47,104,0.34)]"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="relative block w-full overflow-hidden text-left"
                >
                  <img
                    src={src}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full object-cover brightness-[1.03] contrast-[1.03] transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B214B]/85 via-[#0B214B]/15 to-transparent opacity-90 transition-opacity group-hover:opacity-100" />
                  <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#102F68] opacity-0 shadow transition-opacity group-hover:opacity-100">
                    <Expand className="h-4 w-4" />
                  </span>
                  <figcaption className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFC400]">
                      {labelForGroup(item.group)}
                    </span>
                    <p className="font-display mt-0.5 text-sm font-extrabold">
                      {item.title}
                    </p>
                    {item.caption && (
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-[#DCE4F0]">
                        {item.caption}
                      </p>
                    )}
                  </figcaption>
                </button>
              </motion.figure>
            )
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {currentItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/92 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label={currentItem.title}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lightbox"
              className="absolute right-4 top-4 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>

            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setLightboxIndex((i) => (i - 1 + filtered.length) % filtered.length)
                  }}
                  aria-label="Previous photo"
                  className="absolute left-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#102F68]/80 text-white transition hover:bg-[#FFC400] hover:text-[#102F68] sm:left-6 sm:h-11 sm:w-11"
                >
                  <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setLightboxIndex((i) => (i + 1) % filtered.length)
                  }}
                  aria-label="Next photo"
                  className="absolute right-2 top-1/2 z-10 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#102F68]/80 text-white transition hover:bg-[#FFC400] hover:text-[#102F68] sm:right-6 sm:h-11 sm:w-11"
                >
                  <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </>
            )}

            <motion.div
              key={currentItem.id}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#0B214B] shadow-2xl"
            >
              <div className="flex max-h-[72vh] items-center justify-center bg-black/40 p-2">
                <img
                  src={resolveImageSrc(currentItem)}
                  alt={currentItem.title}
                  className="max-h-[70vh] w-auto rounded-lg object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-white">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                    {labelForGroup(currentItem.group)}
                  </span>
                  <h3 className="font-display text-base font-extrabold sm:text-lg">
                    {currentItem.title}
                  </h3>
                  {currentItem.caption && (
                    <p className="mt-0.5 text-xs text-[#DCE4F0]">
                      {currentItem.caption}
                    </p>
                  )}
                </div>
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FFC400]">
                  {lightboxIndex + 1} / {filtered.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
