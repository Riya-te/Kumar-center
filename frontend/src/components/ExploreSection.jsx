import { motion } from 'framer-motion'
import { ArrowRight, Compass } from 'lucide-react'
import { MEDIA_MAP } from '../data/media'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

const EXPLORE_ITEMS = [
  {
    id: 'exp-hardware',
    slug: 'hardware-hand-tools',
    imageKey: 'handTools',
    isSample: false,
    titleEn: 'Hardware & Tools',
    titleHi: 'हार्डवेयर और औज़ार',
    descEn: 'Shovels, trowels, screwdrivers, cutters, fasteners & daily repair essentials.',
    descHi: 'फावड़ा, करनी, पेचकस, कटर, नट-बोल्ट और रोज़मर्रा के मरम्मत औज़ार।',
  },
  {
    id: 'exp-electrical',
    slug: 'electrical-supplies',
    imageKey: 'electricalShowcase',
    isSample: false,
    titleEn: 'Electrical & Lighting',
    titleHi: 'इलेक्ट्रिकल और लाइटिंग',
    descEn: 'Wires, modular switches, sockets, LED bulbs, battens & ceiling fans.',
    descHi: 'तार, मॉड्यूलर स्विच, सॉकेट, एलईडी बल्ब, ट्यूब लाइट और सीलिंग पंखे।',
  },
  {
    id: 'exp-plumbing',
    slug: 'plumbing-pipes-fittings',
    imageKey: 'plumbingPipes',
    isSample: false,
    titleEn: 'Plumbing & Bathroom',
    titleHi: 'प्लंबिंग और बाथरूम',
    descEn: 'PVC & UPVC pipes, water taps, brass valves, showers & bath fittings.',
    descHi: 'PVC व UPVC पाइप, नल, ब्रास वाल्व, शावर और बाथरूम फिटिंग।',
  },
  {
    id: 'exp-paints',
    slug: 'paints-painting-accessories',
    imageKey: 'paintShowcase',
    isSample: false,
    titleEn: 'Paints & Painting',
    titleHi: 'पेंट्स और पेंटिंग',
    descEn: 'Interior & exterior emulsions, enamels, wall putty, brushes & rollers.',
    descHi: 'इमल्शन, एनामेल, वॉल पुट्टी, ब्रश, रोलर और पेंटिंग सहायक सामग्री।',
  },
  {
    id: 'exp-locks',
    slug: 'door-locks-security',
    imageKey: 'illus-locks',
    isSample: true,
    titleEn: 'Door Locks & Security',
    titleHi: 'ताले और सुरक्षा',
    descEn: 'Padlocks, lever handles, tower bolts, hinges & door security hardware.',
    descHi: 'ताले, हैंडल, सिटकनी, कब्ज़े और दरवाज़ों की सुरक्षा फिटिंग।',
  },
  {
    id: 'exp-household',
    slug: 'household-utility-products',
    imageKey: 'interiorShop',
    isSample: false,
    titleEn: 'Household Essentials',
    titleHi: 'घरेलू ज़रूरतें',
    descEn: 'Ropes, buckets, mops, brooms, batteries & practical everyday utilities.',
    descHi: 'रस्सी, बाल्टी, मॉप, झाड़ू, बैटरी और रोज़मर्रा के घरेलू सामान।',
  },
  {
    id: 'exp-agri',
    slug: 'seeds-agricultural-products',
    imageKey: 'illus-seeds',
    isSample: true,
    titleEn: 'Agricultural Supplies',
    titleHi: 'कृषि सामग्री',
    descEn: 'Seasonal seeds, crop-care sprayers, pesticides & farming tools.',
    descHi: 'मौसमी बीज, स्प्रेयर, कीटनाशक और खेती-बाड़ी के ज़रूरी उत्पाद।',
  },
]

export default function ExploreSection({ lang, t, onSelectCategory }) {
  return (
    <section
      aria-labelledby="explore-heading"
      className="relative overflow-hidden bg-gradient-to-b from-[#FFFEFB] via-white to-[#FAF7EF] pb-12 pt-14 sm:pb-16 sm:pt-18"
    >
      <LightAmbientBackdrop preset="departments" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Heading Row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-[#F4F6FA] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#102D59]">
              <Compass className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{t.explore?.badge || 'Curated Departments'}</span>
            </p>
            <h2
              id="explore-heading"
              className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102D59] sm:text-4xl"
            >
              {lang === 'hi' ? 'आपकी हर ज़रूरत, एक ही जगह।' : 'Explore What You Need'}
            </h2>
            <p className="font-hindi mt-1.5 text-base font-semibold text-[#173D78] sm:text-lg">
              {lang === 'hi'
                ? 'हर निर्माण की शुरुआत सही सामान से।'
                : 'आपकी हर ज़रूरत, एक ही जगह।'}
            </p>
            <div className="mt-2.5">
              <OrnamentalDivider />
            </div>
          </div>

          <p className="font-hindi max-w-sm rounded-xl border border-[#DCE4F0] bg-[#F4F6FA] px-4 py-2.5 text-xs font-semibold text-[#102D59] sm:text-right">
            {lang === 'hi'
              ? 'गुणवत्ता, भरोसा और सेवा — 2000 से।'
              : 'हर निर्माण की शुरुआत सही सामान से।'}
          </p>
        </motion.div>

        {/* Rich Editorial Department Grid */}
        <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {EXPLORE_ITEMS.map((item, idx) => {
            const imgSrc = MEDIA_MAP[item.imageKey]
            const isWide = idx === 0
            return (
              <motion.button
                key={item.id}
                type="button"
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.3) }}
                whileHover={{ y: -5, rotateX: 2.5, rotateY: -2 }}
                style={{ transformPerspective: 900 }}
                onClick={() => onSelectCategory?.(item.slug)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] text-left shadow-[0_10px_28px_-18px_rgba(16,45,89,0.22)] transition-all duration-300 hover:border-[#FFC400] hover:bg-white hover:shadow-[0_24px_44px_-18px_rgba(16,45,89,0.34)] ${
                  isWide ? 'sm:col-span-2 lg:col-span-1 xl:col-span-2' : ''
                }`}
              >
                {/* Delicate gold corner signature */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-2 top-2 z-20 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-[#FFC400]/75 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />

                <div
                  className={`relative flex w-full items-center justify-center overflow-hidden border-b border-[#EAE2D0]/60 bg-[#FAF8F2] p-2 ${
                    isWide ? 'aspect-[16/9] xl:aspect-[21/10]' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={imgSrc}
                    alt={lang === 'hi' ? item.titleHi : item.titleEn}
                    loading="lazy"
                    className="h-full w-full object-contain object-center brightness-[1.02] contrast-[1.02] transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#102D59]/18 via-transparent to-transparent"
                  />
                  <span
                    className={`absolute bottom-2.5 left-2.5 rounded-md px-2 py-0.5 text-[10px] font-semibold backdrop-blur-sm ${
                      item.isSample
                        ? 'bg-white/92 text-[#102D59]'
                        : 'bg-[#102D59]/80 text-[#FFC400]'
                    }`}
                  >
                    {item.isSample ? t.catalogue.sampleVisual : t.catalogue.shopPhoto}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4.5">
                  <div>
                    <h3 className={`font-display text-base font-extrabold text-[#102D59] sm:text-[17px] ${lang === 'hi' ? 'font-hindi' : ''}`}>
                      {lang === 'hi' ? item.titleHi : item.titleEn}
                    </h3>
                    <p className={`mt-0.5 text-xs font-semibold text-[#173D78]/85 ${lang === 'hi' ? '' : 'font-hindi'}`}>
                      {lang === 'hi' ? item.titleEn : item.titleHi}
                    </p>
                    <p className={`mt-2 text-xs leading-relaxed text-[#172033]/75 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                      {lang === 'hi' ? item.descHi : item.descEn}
                    </p>
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#102D59] transition-colors group-hover:text-[#173D78]">
                    <span>
                      {lang === 'hi' ? 'श्रेणी देखें' : 'Explore Category'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#FFC400] transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
