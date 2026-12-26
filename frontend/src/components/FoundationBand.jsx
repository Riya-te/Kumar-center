import { motion } from 'framer-motion'
import {
  ArrowUpRight,
  Droplets,
  MapPin,
  MessageCircle,
  PaintRoller,
  Store,
  User,
  Wrench,
  Zap,
} from 'lucide-react'
import { BUSINESS, CORE_PILLARS, MEDIA, getWhatsAppUrl } from '../data/business'

const ICON_MAP = {
  wrench: Wrench,
  zap: Zap,
  droplets: Droplets,
  paintRoller: PaintRoller,
}

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
  }),
}

export default function FoundationBand({ onOpenWhatsApp }) {
  const waUrl = getWhatsAppUrl()

  const handleWhatsApp = () => {
    if (waUrl) {
      window.open(waUrl, '_blank', 'noopener,noreferrer')
    } else {
      onOpenWhatsApp?.()
    }
  }

  return (
    <>
      {/* Core Brand Pillars Foundation Strip */}
      <section className="relative bg-white pb-16 pt-10 sm:pb-20 sm:pt-14">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {CORE_PILLARS.map((pillar, index) => {
              const Icon = ICON_MAP[pillar.icon] || Wrench
              return (
                <motion.a
                  key={pillar.key}
                  href="#products"
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.25 }}
                  custom={index * 0.08}
                  whileHover={{ y: -4 }}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-5 transition-shadow duration-300 hover:border-[#102F68]/25 hover:bg-white hover:shadow-[0_18px_40px_-18px_rgba(16,47,104,0.22)]"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400] shadow-sm transition-transform duration-300 group-hover:scale-105">
                        <Icon className="h-5 w-5" />
                      </span>
                      <ArrowUpRight className="h-4.5 w-4.5 text-[#102F68]/40 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#102F68]" />
                    </div>
                    <h2 className="font-display text-base font-bold text-[#102F68]">
                      {pillar.title}
                    </h2>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#172033]/75">
                      {pillar.subtitle}
                    </p>
                  </div>
                  <div className="mt-4 h-0.5 w-10 rounded-full bg-[#FFC400] transition-all duration-300 group-hover:w-full" />
                </motion.a>
              )
            })}
          </div>
        </div>
      </section>

      {/* About Foundation Preview (Phase 2 Visual Foundation) */}
      <section
        id="about"
        className="architectural-grid-light relative border-y border-[#DCE4F0] bg-[#F4F6FA] py-16 sm:py-24"
      >
        <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-14 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <Store className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>About {BUSINESS.name}</span>
            </div>

            <h2 className="font-display mt-4 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
              Rooted in Getalsud Since {BUSINESS.established}
            </h2>

            <p className="mt-4 text-base leading-relaxed text-[#172033]/80">
              <span className="font-semibold text-[#102F68]">
                {BUSINESS.name} ({BUSINESS.hindiName})
              </span>{' '}
              is a local hardware and general utility store serving homes,
              builders, electricians, plumbers, and everyday needs in{' '}
              {BUSINESS.address}.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#102F68]/70">
                  <User className="h-3.5 w-3.5 text-[#FFC400]" />
                  Shop Owner
                </p>
                <p className="font-display mt-1.5 text-base font-bold text-[#102F68]">
                  {BUSINESS.owner}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-4">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#102F68]/70">
                  <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
                  Established
                </p>
                <p className="font-display mt-1.5 text-base font-bold text-[#102F68]">
                  {BUSINESS.established} · PIN {BUSINESS.pinCode}
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            custom={0.14}
            className="lg:col-span-6"
          >
            <div className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white p-2.5 shadow-[0_24px_48px_-24px_rgba(16,47,104,0.28)]">
              <div className="aspect-[16/10] overflow-hidden rounded-xl">
                <img
                  src={MEDIA.counterView}
                  alt="View from the Kumar Center counter looking out toward Getalsud Bazar"
                  loading="lazy"
                  className="h-full w-full object-cover object-center brightness-[1.03] contrast-[1.03]"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-1 pt-3">
                <p className="text-xs font-semibold text-[#102F68]">
                  From behind our counter in Getalsud Bazar
                </p>
                <span className="rounded-full bg-[#FFC400]/20 px-2.5 py-0.5 text-[11px] font-bold text-[#102F68]">
                  Authentic Shop View
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Clean Anchor Preview for Upcoming Phase 3 (Products) */}
      <section id="products" className="bg-white py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-dashed border-[#DCE4F0] bg-[#F4F6FA]/70 p-6 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#102F68]/65">
                Next Up · Phase 3
              </p>
              <h2 className="font-display mt-1 text-xl font-extrabold text-[#102F68] sm:text-2xl">
                Product Categories &amp; Featured Inventory
              </h2>
              <p className="mt-1 text-sm text-[#172033]/75">
                Swipeable category carousels and 3D-tilting featured product
                cards using real shop photography will be built here next.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <div className="h-14 w-20 overflow-hidden rounded-lg border border-[#DCE4F0] bg-white shadow-sm">
                <img
                  src={MEDIA.paintShowcase}
                  alt="Paint cans stocked at Kumar Center"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="h-14 w-20 overflow-hidden rounded-lg border border-[#DCE4F0] bg-white shadow-sm">
                <img
                  src={MEDIA.electricalShowcase}
                  alt="Electrical supplies stocked at Kumar Center"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Clean Anchor Preview for Upcoming Phase 4 (Gallery & Contact) */}
      <section id="gallery" className="bg-[#F4F6FA] py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-dashed border-[#DCE4F0] bg-white p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#102F68]/65">
              Next Up · Phase 4
            </p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-[#102F68] sm:text-2xl">
              Shop Gallery &amp; Owner Introduction
            </h2>
            <p className="mt-1 text-sm text-[#172033]/75">
              Editorial photo gallery with click-to-expand lightbox and the
              dedicated section introducing shop owner {BUSINESS.owner}.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Anchor Band */}
      <section id="contact" className="bg-[#102F68] py-12 text-white sm:py-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#FFC400]">
              {BUSINESS.tagline}
            </p>
            <h2 className="font-display mt-1.5 text-2xl font-extrabold text-white">
              {BUSINESS.name} — {BUSINESS.hindiName}
            </h2>
            <p className="mt-2 flex items-center gap-2 text-sm text-[#DCE4F0]">
              <MapPin className="h-4 w-4 shrink-0 text-[#FFC400]" />
              <span>{BUSINESS.address}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#FFC400] px-6 text-sm font-bold text-[#102F68] shadow-lg transition hover:bg-[#FFD02C]"
          >
            <MessageCircle className="h-4.5 w-4.5" />
            <span>WhatsApp Enquiry</span>
          </button>
        </div>
      </section>
    </>
  )
}
