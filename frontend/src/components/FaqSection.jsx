import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { useState } from 'react'

export default function FaqSection({ settings }) {
  const [openIdx, setOpenIdx] = useState(0)

  const faqs = [
    {
      q: 'What are Kumar Center opening hours?',
      a: `We are open every day, ${settings.openingHoursLabel}. The live status badge at the top of the website checks current local time in India (Asia/Kolkata).`,
    },
    {
      q: 'How can I check product availability or prices?',
      a: `You can call or message us directly on WhatsApp at ${settings.phone} with the product name (or add items to your Bulk Enquiry Basket). We do not display unverified online prices so you always receive accurate counter details.`,
    },
    {
      q: 'Which payment methods are accepted at the shop?',
      a: 'Cash payments and UPI / digital payments are accepted directly at the Kumar Center shop counter. There is no online payment gateway on this website.',
    },
    {
      q: 'Can I enquire about bulk quantities for construction or renovation?',
      a: 'Yes. Use the Bulk & Project Enquiries section to send your list and estimated quantities via our website form or directly on WhatsApp.',
    },
    {
      q: 'Where is Kumar Center located?',
      a: `We are located at ${settings.address}. Click the Google Maps directions button in the Contact section for route guidance.`,
    },
  ]

  return (
    <section className="bg-[#F4F6FA] py-16 sm:py-20">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
            <HelpCircle className="h-3.5 w-3.5 text-[#FFC400]" />
            <span>Helpful Info</span>
          </p>
          <h2 className="font-display mt-3 text-2xl font-extrabold text-[#102F68] sm:text-3xl">
            Frequently Asked Questions
          </h2>
        </div>

        <div className="mt-8 space-y-3">
          {faqs.map((item, idx) => {
            const isOpen = openIdx === idx
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-display text-sm font-bold text-[#102F68] sm:text-[15px]">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`h-4.5 w-4.5 shrink-0 text-[#102F68] transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#FFC400]' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="border-t border-[#F4F6FA] px-5 pb-4 pt-3 text-sm leading-relaxed text-[#172033]/80">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
