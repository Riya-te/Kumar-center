import { AnimatePresence, motion } from 'framer-motion'
import {
  Banknote,
  Clock,
  Copy,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Share2,
  Smartphone,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'
import IndustrialBackdrop from './IndustrialBackdrop'

export default function Footer({ settings, categories, lang, t, onSelectCategory }) {
  const [copied, setCopied] = useState(false)
  const [qrOpen, setQrOpen] = useState(false)
  const [qrError, setQrError] = useState(false)

  const shareUrl =
    typeof window !== 'undefined' ? window.location.origin : 'https://kumarcenter.in'
  const qrSrc = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&color=102F68&bgcolor=FFFFFF&data=${encodeURIComponent(shareUrl)}`

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I visited your website and would like to enquire.`,
  )

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Ignore
    }
  }

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${settings.businessName} | ${settings.tagline}`,
          text: settings.address,
          url: shareUrl,
        })
      } else {
        await handleCopy()
      }
    } catch {
      // Dismissed
    }
  }

  return (
    <>
      <footer className="relative overflow-hidden bg-gradient-to-b from-[#0B2860] to-[#071B3D] text-[#DCE4F0]">
        <IndustrialBackdrop variant="dark" intensity="subtle" accent="store" />
        {/* Animated Gold Shimmer Ribbon */}
        <div
          aria-hidden="true"
          className="relative z-10 h-1.5 w-full bg-[linear-gradient(90deg,#102F68,#FFC400,#FFE37D,#FFC400,#102F68)] bg-[length:220%_100%]"
          style={{ animation: 'goldShimmer 7s ease-in-out infinite' }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-4"
            >
              <div className="flex items-center gap-3.5">
                <motion.span
                  whileHover={{ scale: 1.06, rotateZ: -2 }}
                  className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-lg ring-2 ring-[#FFC400]"
                >
                  <img
                    src={MEDIA_MAP.logo}
                    alt={`${settings.businessName} Official Logo`}
                    className="h-full w-full rounded-full object-contain"
                  />
                </motion.span>
                <div>
                  <h2 className="font-display text-xl font-extrabold text-white">
                    {settings.businessName}
                  </h2>
                  <p className="font-hindi text-sm font-semibold text-[#FFC400]">
                    {settings.hindiName}
                  </p>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#DCE4F0]/75">
                    {t.hero.tagline}
                  </p>
                </div>
              </div>

              <p className="font-hindi mt-3 text-sm font-medium text-[#FFC400]/90">
                {t.hero.hindiLine}
              </p>

              <p className={`mt-2.5 text-sm leading-relaxed text-[#DCE4F0]/80 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                {t.footer.desc}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white">
                  <Banknote className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.footer.cashAccepted}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white">
                  <Smartphone className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.footer.upiAccepted}
                </span>
              </div>
            </motion.div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
                {t.footer.quickLinks}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { label: t.nav.home, href: '#home' },
                  { label: t.nav.products, href: '#products' },
                  { label: t.nav.brands, href: '#brands' },
                  { label: t.nav.founder, href: '#founder' },
                  { label: t.nav.gallery, href: '#gallery' },
                  { label: t.nav.bulk, href: '#bulk' },
                  { label: t.nav.contact, href: '#contact' },
                ].map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className={`text-[#DCE4F0]/85 transition hover:text-[#FFC400] ${lang === 'hi' ? 'font-hindi' : ''}`}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Categories */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
                {t.footer.categories}
              </h3>
              <ul className="mt-4 space-y-2 text-sm">
                {categories.slice(0, 7).map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      onClick={() => onSelectCategory?.(cat.slug)}
                      className={`text-left text-[#DCE4F0]/85 transition hover:text-[#FFC400] ${lang === 'hi' ? 'font-hindi' : ''}`}
                    >
                      {lang === 'hi'
                        ? t.categoryNames?.[cat.slug] || cat.hindiName || cat.name
                        : cat.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Store Info */}
            <div className="lg:col-span-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
                {t.footer.storeInfo}
              </h3>
              <div className="mt-4 space-y-3 text-sm">
                <p className="flex items-start gap-2.5 text-[#DCE4F0]/90">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{settings.address}</span>
                </p>
                <a
                  href={`tel:+91${settings.phone}`}
                  className="flex items-center gap-2.5 font-semibold text-white hover:text-[#FFC400]"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{settings.phone}</span>
                </a>
                {settings.email && (
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2.5 break-all text-xs font-medium text-[#DCE4F0]/90 hover:text-[#FFC400]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#FFC400]" />
                    <span>{settings.email}</span>
                  </a>
                )}
                <p className="flex items-center gap-2.5 text-[#DCE4F0]/90">
                  <Clock className="h-4 w-4 shrink-0 text-[#FFC400]" />
                  <span>{t.footer.dailyHours}</span>
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFC400] px-4 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.nav.whatsapp}</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setQrError(false)
                    setQrOpen(true)
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3 text-xs font-semibold text-white transition hover:border-[#FFC400]"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#FFC400]" />
                  <span>{t.footer.qrBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3 text-xs font-semibold text-white transition hover:border-[#FFC400]"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#FFC400]" />
                  <span>{copied ? t.footer.copiedBtn : t.footer.shareBtn}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#DCE4F0]/75 sm:flex-row sm:items-center">
            <p>
              © {new Date().getFullYear()} {settings.businessName} (
              {settings.hindiName}). {t.footer.rights} {settings.ownerName}.
            </p>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-[#DCE4F0] transition hover:border-[#FFC400] hover:text-[#FFC400]"
            >
              <Lock className="h-3 w-3" />
              <span>{t.footer.adminBtn}</span>
            </Link>
          </div>
        </div>
      </footer>

      <AnimatePresence>
        {qrOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B214B]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label="Share Kumar Center QR Code"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setQrOpen(false)}
                aria-label="Close QR dialog"
                className="absolute right-4 top-4 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F6FA] text-[#102F68]"
              >
                <X className="h-4 w-4" />
              </button>

              <img
                src={MEDIA_MAP.logo}
                alt="Kumar Center"
                className="mx-auto h-12 w-12 rounded-full ring-2 ring-[#FFC400]"
              />
              <h3 className="font-display mt-3 text-lg font-extrabold text-[#102F68]">
                {t.footer.qrTitle} {settings.businessName}
              </h3>
              <p className="mt-1 text-xs text-[#172033]/70">{t.footer.qrSub}</p>

              <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-3">
                {!qrError ? (
                  <img
                    src={qrSrc}
                    alt={`QR code for ${shareUrl}`}
                    onError={() => setQrError(true)}
                    className="h-48 w-48 rounded-lg bg-white"
                  />
                ) : (
                  <div className="px-3 text-xs text-[#172033]/75">
                    <QrCode className="mx-auto mb-2 h-10 w-10 text-[#102F68]/40" />
                    <p>{t.footer.qrOffline}</p>
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] p-2 text-xs">
                <span className="min-w-0 flex-1 truncate font-medium text-[#102F68]">
                  {shareUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-[#102F68] px-3 text-[11px] font-bold text-[#FFC400]"
                >
                  <Copy className="h-3 w-3" />
                  {copied ? t.footer.copiedBtn : t.footer.copyBtn}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
