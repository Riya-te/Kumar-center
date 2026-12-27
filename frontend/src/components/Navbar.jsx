import { AnimatePresence, motion } from 'framer-motion'
import {
  ClipboardList,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  X,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'

const NAV_KEYS = [
  { id: 'home', key: 'home', href: '#home' },
  { id: 'products', key: 'products', href: '#products' },
  { id: 'brands', key: 'brands', href: '#brands' },
  { id: 'founder', key: 'founder', href: '#founder' },
  { id: 'gallery', key: 'gallery', href: '#gallery' },
  { id: 'contact', key: 'contact', href: '#contact' },
]

export default function Navbar({
  settings,
  lang,
  t,
  onSetLang,
  basketCount,
  onOpenBasket,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeId, setActiveId] = useState('home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = NAV_KEYS.map((item) => document.getElementById(item.id)).filter(
      Boolean,
    )
    if (!sections.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.35, 0.6] },
    )
    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1280) setMobileOpen(false)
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

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileOpen])

  const handleNavClick = (e, href, id) => {
    e.preventDefault()
    setActiveId(id)
    setMobileOpen(false)
    const target = document.querySelector(href)
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const waLink = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I would like to enquire about products and availability.`,
  )

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'navy-glass border-b border-white/15 py-2 shadow-[0_14px_38px_-14px_rgba(11,33,75,0.65)]'
            : 'bg-gradient-to-b from-[#0B214B]/80 to-transparent py-3'
        }`}
      >
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          {/* Larger Balanced Official Logo & Lockup */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, '#home', 'home')}
            className="group flex shrink-0 items-center gap-3 rounded-xl sm:gap-3.5"
            aria-label={`${settings.businessName} — Home`}
          >
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-[0_6px_22px_rgba(255,196,0,0.28)] ring-2 ring-[#FFC400] transition-transform duration-300 group-hover:scale-105 min-[380px]:h-13 min-[380px]:w-13 sm:h-15 sm:w-15">
              <img
                src={MEDIA_MAP.logo}
                alt={`${settings.businessName} Official Logo`}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-base font-extrabold tracking-tight text-white min-[380px]:text-lg sm:text-xl">
                {settings.businessName}
              </span>
              <span className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#DCE4F0] sm:text-xs">
                <span className="font-hindi font-semibold text-[#FFC400]">
                  {settings.hindiName}
                </span>
                <span aria-hidden="true" className="text-white/35">
                  •
                </span>
                <span className="uppercase tracking-wider">
                  {t.nav.est} {settings.established}
                </span>
              </span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-0.5 rounded-full border border-white/15 bg-white/[0.07] p-1 backdrop-blur-md xl:flex"
          >
            {NAV_KEYS.map((item) => {
              const isActive = activeId === item.id
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href, item.id)}
                  className={`relative rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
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
                  <span className={`relative z-10 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                    {t.nav[item.key]}
                  </span>
                </a>
              )
            })}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden items-center gap-2 lg:flex">
            {/* Crystal-Clear Segmented Language Switcher (active language highlighted in Gold) */}
            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex h-10 items-center rounded-full border border-white/20 bg-white/[0.08] p-1"
            >
              <button
                type="button"
                onClick={() => onSetLang?.('en')}
                aria-pressed={lang === 'en'}
                className={`h-8 rounded-full px-2.5 text-xs font-extrabold transition ${
                  lang === 'en'
                    ? 'bg-[#FFC400] text-[#102F68] shadow-sm'
                    : 'text-[#DCE4F0] hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => onSetLang?.('hi')}
                aria-pressed={lang === 'hi'}
                className={`font-hindi h-8 rounded-full px-2.5 text-xs font-bold transition ${
                  lang === 'hi'
                    ? 'bg-[#FFC400] text-[#102F68] shadow-sm'
                    : 'text-[#DCE4F0] hover:text-white'
                }`}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenBasket}
              aria-label="Open Bulk Enquiry Basket"
              className="relative inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.08] px-3.5 text-xs font-bold text-white transition hover:border-[#FFC400]/60 hover:bg-white/[0.15]"
            >
              <ClipboardList className="h-4 w-4 text-[#FFC400]" />
              <span className="hidden sm:inline">{t.nav.enquiryList}</span>
              {basketCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFC400] px-1 text-[11px] font-extrabold text-[#102F68]">
                  {basketCount}
                </span>
              )}
            </button>

            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FFC400] px-4.5 text-sm font-bold text-[#102F68] shadow-[0_8px_22px_-6px_rgba(255,196,0,0.55)] transition hover:-translate-y-0.5 hover:bg-[#FFD02C]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>{t.nav.whatsapp}</span>
            </a>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20 xl:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

          {/* Mobile & Tablet Compact Controls */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={onOpenBasket}
              aria-label="Open Bulk Enquiry Basket"
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm"
            >
              <ClipboardList className="h-4.5 w-4.5 text-[#FFC400]" />
              {basketCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFC400] px-1 text-[10px] font-extrabold text-[#102F68]">
                  {basketCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0B214B]/75 backdrop-blur-sm xl:hidden"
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
              <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#FFC400]">
                    <img
                      src={MEDIA_MAP.logo}
                      alt={`${settings.businessName} Logo`}
                      className="h-full w-full rounded-full object-contain"
                    />
                  </span>
                  <div className="leading-tight">
                    <p className="font-display text-base font-extrabold text-white">
                      {settings.businessName}
                    </p>
                    <p className="font-hindi text-xs font-medium text-[#FFC400]">
                      {settings.hindiName} · Est. {settings.established}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
                <span className="flex items-center gap-1.5 text-xs font-medium text-[#DCE4F0]">
                  <Globe className="h-3.5 w-3.5 text-[#FFC400]" />
                  <span>{lang === 'hi' ? 'भाषा चुनें' : 'Language'}</span>
                </span>
                <div
                  role="group"
                  aria-label="Mobile language switcher"
                  className="inline-flex items-center rounded-full border border-white/20 bg-white/10 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSetLang?.('en')}
                    aria-pressed={lang === 'en'}
                    className={`rounded-full px-3 py-1 text-xs font-extrabold transition ${
                      lang === 'en'
                        ? 'bg-[#FFC400] text-[#102F68]'
                        : 'text-[#DCE4F0]'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetLang?.('hi')}
                    aria-pressed={lang === 'hi'}
                    className={`font-hindi rounded-full px-3 py-1 text-xs font-bold transition ${
                      lang === 'hi'
                        ? 'bg-[#FFC400] text-[#102F68]'
                        : 'text-[#DCE4F0]'
                    }`}
                  >
                    हिंदी
                  </button>
                </div>
              </div>

              <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-4 py-5">
                {NAV_KEYS.map((item) => {
                  const isActive = activeId === item.id
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => handleNavClick(e, item.href, item.id)}
                      className={`flex min-h-[48px] items-center justify-between rounded-xl px-4 text-base font-semibold transition ${
                        isActive
                          ? 'bg-[#FFC400] text-[#102F68]'
                          : 'text-[#DCE4F0] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className={lang === 'hi' ? 'font-hindi' : ''}>
                        {t.nav[item.key]}
                      </span>
                    </a>
                  )
                })}
                <a
                  href="#bulk"
                  onClick={(e) => handleNavClick(e, '#bulk', 'bulk')}
                  className="mt-2 flex min-h-[48px] items-center justify-between rounded-xl border border-white/15 bg-white/[0.06] px-4 text-sm font-semibold text-[#FFC400]"
                >
                  <span>{t.nav.bulk}</span>
                  <ClipboardList className="h-4 w-4" />
                </a>
              </nav>

              <div className="border-t border-white/12 p-5">
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FFC400] px-5 text-sm font-bold text-[#102F68] shadow-lg"
                >
                  <MessageCircle className="h-4.5 w-4.5" />
                  <span>
                    {t.nav.whatsapp}: {settings.phone}
                  </span>
                </a>
                <a
                  href={`tel:+91${settings.phone}`}
                  className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/[0.08] px-5 text-sm font-semibold text-white"
                >
                  <Phone className="h-4 w-4 text-[#FFC400]" />
                  <span>{t.nav.callShop}</span>
                </a>
                <div className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-[#DCE4F0]/85">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FFC400]" />
                  <span>{settings.address}</span>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
