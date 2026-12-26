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
  Droplets,
  MapPin,
  PaintRoller,
  ShieldCheck,
  Wrench,
  Zap,
} from 'lucide-react'
import { lazy, Suspense, useRef } from 'react'
import { BUSINESS, MEDIA } from '../data/business'

const Hero3DAccent = lazy(() => import('./Hero3DAccent'))

const DEPARTMENT_CHIPS = [
  { label: 'Hardware', Icon: Wrench },
  { label: 'Electrical', Icon: Zap },
  { label: 'Plumbing', Icon: Droplets },
  { label: 'Paints & Utility', Icon: PaintRoller },
]

export default function Hero() {
  const heroRef = useRef(null)
  const shouldReduceMotion = useReducedMotion()

  // Continuous scroll-based parallax depth for layered real photography
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  })

  const mainCardY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 48])
  const secondaryCardY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, shouldReduceMotion ? 0 : -36],
  )
  const accentCardY = useTransform(scrollYProgress, [0, 1], [0, shouldReduceMotion ? 0 : 28])

  // Subtle pointer-driven 3D tilt on the layered photo composition (desktop only feel)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), {
    stiffness: 160,
    damping: 22,
  })
  const smoothRotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5.5, 5.5]), {
    stiffness: 160,
    damping: 22,
  })

  const handleMouseMove = (e) => {
    if (shouldReduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const scrollToSection = (selector) => {
    const el = document.querySelector(selector)
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section
      id="home"
      ref={heroRef}
      className="relative overflow-hidden bg-[#102F68] pt-24 pb-16 text-white sm:pt-28 sm:pb-20 lg:min-h-[92svh] lg:pt-32 lg:pb-24"
    >
      {/* Architectural Layered Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_75%_25%,rgba(26,66,138,0.92),transparent_68%),radial-gradient(ellipse_60%_50%_at_15%_85%,rgba(255,196,0,0.12),transparent_65%),linear-gradient(155deg,#102F68_0%,#0B214B_100%)]"
      />
      <div aria-hidden="true" className="architectural-grid pointer-events-none absolute inset-0 opacity-75" />

      {/* Subtle ambient glow shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 top-24 h-72 w-72 rounded-full bg-[#FFC400]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 h-80 w-80 rounded-full bg-[#DCE4F0]/10 blur-3xl"
      />

      {/* Lightweight Desktop 3D Hardware Accent */}
      <Suspense fallback={null}>
        <Hero3DAccent />
      </Suspense>

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6">
          {/* Heritage Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/12 px-4 py-1.5 backdrop-blur-sm"
          >
            <span className="h-2 w-2 rounded-full bg-[#FFC400]" />
            <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#FFC400]">
              {BUSINESS.tagline}
            </span>
          </motion.div>

          {/* Subtle Hindi & Location Eyebrow */}
          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-wrap items-center gap-2 text-sm font-medium text-[#DCE4F0]"
          >
            <span className="font-hindi text-base font-semibold text-white">
              {BUSINESS.hindiName}
            </span>
            <span aria-hidden="true" className="text-[#FFC400]">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
              {BUSINESS.locationShort}
            </span>
          </motion.p>

          {/* Primary Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="font-display mt-4 text-[2.25rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.5rem] xl:text-[3.85rem]"
          >
            Everything Your{' '}
            <span className="relative inline-block text-[#FFC400]">
              Home &amp; Project
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-0 right-0 h-1 rounded-full bg-[#FFC400]/35"
              />
            </span>{' '}
            Needs.
          </motion.h1>

          {/* Supporting Copy */}
          <motion.p
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-xl text-base leading-relaxed text-[#DCE4F0] sm:text-lg"
          >
            {BUSINESS.heroSubtext}
          </motion.p>

          {/* Primary & Secondary Actions */}
          <motion.div
            initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <motion.button
              type="button"
              onClick={() => scrollToSection('#products')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-xl bg-[#FFC400] px-7 text-sm font-bold text-[#102F68] shadow-[0_14px_30px_-10px_rgba(255,196,0,0.6)] transition-colors hover:bg-[#FFD02C] sm:text-base"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4.5 w-4.5 transition-transform duration-200 group-hover:translate-x-1" />
            </motion.button>

            <motion.button
              type="button"
              onClick={() => scrollToSection('#contact')}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/[0.07] px-7 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#FFC400]/60 hover:bg-white/[0.13] sm:text-base"
            >
              <span>Contact Us</span>
            </motion.button>
          </motion.div>

          {/* Department Pillars Echoing Official Logo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.48 }}
            className="mt-10 border-t border-white/12 pt-6"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              {DEPARTMENT_CHIPS.map(({ label, Icon }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#DCE4F0]"
                >
                  <Icon className="h-3.5 w-3.5 text-[#FFC400]" />
                  {label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right Layered Real Photography Showcase */}
        <div
          className="perspective-1200 relative lg:col-span-6"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <motion.div
            style={{
              rotateX: shouldReduceMotion ? 0 : smoothRotateX,
              rotateY: shouldReduceMotion ? 0 : smoothRotateY,
            }}
            className="preserve-3d relative mx-auto w-full max-w-xl pb-8 pt-4 sm:pb-14 sm:pt-6 lg:max-w-none"
          >
            {/* Primary Storefront Photo (Real Cropped Exterior) */}
            <motion.div
              style={{ y: mainCardY }}
              initial={{ opacity: 0, scale: 0.96, y: shouldReduceMotion ? 0 : 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="relative overflow-hidden rounded-2xl border border-white/20 bg-[#0B214B] shadow-[0_32px_68px_-20px_rgba(4,14,34,0.8)]"
            >
              {/* Crisp Gold Top Accent Line */}
              <div className="h-1 w-full bg-gradient-to-r from-[#FFC400] via-[#FFE066] to-[#FFC400]" />

              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <img
                  src={MEDIA.exteriorHero}
                  alt="Kumar Center storefront in Getalsud Bazar, Angara, Ranchi"
                  className="h-full w-full object-cover object-center brightness-[1.05] contrast-[1.04] saturate-[1.06] transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0B214B]/85 via-[#0B214B]/30 to-transparent"
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 sm:bottom-4 sm:left-4 sm:right-4">
                  <div className="rounded-lg border border-white/15 bg-[#0B214B]/75 px-3 py-1.5 backdrop-blur-md">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                      Real Storefront
                    </p>
                    <p className="text-xs font-medium text-white">
                      Getalsud Bazar · PIN {BUSINESS.pinCode}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Layered Secondary Interior Card (Real Shop Interior) */}
            <motion.div
              style={{ y: secondaryCardY }}
              initial={{ opacity: 0, x: shouldReduceMotion ? 0 : -24, y: shouldReduceMotion ? 0 : 28 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              transition={{ duration: 0.75, delay: 0.36, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 -mt-6 ml-3 w-[56%] overflow-hidden rounded-2xl border-2 border-white/90 bg-white shadow-[0_24px_48px_-14px_rgba(4,14,34,0.65)] sm:-mt-14 sm:ml-6 sm:w-[44%]"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={MEDIA.interiorShop}
                  alt="Inside view of stocked hardware and electrical shelves at Kumar Center"
                  className="h-full w-full object-cover object-center brightness-[1.05] contrast-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between bg-white px-3 py-2 text-[#102F68]">
                <span className="font-display text-[11px] font-bold sm:text-xs">
                  Inside Our Shop
                </span>
                <span className="h-2 w-2 rounded-full bg-[#FFC400]" />
              </div>
            </motion.div>

            {/* Floating Heritage Trust Stamp (Top Right) */}
            <motion.div
              style={{ y: accentCardY }}
              initial={{ opacity: 0, scale: 0.9, y: shouldReduceMotion ? 0 : -14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="absolute right-2 top-0 z-20 flex items-center gap-2.5 rounded-2xl border border-[#DCE4F0]/90 bg-white px-3.5 py-2.5 text-[#102F68] shadow-[0_18px_36px_-12px_rgba(4,14,34,0.5)] sm:-right-2 sm:top-2 sm:px-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400]">
                <ShieldCheck className="h-4.5 w-4.5" />
              </span>
              <div className="leading-tight">
                <p className="font-display text-xs font-extrabold sm:text-sm">
                  Since {BUSINESS.established}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#172033]/60">
                  Trusted Local Store
                </p>
              </div>
            </motion.div>

            {/* Subtle Electrical Shelf Detail Card (Bottom Right, Tablet/Desktop) */}
            <motion.div
              style={{ y: accentCardY }}
              initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-2 right-2 z-10 hidden w-[36%] overflow-hidden rounded-xl border border-white/80 bg-white shadow-[0_20px_42px_-12px_rgba(4,14,34,0.55)] sm:block"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={MEDIA.electricalShowcase}
                  alt="Electrical wires, switches, and sockets stocked at Kumar Center"
                  className="h-full w-full object-cover object-center brightness-[1.03]"
                />
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Crisp Architectural Transition Edge into White Foundation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-white/5 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-10 bg-white"
        style={{
          clipPath: 'polygon(0 72%, 100% 0, 100% 100%, 0% 100%)',
        }}
      />
    </section>
  )
}
