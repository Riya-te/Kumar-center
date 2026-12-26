import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, MessageCircle, Phone } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'

gsap.registerPlugin(ScrollTrigger)

const ShowcaseScene3D = lazy(() => import('./ShowcaseScene3D'))

const STAGES = [
  {
    id: 'hardware',
    indexLabel: '01',
    photoKey: 'handTools',
    en: {
      eyebrow: 'Stage 01 · Hardware & Tools',
      title: 'Built on Trust Since 2000',
      subtitle: 'वर्षों का विश्वास, आपकी सेवा में।',
      desc: 'Wrenches, hammers, screwdrivers, pliers, nuts, bolts, and everyday repair tools selected for real work.',
    },
    hi: {
      eyebrow: 'चरण 01 · हार्डवेयर और औज़ार',
      title: 'वर्षों का विश्वास, आपकी सेवा में।',
      subtitle: 'Built on Trust Since 2000',
      desc: 'रिंच, हथौड़े, पेचकस, प्लास, नट-बोल्ट और रोज़मर्रा के मरम्मत कार्यों के लिए भरोसेमंद औज़ार।',
    },
  },
  {
    id: 'electrical',
    indexLabel: '02',
    photoKey: 'electricalShowcase',
    en: {
      eyebrow: 'Stage 02 · Electrical & Lighting',
      title: 'Powering Every Home Safely',
      subtitle: 'उजाला, सुरक्षा और गुणवत्ता।',
      desc: 'LED lighting, modular switches, sockets, plugs, wire coils, and reliable electrical essentials.',
    },
    hi: {
      eyebrow: 'चरण 02 · इलेक्ट्रिकल और लाइटिंग',
      title: 'हर घर के लिए सुरक्षित बिजली समाधान',
      subtitle: 'उजाला, सुरक्षा और गुणवत्ता।',
      desc: 'एलईडी बल्ब, मॉड्यूलर स्विच, सॉकेट, प्लग, वायर कॉइल और आवश्यक इलेक्ट्रिकल सामग्री।',
    },
  },
  {
    id: 'plumbing',
    indexLabel: '03',
    photoKey: 'plumbingPipes',
    en: {
      eyebrow: 'Stage 03 · Plumbing & Bathroom',
      title: 'Durable Water & Bath Solutions',
      subtitle: 'मज़बूत फिटिंग, लंबे समय का भरोसा।',
      desc: 'Chrome taps, rain showers, brass valves, PVC pipes, and dependable bathroom accessories.',
    },
    hi: {
      eyebrow: 'चरण 03 · प्लंबिंग और बाथरूम',
      title: 'टिकाऊ पानी और बाथरूम फिटिंग',
      subtitle: 'मज़बूत फिटिंग, लंबे समय का भरोसा।',
      desc: 'क्रोम नल, शावर हेड, ब्रास वाल्व, PVC पाइप और उपयोगी बाथरूम एक्सेसरीज़।',
    },
  },
  {
    id: 'paints',
    indexLabel: '04',
    photoKey: 'paintShowcase',
    en: {
      eyebrow: 'Stage 04 · Paints & Finishing',
      title: 'Colour & Finish That Lasts',
      subtitle: 'हर निर्माण की शुरुआत सही सामान से।',
      desc: 'Interior & exterior emulsions, enamels, wall putty, brushes, rollers, and painting accessories.',
    },
    hi: {
      eyebrow: 'चरण 04 · पेंट्स और फ़िनिशिंग',
      title: 'रंग और फ़िनिश जो लंबे समय तक रहे',
      subtitle: 'हर निर्माण की शुरुआत सही सामान से।',
      desc: 'इमल्शन, एनामेल, वॉल पुट्टी, ब्रश, रोलर और पेंटिंग के सभी आवश्यक सामान।',
    },
  },
  {
    id: 'store',
    indexLabel: '05',
    photoKey: 'exteriorHero',
    en: {
      eyebrow: 'Stage 05 · Getalsud Bazar, Ranchi',
      title: 'Kumar Center',
      subtitle: 'Serving Getalsud Since 2000 · गुणवत्ता, भरोसा और सेवा।',
      desc: 'Visit our physical store every day from 7:00 AM to 8:00 PM at Getalsud Bazar, Angara, Ranchi – 835103.',
    },
    hi: {
      eyebrow: 'चरण 05 · गेतलसूद बाज़ार, रांची',
      title: 'कुमार सेंटर',
      subtitle: '2000 से गेतलसूद की सेवा में · गुणवत्ता, भरोसा और सेवा।',
      desc: 'गेतलसूद बाज़ार, अनगड़ा, रांची – 835103 पर प्रतिदिन सुबह 7:00 से रात 8:00 बजे तक पधारें।',
    },
  },
]

function StaticPhotoStage({ stage }) {
  const src = MEDIA_MAP[stage.photoKey]
  return (
    <div className="relative h-full w-full flex items-center justify-center p-4 sm:p-8">
      <motion.div
        key={stage.id}
        initial={{ opacity: 0, scale: 0.94, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: -12 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl overflow-hidden rounded-3xl border border-[#FFC400]/40 bg-[#0B214B] p-1.5 shadow-[0_32px_68px_-20px_rgba(4,14,34,0.85)]"
      >
        <div className="aspect-[4/3] overflow-hidden rounded-2xl">
          <img
            src={src}
            alt={stage.en.eyebrow}
            className="h-full w-full object-cover brightness-[1.04]"
          />
        </div>
      </motion.div>
    </div>
  )
}

export default function CinematicShowcase({ settings, lang }) {
  const sectionRef = useRef(null)
  const progressRef = useRef(0)
  const reduced = useReducedMotion()

  const [activeStage, setActiveStage] = useState(0)
  const [scrollPct, setScrollPct] = useState(0)
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  )
  const [webglReady] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      const canvas = document.createElement('canvas')
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      )
    } catch {
      return false
    }
  })

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)')
    const check = (e) => setIsMobile(e.matches)
    mq.addEventListener('change', check)
    return () => mq.removeEventListener('change', check)
  }, [])

  // GSAP ScrollTrigger controlling 3D progress smoothly without DOM hijacking
  useEffect(() => {
    if (reduced || !sectionRef.current) return

    const st = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.5,
      onUpdate: (self) => {
        const p = self.progress
        progressRef.current = p
        setScrollPct(Math.round(p * 100))
        const nextIdx =
          p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.85 ? 3 : 4
        setActiveStage((prev) => (prev === nextIdx ? prev : nextIdx))
      },
    })

    return () => st.kill()
  }, [reduced])

  const jumpToStage = (idx) => {
    setActiveStage(idx)
    const targetP = [0.08, 0.31, 0.53, 0.75, 0.96][idx]
    progressRef.current = targetP
    setScrollPct(Math.round(targetP * 100))

    if (reduced || !sectionRef.current) return
    const rect = sectionRef.current.getBoundingClientRect()
    const startTop = window.scrollY + rect.top
    const scrollable = sectionRef.current.offsetHeight - window.innerHeight
    if (scrollable > 0) {
      window.scrollTo({
        top: startTop + scrollable * targetP,
        behavior: 'smooth',
      })
    }
  }

  const stage = STAGES[activeStage]
  const copy = lang === 'hi' ? stage.hi : stage.en
  const use3D = webglReady && !reduced && !isMobile
  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I explored your 3D showcase and would like to enquire.`,
  )

  return (
    <section
      id="showcase-3d"
      ref={sectionRef}
      aria-label="Everything Your Home Needs 3D Showcase"
      className={`relative bg-[#0B214B] text-white ${
        reduced ? 'py-16' : 'h-[420vh] md:h-[460vh]'
      }`}
    >
      <div
        className={`${
          reduced
            ? 'relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'
            : 'sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden'
        }`}
      >
        {/* Cinematic Deep Navy & Gold Studio Background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_70%_48%,rgba(23,61,120,0.88),transparent_68%),radial-gradient(ellipse_45%_40%_at_18%_22%,rgba(255,196,0,0.12),transparent_62%),linear-gradient(150deg,#102D59_0%,#071530_100%)]"
        />
        <div
          aria-hidden="true"
          className="architectural-grid pointer-events-none absolute inset-0 opacity-45"
        />

        {/* Top Section Eyebrow + Scroll Progress Indicator */}
        <div className="relative z-20 mx-auto w-full max-w-7xl px-4 pt-16 sm:px-6 md:pt-8 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-[#FFC400]">
                {lang === 'hi'
                  ? 'आपके घर और निर्माण की हर ज़रूरत।'
                  : 'Everything Your Home Needs'}
              </p>
              <p className="font-hindi text-[11px] text-[#DCE4F0]/80">
                {lang === 'hi'
                  ? 'नीचे स्क्रॉल करके सभी चरण देखें'
                  : 'Scroll to explore · आपके घर और निर्माण की हर ज़रूरत।'}
              </p>
            </div>
            <div className="flex items-center gap-2.5 text-xs font-bold text-[#DCE4F0]">
              <span className="font-display text-[#FFC400]">
                {stage.indexLabel} / 05
              </span>
              <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${Math.max(8, scrollPct)}%` }}
                  className="h-full rounded-full bg-[#FFC400] transition-all duration-150"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Split Layout: Left Story + Right 3D Stage */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-6 px-4 py-6 sm:px-6 md:grid-cols-12 md:gap-8 lg:px-8">
          {/* Left Changing Headings, Story & Stage Controls */}
          <div className="md:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${stage.id}-${lang}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="inline-flex items-center gap-2 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/12 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFC400]">
                  {copy.eyebrow}
                </p>

                <h2
                  className={`font-display mt-3 text-3xl font-extrabold leading-[1.08] tracking-[-0.025em] text-white sm:text-4xl lg:text-[2.85rem] ${
                    lang === 'hi' ? 'font-hindi tracking-normal' : ''
                  }`}
                >
                  {copy.title}
                </h2>

                <p className="font-hindi mt-2 text-sm font-semibold text-[#FFC400] sm:text-base">
                  {copy.subtitle}
                </p>

                <p
                  className={`mt-3 max-w-md text-sm leading-relaxed text-[#DCE4F0] sm:text-base ${
                    lang === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {copy.desc}
                </p>

                {/* Stage 5 CTAs */}
                {activeStage === 4 && (
                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <a
                      href="#products"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FFC400] px-5 text-xs font-extrabold text-[#102D59] shadow-lg transition hover:bg-[#FFD02C] sm:text-sm"
                    >
                      <span>{lang === 'hi' ? 'उत्पाद देखें' : 'Explore Products'}</span>
                      <ArrowRight className="h-4 w-4" />
                    </a>
                    <a
                      href="#contact"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 text-xs font-bold text-white backdrop-blur-sm transition hover:border-[#FFC400] sm:text-sm"
                    >
                      <Phone className="h-4 w-4 text-[#FFC400]" />
                      <span>{lang === 'hi' ? 'संपर्क करें' : 'Contact the Owner'}</span>
                    </a>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#FFC400]/50 bg-[#FFC400]/15 px-4 text-xs font-bold text-[#FFC400] transition hover:bg-[#FFC400] hover:text-[#102D59] sm:text-sm"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>{lang === 'hi' ? 'व्हाट्सऐप पूछताछ' : 'WhatsApp Enquiry'}</span>
                    </a>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Clickable 5-Stage Progress Navigation Pills */}
            <div className="mt-7 flex flex-wrap gap-2">
              {STAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jumpToStage(idx)}
                  aria-label={`Jump to ${st.en.eyebrow}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                    activeStage === idx
                      ? 'border-[#FFC400] bg-[#FFC400] text-[#102D59] shadow-sm'
                      : 'border-white/15 bg-white/[0.06] text-[#DCE4F0] hover:border-[#FFC400]/50 hover:text-white'
                  }`}
                >
                  <span>{st.indexLabel}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Large 3D Composition / Stage 5 Real Storefront Reveal */}
          <div className="relative h-[320px] w-full sm:h-[400px] md:col-span-7 md:h-[70svh]">
            {/* 3D Canvas visible cleanly across Stages 1–4, gracefully yields on Stage 5 */}
            {use3D && (
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  activeStage === 4 ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
              >
                <Suspense fallback={<StaticPhotoStage stage={stage} />}>
                  <ShowcaseScene3D
                    progressRef={progressRef}
                    compact={isMobile}
                    fallback={<StaticPhotoStage stage={stage} />}
                  />
                </Suspense>
              </div>
            )}

            {/* Mobile / Reduced-motion / No-WebGL graceful real photo fallback */}
            {!use3D && activeStage < 4 && (
              <div className="absolute inset-0">
                <AnimatePresence mode="wait">
                  <StaticPhotoStage stage={stage} key={stage.id} />
                </AnimatePresence>
              </div>
            )}

            {/* Stage 5: Real Kumar Center Exterior & Interior Layered Reveal */}
            <AnimatePresence>
              {activeStage === 4 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 18 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative flex h-full w-full items-center justify-center p-2 sm:p-6"
                >
                  <div className="relative w-full max-w-xl">
                    <div className="relative overflow-hidden rounded-3xl border border-[#FFC400]/50 bg-[#0B214B] p-1.5 shadow-[0_34px_72px_-18px_rgba(4,14,34,0.9)]">
                      <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 z-20 h-5 w-5 border-l-2 border-t-2 border-[#FFC400]" />
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-3 right-3 z-20 h-5 w-5 border-b-2 border-r-2 border-[#FFC400]" />
                      <div className="aspect-[16/10] overflow-hidden rounded-2xl">
                        <img
                          src={MEDIA_MAP.exteriorHero}
                          alt="Kumar Center storefront in Getalsud Bazar, Ranchi"
                          className="h-full w-full object-cover brightness-[1.05]"
                        />
                      </div>
                    </div>

                    <div className="absolute -bottom-6 -left-3 hidden w-[44%] overflow-hidden rounded-2xl border-2 border-white bg-white shadow-2xl sm:block">
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={MEDIA_MAP.interiorShop}
                          alt="Kumar Center stocked interior shelves"
                          className="h-full w-full object-cover brightness-[1.05]"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
