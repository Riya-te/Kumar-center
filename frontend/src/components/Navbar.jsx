import { AnimatePresence, motion } from 'framer-motion'
import { MapPin, Menu, MessageCircle, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BUSINESS, NAV_LINKS, getWhatsAppUrl } from '../data/business'

export default function Navbar({ onOpenWhatsApp }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')

  // Sticky surface elevation on scroll
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Track active section cleanly with IntersectionObserver
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      Boolean,
    )
    if (!sections.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) {
          setActiveId(visible[0].target.id)
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  // Close mobile menu on resize to desktop or Escape
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const handleNavClick = (e, href, id) => {
    e.preventDefault()
    setActiveId(id)
    setMobileOpen(false)
    const target = document.querySelector(href)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const waUrl = getWhatsAppUrl()

  const handleWhatsAppClick = () => {
    setMobileOpen(false)
    if (waUrl) {
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    } else {
      onOpenWhatsApp?.()
    }
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'navy-glass border-b border-white/12 py-2.5 shadow-[0_12px_36px_-12px_rgba(11,33,75,0.55)]'
            : 'bg-transparent py-4'
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Official Brand Logo & Lockup */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home', 'home')}
            className="group flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-[#FFC400]"
            aria-label={`${BUSINESS.name} — Home`}
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-md ring-2 ring-[#FFC400]/75 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12">
              <img
                src={BUSINESS.logo}
                alt={`${BUSINESS.name} Official Logo`}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-base font-extrabold tracking-tight text-white sm:text-lg">
                {BUSINESS.name}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#DCE4F0]">
                <span className="font-hindi text-[#FFC400]">
                  {BUSINESS.hindiName}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  •
                </span>
                <span className="tracking-wide uppercase">
                  Est. {BUSINESS.established}
                </span>
              </span>
            </span>
          </a>

          {/* Desktop Navigation Links with Animated Active Indicator */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] p-1 backdrop-blur-md lg:flex"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href, link.id)}
                  className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#102F68]'
                      : 'text-[#DCE4F0] hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 z-0 rounded-full bg-[#FFC400] shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{link.label}</span>
                </a>
              )
            })}
          </nav>

          {/* Desktop WhatsApp CTA */}
          <div className="hidden items-center gap-3 lg:flex">
            <motion.button
              type="button"
              onClick={handleWhatsAppClick}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FFC400] px-5 text-sm font-bold text-[#102F68] shadow-[0_8px_22px_-6px_rgba(255,196,0,0.55)] transition-colors hover:bg-[#FFD02C]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>WhatsApp Enquiry</span>
            </motion.button>
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#0B214B]/70 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              aria-label="Mobile Navigation"
              className="ml-auto flex h-full w-[86%] max-w-sm flex-col bg-[#102F68] text-white shadow-2xl"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]/80">
                    <img
                      src={BUSINESS.logo}
                      alt={`${BUSINESS.name} Logo`}
                      className="h-full w-full rounded-full object-contain"
                    />
                  </span>
                  <div className="leading-tight">
                    <p className="font-display text-base font-extrabold text-white">
                      {BUSINESS.name}
                    </p>
                    <p className="font-hindi text-xs font-medium text-[#FFC400]">
                      {BUSINESS.hindiName} · Est. {BUSINESS.established}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Drawer Links */}
              <nav className="flex flex-1 flex-col gap-1.5 px-4 py-6">
                {NAV_LINKS.map((link, idx) => {
                  const isActive = activeId === link.id
                  return (
                    <motion.a
                      key={link.id}
                      href={link.href}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.045, duration: 0.25 }}
                      onClick={(e) => handleNavClick(e, link.href, link.id)}
                      className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-base font-semibold transition ${
                        isActive
                          ? 'bg-[#FFC400] text-[#102F68]'
                          : 'text-[#DCE4F0] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#102F68]" />
                      )}
                    </motion.a>
                  )
                })}
              </nav>

              {/* Drawer Footer */}
              <div className="border-t border-white/12 p-5">
                <button
                  type="button"
                  onClick={handleWhatsAppClick}
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-bold text-[#102F68] shadow-lg transition hover:bg-[#FFD02C]"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>WhatsApp Enquiry</span>
                </button>

                <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#DCE4F0]/85">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
                  <span>{BUSINESS.address}</span>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
