import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  ArrowRight,
  Clock,
  Droplets,
  MapPin,
  PaintRoller,
  Search,
  Wrench,
  Zap,
} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { MEDIA_MAP } from '../data/media'
import { getShopOpenStatus } from '../lib/hours'
import HeroFloatingObjects from './HeroFloatingObjects'

const Hero3DAccent = lazy(() => import('./Hero3DAccent'))

const PILLARS = [
  { label: 'Hardware', Icon: Wrench },
  { label: 'Electrical', Icon: Zap },
  { label: 'Plumbing', Icon: Droplets },
  { label: 'Paints & Utility', Icon: PaintRoller },
]

export default function Hero({
  settings,
  products,
  categories,
  lang,
  t,
  onSelectProduct,
  onJumpToCategory,
  onJumpToSearch,
}) {
  const heroRef = useRef(null)
  const pointerRafRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const [heroPointer, setHeroPointer] = useState({ x: 0, y: 0 })
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 1024px)').matches
      : true,
  )
  const [status, setStatus] = useState(() =>
    getShopOpenStatus(settings.openHour, settings.closeHour),
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const onChange = (e) => setIsDesktop(e.matches)
    mq.addEventListener('change', onChange)
    return () => {
      mq.removeEventListener('change', onChange)
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
    }
  }, [])

  // Refresh IST open/closed clock every minute
  useEffect(() => {
    const tick = () =>
      setStatus(getShopOpenStatus(settings.openHour, settings.closeHour))
    tick()
    const id = setInterval(tick, 60_000)
    return () => clearInterval(id)
  }, [settings.openHour, settings.closeHour])

  // Continuous parallax depth on scroll (clamped gently on <1024px to prevent overlap)
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })
  const mainY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : isDesktop ? 48 : 8],
  )
  const sideY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : isDesktop ? -34 : -6],
  )
  const accentY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : isDesktop ? 28 : 6],
  )

  // Subtle 3D tilt on desktop pointer
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 160,
    damping: 22,
  })
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5.5, 5.5]), {
    stiffness: 160,
    damping: 22,
  })

  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { cats: [], prods: [] }
    const cats = categories
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          (c.hindiName || '').toLowerCase().includes(q),
      )
      .slice(0, 3)
    const prods = products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q),
      )
      .slice(0, 4)
    return { cats, prods }
  }, [query, categories, products])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!query.trim()) {
      document.querySelector('#products')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setFocused(false)
    onJumpToSearch?.(query.trim())
  }

  return (
    <section
      id="home"
      ref={heroRef}
      onMouseMove={(e) => {
        if (shouldReduceMotion) return
        const r = e.currentTarget.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width - 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5
        if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
        pointerRafRef.current = requestAnimationFrame(() => {
          setHeroPointer({ x: nx, y: ny })
        })
      }}
      onMouseLeave={() => {
        if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
        setHeroPointer({ x: 0, y: 0 })
      }}
      className="relative overflow-hidden bg-[#102D59] pb-16 pt-28 text-white sm:pb-20 sm:pt-32 lg:min-h-[92svh] lg:pb-24 lg:pt-36"
    >
      {/* Layered Architectural Navy Depth (#102D59 → #173D78) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_75%_25%,rgba(23,61,120,0.95),transparent_68%),radial-gradient(ellipse_55%_45%_at_12%_88%,rgba(255,196,0,0.14),transparent_65%),linear-gradient(155deg,#102D59_0%,#0B214B_100%)]"
      />
      <div
        aria-hidden="true"
        className="architectural-grid pointer-events-none absolute inset-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-28 h-72 w-72 rounded-full bg-[#FFC400]/12 blur-3xl"
      />

      {/* Subtle floating 3D hardware-inspired accents with mouse parallax */}
      <HeroFloatingObjects pointer={heroPointer} />

      {/* Lightweight Desktop 3D Hardware Accent */}
      <Suspense fallback={null}>
        <Hero3DAccent />
      </Suspense>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 md:gap-12 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          {/* Heritage + Live IST Status Badges */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center gap-2.5"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFC400]/45 bg-[#FFC400]/15 px-3.5 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#FFC400]" />
              <span className={`text-xs font-bold uppercase tracking-[0.12em] text-[#FFC400] ${lang === 'hi' ? 'font-hindi tracking-normal' : ''}`}>
                {t.hero.tagline}
              </span>
            </span>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-sm ${
                status.isOpen
                  ? 'border-emerald-300/40 bg-emerald-500/15 text-emerald-200'
                  : 'border-amber-200/35 bg-white/10 text-[#DCE4F0]'
              }`}
              title={`Local time in Asia/Kolkata: ${status.displayTime}`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span className={lang === 'hi' ? 'font-hindi' : ''}>
                {status.isOpen ? t.hero.openNow : t.hero.closedNow}
              </span>
              <span className="hidden opacity-75 sm:inline">· {status.detail}</span>
            </span>
          </motion.div>

          {/* Subtle Secondary Tagline */}
          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08 }}
            className="font-hindi mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#FFC400]/95 sm:text-base"
          >
            <span>
              {lang === 'hi'
                ? t.hero.hindiLine
                : `${settings.hindiName} · ${settings.hindiBanner || t.hero.hindiLine}`}
            </span>
          </motion.p>

          {/* Three-Part Art-Directed Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={`group font-display mt-3 text-[2.25rem] font-extrabold leading-[1.09] tracking-[-0.028em] text-white sm:text-5xl lg:text-[3.55rem] ${
              lang === 'hi' ? 'font-hindi tracking-normal' : ''
            }`}
          >
            {lang === 'hi' ? (
              <>
                <span className="text-white">घर और निर्माण की </span>
                <span className="relative inline-block pb-1">
                  <span className="gold-shimmer-text transition-all duration-300">
                    हर ज़रूरत
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-[#FFC400] via-[#FFE37D] to-[#FFC400] transition-transform duration-300 group-hover:scale-x-105"
                  />
                </span>
                <span className="text-white"> का भरोसेमंद ठिकाना।</span>
              </>
            ) : (
              <>
                <span className="text-white">Everything Your </span>
                <span className="relative inline-block pb-1">
                  <span className="gold-shimmer-text transition-all duration-300">
                    Home &amp; Project
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-[#FFC400] via-[#FFE37D] to-[#FFC400] transition-all duration-300 group-hover:scale-x-[1.03] group-hover:brightness-110"
                  />
                </span>
                <span className="text-white"> Needs.</span>
              </>
            )}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className={`mt-4 max-w-xl text-base leading-relaxed text-[#DCE4F0] sm:text-lg ${
              lang === 'hi' ? 'font-hindi' : ''
            }`}
          >
            {lang === 'hi' ? t.hero.subtext : settings.heroSubtext}
          </motion.p>

          {/* Integrated Product Search with Autocomplete */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="relative mt-6 max-w-lg"
          >
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="pointer-events-none absolute left-4 h-4.5 w-4.5 text-[#102F68]/60" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                placeholder={t.hero.searchPlaceholder}
                aria-label={t.hero.searchPlaceholder}
                className="h-13 w-full rounded-xl border border-white/30 bg-white pl-11 pr-24 text-sm font-medium text-[#172033] shadow-xl placeholder:text-[#172033]/50 focus:border-[#FFC400] focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 inline-flex h-10 items-center justify-center rounded-lg bg-[#102F68] px-4 text-xs font-bold text-[#FFC400] transition hover:bg-[#1A428A]"
              >
                {t.hero.searchBtn}
              </button>
            </form>

            {focused &&
              query.trim().length > 0 &&
              (suggestions.cats.length > 0 || suggestions.prods.length > 0) && (
                <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-30 overflow-hidden rounded-xl border border-[#DCE4F0] bg-white text-[#172033] shadow-2xl">
                  {suggestions.cats.length > 0 && (
                    <div className="border-b border-[#DCE4F0] p-2">
                      <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#102F68]/60">
                        Categories
                      </p>
                      {suggestions.cats.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onMouseDown={() => onJumpToCategory?.(c.slug)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm font-semibold text-[#102F68] hover:bg-[#F4F6FA]"
                        >
                          <span>{c.name}</span>
                          <span className="font-hindi text-xs text-[#172033]/55">
                            {c.hindiName}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {suggestions.prods.length > 0 && (
                    <div className="p-2">
                      <p className="px-2 pb-1 text-[10px] font-bold uppercase tracking-wider text-[#102F68]/60">
                        Products
                      </p>
                      {suggestions.prods.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onMouseDown={() => onSelectProduct?.(p)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-[#F4F6FA]"
                        >
                          <span className="font-medium text-[#172033]">
                            {p.name}
                          </span>
                          {p.brand && (
                            <span className="rounded bg-[#F4F6FA] px-2 py-0.5 text-[11px] font-semibold text-[#102F68]">
                              {p.brand.split('/')[0].trim()}
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.34 }}
            className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <a
              href="#products"
              className="group inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-6 text-sm font-bold text-[#102F68] shadow-[0_14px_30px_-10px_rgba(255,196,0,0.6)] transition hover:-translate-y-0.5 hover:bg-[#FFD02C] sm:text-base"
            >
              <span>{t.hero.exploreBtn}</span>
              <ArrowRight className="h-4.5 w-4.5 transition-transform group-hover:translate-x-1" />
            </a>

            <a
              href="#bulk"
              className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/[0.08] px-6 text-sm font-semibold text-white backdrop-blur-sm transition hover:border-[#FFC400]/60 hover:bg-white/[0.15] sm:text-base"
            >
              <span>{t.hero.bulkBtn}</span>
            </a>
          </motion.div>

          {/* Location + Department Strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65, delay: 0.44 }}
            className="mt-8 border-t border-white/12 pt-5"
          >
            <p className="mb-3 flex items-center gap-1.5 text-xs font-medium text-[#DCE4F0]">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
              <span>{settings.address}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {PILLARS.map(({ Icon }, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-2.5 py-1 text-xs font-medium text-[#DCE4F0]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.hero.pillars[idx]}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Layered Real Photo Showcase */}
        <div
          className="perspective-1200 relative lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <motion.div
            style={{
              rotateX: shouldReduceMotion ? 0 : rotateX,
              rotateY: shouldReduceMotion ? 0 : rotateY,
            }}
            className="preserve-3d relative mx-auto w-full max-w-xl pb-4 pt-9 sm:pb-8 sm:pt-10 md:max-w-2xl lg:max-w-none lg:pb-14 lg:pt-8"
          >
            {/* Main Storefront Photo */}
            <motion.div
              style={{ y: mainY }}
              initial={{ opacity: 0, scale: 0.96, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.16 }}
              className="relative overflow-hidden rounded-2xl border border-[#FFC400]/35 bg-[#0B214B] p-1 shadow-[0_34px_72px_-20px_rgba(4,14,34,0.88)]"
            >
              {/* Delicate gold corner signature brackets */}
              <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-4 w-4 border-l-2 border-t-2 border-[#FFC400] sm:h-5 sm:w-5" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-4 w-4 border-b-2 border-r-2 border-[#FFC400] sm:h-5 sm:w-5" />
              <div className="relative overflow-hidden rounded-xl">
              <div className="h-1 w-full bg-gradient-to-r from-[#FFC400] via-[#FFE066] to-[#FFC400]" />
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={MEDIA_MAP.exteriorHero}
                  alt="Kumar Center storefront at Getalsud Bazar, Angara, Ranchi"
                  className="h-full w-full object-cover object-center brightness-[1.05] contrast-[1.04] saturate-[1.06] transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B214B]/85 via-[#0B214B]/30 to-transparent sm:h-24"
                />
                <div className="absolute bottom-2.5 left-2.5 flex max-w-[calc(100%-1.25rem)] items-center gap-2 rounded-xl border border-white/15 bg-[#0B214B]/82 px-2.5 py-1.5 backdrop-blur-md sm:bottom-4 sm:left-4 sm:gap-2.5 sm:px-3 sm:py-2">
                  <img
                    src={MEDIA_MAP.logo}
                    alt="Official Kumar Center Logo"
                    className="h-7 w-7 shrink-0 rounded-full bg-white p-0.5 object-contain sm:h-9 sm:w-9"
                  />
                  <div className="min-w-0 leading-tight">
                    <p className="font-hindi truncate text-[11px] font-bold text-[#FFC400] sm:text-xs">
                      {settings.hindiName}
                    </p>
                    <p className="truncate text-[10px] font-medium text-white sm:text-[11px]">
                      Getalsud Bazar · PIN {settings.pinCode}
                    </p>
                  </div>
                </div>
              </div>
              </div>
            </motion.div>

            {/* Secondary Photos: balanced 2-col row on mobile/tablet (<1024px), exact layered collage on desktop (lg+) */}
            <div className="mt-3 grid grid-cols-12 items-stretch gap-2.5 sm:mt-4 sm:gap-4 lg:mt-0 lg:block">
              {/* Layered Interior Stock Card */}
              <motion.div
                style={{ y: sideY }}
                initial={{ opacity: 0, x: -20, y: 26 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.7, delay: 0.34 }}
                className="relative z-20 col-span-7 flex flex-col overflow-hidden rounded-xl border-2 border-white bg-white shadow-[0_24px_48px_-14px_rgba(4,14,34,0.65)] sm:rounded-2xl lg:-mt-14 lg:ml-6 lg:w-[44%]"
              >
                <div className="relative aspect-[4/3] w-full flex-1 overflow-hidden">
                  <img
                    src={MEDIA_MAP.interiorShop}
                    alt="Stocked interior shelves at Kumar Center"
                    className="h-full w-full object-cover object-center brightness-[1.05] contrast-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between gap-1.5 bg-white px-2.5 py-1.5 text-[#102F68] sm:px-3 sm:py-2">
                  <span className="font-display truncate text-[10px] font-bold sm:text-xs">
                    {t.hero.insideShop}
                  </span>
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#FFC400]" />
                </div>
              </motion.div>

              {/* Secondary Real Product Shelf Preview */}
              <motion.div
                style={{ y: accentY }}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5 }}
                className="relative z-10 col-span-5 overflow-hidden rounded-xl border-2 border-white/90 bg-white shadow-[0_20px_42px_-12px_rgba(4,14,34,0.55)] sm:rounded-2xl lg:absolute lg:bottom-2 lg:right-2 lg:w-[36%] lg:rounded-xl lg:border"
              >
                <div className="relative h-full min-h-[96px] aspect-[4/3] overflow-hidden lg:aspect-[16/10] lg:h-auto">
                  <img
                    src={MEDIA_MAP.paintShowcase}
                    alt="Asian Paints shelf at Kumar Center"
                    className="h-full w-full object-cover object-center"
                  />
                </div>
              </motion.div>
            </div>

            {/* Official Logo Medallion Stamp (Top Right) */}
            <motion.div
              style={{ y: accentY }}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.42 }}
              className="absolute right-1.5 top-0 z-20 flex items-center gap-2 rounded-xl border border-[#DCE4F0] bg-white px-2.5 py-1.5 text-[#102F68] shadow-[0_18px_36px_-12px_rgba(4,14,34,0.55)] sm:right-2 sm:top-1 sm:gap-2.5 sm:rounded-2xl sm:px-3 sm:py-2 lg:-right-2 lg:top-2 lg:px-3.5"
            >
              <img
                src={MEDIA_MAP.logo}
                alt="Kumar Center Emblem"
                className="h-8 w-8 shrink-0 rounded-full object-contain sm:h-11 sm:w-11 lg:h-12 lg:w-12"
              />
              <div className="leading-tight">
                <p className="font-display text-[11px] font-extrabold sm:text-xs lg:text-sm">
                  {t.hero.since} {settings.established}
                </p>
                <p className="text-[9px] font-bold uppercase tracking-wider text-[#172033]/60 sm:text-[10px]">
                  {t.hero.trustedStore}
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Crisp Diagonal Cut into White Page Body */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-10 bg-white"
        style={{ clipPath: 'polygon(0 72%, 100% 0, 100% 100%, 0% 100%)' }}
      />
    </section>
  )
}
