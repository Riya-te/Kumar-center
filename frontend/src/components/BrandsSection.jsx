import { motion } from 'framer-motion'
import { Award, Info } from 'lucide-react'

export default function BrandsSection({ brands, lang, onSelectBrand }) {
  return (
    <section
      id="brands"
      className="relative border-y border-[#DCE4F0] bg-white py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <Award className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{lang === 'hi' ? 'प्रमुख ब्रांड्स' : 'Provisional Brand Directory'}</span>
            </p>
            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
              {lang === 'hi' ? 'कुमार सेंटर में ब्रांड्स' : 'Brands at Kumar Center'}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#172033]/75 sm:text-base">
              {lang === 'hi'
                ? 'किसी भी ब्रांड के उत्पाद देखने के लिए उस पर टैप करें। वर्तमान उपलब्धता के लिए दुकान पर संपर्क करें।'
                : 'Explore brands in our store directory. Tap any brand to filter related items in the catalogue.'}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:gap-4">
          {brands.map((brand, idx) => (
            <motion.button
              key={brand.id}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.04, 0.3) }}
              whileHover={{ y: -3 }}
              onClick={() => onSelectBrand?.(brand.name)}
              className="group flex flex-col items-start justify-between rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-4.5 text-left transition-all hover:border-[#102F68]/30 hover:bg-white hover:shadow-[0_14px_30px_-14px_rgba(16,47,104,0.22)]"
            >
              <div className="flex w-full items-center justify-between gap-2">
                {brand.logoUrl ? (
                  <img
                    src={brand.logoUrl}
                    alt={brand.name}
                    className="h-8 max-w-[120px] object-contain"
                  />
                ) : (
                  <span
                    className="font-display text-lg font-extrabold tracking-tight text-[#102F68] transition-colors group-hover:text-[#1A428A]"
                  >
                    {brand.name}
                  </span>
                )}
                <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#FFC400] transition-transform group-hover:scale-125" />
              </div>

              {brand.categories?.length > 0 && (
                <p className="mt-2 line-clamp-2 text-[11px] font-medium text-[#172033]/70">
                  {brand.categories.join(' · ')}
                </p>
              )}
              {brand.note && (
                <p className="mt-1.5 text-[10px] text-[#102F68]/55">
                  {brand.note}
                </p>
              )}
            </motion.button>
          ))}
        </div>

        {/* Honest Availability Note */}
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-4 py-3 text-xs leading-relaxed text-[#172033]/80">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#102F68]" />
          <p>
            This brand directory is editable from the owner admin dashboard.
            Listing a brand does not imply official partnership, authorised
            dealership, or guaranteed stock for every model. Please contact
            Kumar Center to confirm current availability.
          </p>
        </div>
      </div>
    </section>
  )
}
