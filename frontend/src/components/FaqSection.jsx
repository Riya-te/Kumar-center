import { AnimatePresence, motion } from 'framer-motion'
import { HelpCircle, MessageCircle, Minus, Phone, Plus } from 'lucide-react'
import { useState } from 'react'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'
import IndustrialBackdrop from './IndustrialBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

export default function FaqSection({ settings, t }) {
  const [openIdx, setOpenIdx] = useState(0)
  const faqs = t.faq.items || []
  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I have a quick question.`,
  )

  return (
    <section className="relative overflow-hidden bg-[#F4F6FA] py-16 sm:py-24">
      <IndustrialBackdrop variant="light" intensity="subtle" />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        {/* Left Editorial Column with Authentic Shop Visual */}
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
            <HelpCircle className="h-3.5 w-3.5 text-[#FFC400]" />
            <span>{t.faq.badge}</span>
          </p>

          <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
            {t.faq.title}
          </h2>
          <div className="mt-3">
            <OrnamentalDivider />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#172033]/75 sm:text-base">
            {t.faq.subtitle}
          </p>

          {/* Compact Authentic Shop Visual Card */}
          <div className="mt-6 overflow-hidden rounded-3xl border border-[#DCE4F0] bg-white shadow-[0_18px_38px_-20px_rgba(16,47,104,0.28)]">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src={MEDIA_MAP.counterView}
                alt="Kumar Center service counter view in Getalsud Bazar"
                loading="lazy"
                className="h-full w-full object-cover brightness-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B214B]/80 via-[#0B214B]/20 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white">
                <p className="font-display text-sm font-extrabold">
                  {t.faq.cardTitle}
                </p>
                <p className="mt-0.5 text-[11px] text-[#DCE4F0]">
                  {t.faq.cardSub}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5 p-4">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#FFC400] px-4 text-xs font-bold text-[#102F68] transition hover:bg-[#FFD02C]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{t.nav.whatsapp}</span>
              </a>
              <a
                href={`tel:+91${settings.phone}`}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#102F68] px-4 text-xs font-bold text-white transition hover:bg-[#1A428A]"
              >
                <Phone className="h-4 w-4 text-[#FFC400]" />
                <span>{settings.phone}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Interactive Accordion Cards */}
        <div className="space-y-3.5 lg:col-span-7">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <motion.div
                key={item.q}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${
                  isOpen
                    ? 'border-[#FFC400] shadow-[0_18px_36px_-18px_rgba(16,47,104,0.28)]'
                    : 'border-[#DCE4F0] shadow-sm hover:border-[#102F68]/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4.5 text-left"
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold transition ${
                        isOpen
                          ? 'bg-[#FFC400] text-[#102F68]'
                          : 'bg-[#F4F6FA] text-[#102F68]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="font-display text-sm font-extrabold leading-snug text-[#102F68] sm:text-[15px]">
                      {item.q}
                    </span>
                  </div>

                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                      isOpen
                        ? 'rotate-180 border-[#102F68] bg-[#102F68] text-[#FFC400]'
                        : 'border-[#DCE4F0] bg-[#F4F6FA] text-[#102F68]'
                    }`}
                  >
                    {isOpen ? (
                      <Minus className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#F4F6FA] px-5 pb-5 pl-14 pt-3 text-sm leading-relaxed text-[#172033]/80">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
