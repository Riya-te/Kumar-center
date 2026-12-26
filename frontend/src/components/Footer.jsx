import {
  Banknote,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Smartphone,
} from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'

export default function Footer({ settings, categories, onSelectCategory }) {
  const [copied, setCopied] = useState(false)

  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I visited your website and would like to enquire.`,
  )

  const handleShare = async () => {
    const shareUrl = window.location.origin
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${settings.businessName} | ${settings.tagline}`,
          text: settings.address,
          url: shareUrl,
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
        setCopied(true)
        setTimeout(() => setCopied(false), 2200)
      }
    } catch {
      // User dismissed share sheet
    }
  }

  return (
    <footer className="relative bg-[#0B214B] text-[#DCE4F0]">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#102F68] via-[#FFC400] to-[#102F68]" />

      <div className="mx-auto w-full max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3.5">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-lg ring-2 ring-[#FFC400]">
                <img
                  src={MEDIA_MAP.logo}
                  alt={`${settings.businessName} Official Logo`}
                  className="h-full w-full rounded-full object-contain"
                />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-white">
                  {settings.businessName}
                </h2>
                <p className="font-hindi text-sm font-semibold text-[#FFC400]">
                  {settings.hindiName}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#DCE4F0]/75">
                  {settings.tagline}
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#DCE4F0]/80">
              Your local destination for hardware, electrical supplies, plumbing
              pipes, paints, fasteners, tools, and everyday essentials in
              Getalsud Bazar.
            </p>

            {/* Payments Accepted */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white">
                <Banknote className="h-3.5 w-3.5 text-[#FFC400]" />
                Cash Accepted
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white">
                <Smartphone className="h-3.5 w-3.5 text-[#FFC400]" />
                UPI / Digital
              </span>
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                { label: 'Home', href: '#home' },
                { label: 'Products', href: '#products' },
                { label: 'Brands', href: '#brands' },
                { label: 'Founder', href: '#founder' },
                { label: 'Shop Gallery', href: '#gallery' },
                { label: 'Bulk Enquiries', href: '#bulk' },
                { label: 'Contact Us', href: '#contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[#DCE4F0]/85 transition hover:text-[#FFC400]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product Categories */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
              Categories
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {categories.slice(0, 7).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory?.(cat.slug)}
                    className="text-left text-[#DCE4F0]/85 transition hover:text-[#FFC400]"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FFC400]">
              Store Info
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
              <p className="flex items-center gap-2.5 text-[#DCE4F0]/90">
                <Clock className="h-4 w-4 shrink-0 text-[#FFC400]" />
                <span>Every day: 7:00 AM – 8:00 PM</span>
              </p>
              {settings.email && (
                <p className="text-xs text-[#DCE4F0]/80">{settings.email}</p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#FFC400] px-4 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/8 px-3.5 text-xs font-semibold text-white transition hover:border-[#FFC400]"
              >
                <Share2 className="h-3.5 w-3.5 text-[#FFC400]" />
                <span>{copied ? 'Link Copied!' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Admin Portal Link */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/12 pt-6 text-xs text-[#DCE4F0]/75 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {settings.businessName} (
            {settings.hindiName}). All rights reserved. Proprietor:{' '}
            {settings.ownerName}.
          </p>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-[#DCE4F0] transition hover:border-[#FFC400] hover:text-[#FFC400]"
          >
            <Lock className="h-3 w-3" />
            <span>Owner Admin</span>
          </Link>
        </div>
      </div>
    </footer>
  )
}
