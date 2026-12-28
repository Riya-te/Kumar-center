import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowRight, MessageCircle, Phone } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { MEDIA_MAP } from '../data/media'
import { buildWhatsAppLink } from '../lib/api'
import IndustrialBackdrop from './IndustrialBackdrop'

gsap.registerPlugin(ScrollTrigger)
// Prevent mobile browser address-bar show/hide from jittering ScrollTrigger positions
ScrollTrigger.config({ ignoreMobileResize: true })

const ShowcaseScene3D = lazy(() => import('./ShowcaseScene3D'))

const STAGES = [
  {
    id: 'hardware',
    indexLabel: '01',
    photoKey: 'handTools',
    callouts: {
      en: [
        { pos: 'left-[2%] top-[14%]', align: 'right', title: 'Chrome Wrench', sub: 'Adjustable jaw & grip' },
        { pos: 'right-[2%] top-[22%]', align: 'left', title: 'Claw Hammer', sub: 'Forged steel head' },
        { pos: 'left-[4%] bottom-[16%]', align: 'right', title: 'Fasteners & Pliers', sub: 'Nuts, bolts & screws' },
      ],
      hi: [
        { pos: 'left-[2%] top-[14%]', align: 'right', title: 'क्रोम रिंच', sub: 'एडजस्टेबल ग्रिप' },
        { pos: 'right-[2%] top-[22%]', align: 'left', title: 'हथौड़ा', sub: 'मज़बूत स्टील हेड' },
        { pos: 'left-[4%] bottom-[16%]', align: 'right', title: 'फास्टनर्स व प्लास', sub: 'नट, बोल्ट व स्क्रू' },
      ],
    },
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
    callouts: {
      en: [
        { pos: 'left-[2%] top-[16%]', align: 'right', title: 'Modular Switches', sub: 'Sockets & accessories' },
        { pos: 'right-[2%] top-[18%]', align: 'left', title: 'LED Lighting', sub: 'Heat-sink housing' },
        { pos: 'right-[3%] bottom-[18%]', align: 'left', title: 'Copper Wiring', sub: 'Coils & 3-pin plugs' },
      ],
      hi: [
        { pos: 'left-[2%] top-[16%]', align: 'right', title: 'मॉड्यूलर स्विच', sub: 'सॉकेट व एक्सेसरीज़' },
        { pos: 'right-[2%] top-[18%]', align: 'left', title: 'एलईडी लाइटिंग', sub: 'टिकाऊ बॉडी' },
        { pos: 'right-[3%] bottom-[18%]', align: 'left', title: 'कॉपर वायरिंग', sub: 'कॉइल व प्लग' },
      ],
    },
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
    callouts: {
      en: [
        { pos: 'left-[2%] top-[18%]', align: 'right', title: 'Chrome Water Tap', sub: 'Smooth flow spout' },
        { pos: 'right-[2%] top-[16%]', align: 'left', title: 'Rain Shower', sub: 'Bathroom fixtures' },
        { pos: 'right-[4%] bottom-[18%]', align: 'left', title: 'Brass Valves', sub: 'PVC pipes & elbows' },
      ],
      hi: [
        { pos: 'left-[2%] top-[18%]', align: 'right', title: 'क्रोम नल', sub: 'सुचारू पानी बहाव' },
        { pos: 'right-[2%] top-[16%]', align: 'left', title: 'रेन शावर', sub: 'बाथरूम फिटिंग' },
        { pos: 'right-[4%] bottom-[18%]', align: 'left', title: 'ब्रास वाल्व', sub: 'PVC पाइप व एल्बो' },
      ],
    },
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
    callouts: {
      en: [
        { pos: 'left-[2%] top-[16%]', align: 'right', title: 'Brushes & Putty', sub: 'Surface prep tools' },
        { pos: 'right-[2%] top-[18%]', align: 'left', title: 'Paint Rollers', sub: 'Even coat finish' },
        { pos: 'left-[3%] bottom-[16%]', align: 'right', title: 'Colour Swatches', sub: 'Interior & exterior' },
      ],
      hi: [
        { pos: 'left-[2%] top-[16%]', align: 'right', title: 'ब्रश व पुट्टी', sub: 'दीवार तैयारी औज़ार' },
        { pos: 'right-[2%] top-[18%]', align: 'left', title: 'पेंट रोलर', sub: 'समान फ़िनिश' },
        { pos: 'left-[3%] bottom-[16%]', align: 'right', title: 'रंग विकल्प', sub: 'अंदरूनी व बाहरी' },
      ],
    },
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
    callouts: {
      en: [],
      hi: [],
    },
    en: {
      eyebrow: 'Stage 05 · Household, Agriculture & Store',
      title: 'Kumar Center',
      subtitle: 'Serving Getalsud Since 2000 · गुणवत्ता, भरोसा और सेवा।',
      desc: 'From household utility & agricultural supplies to hardware, visit our real physical store daily (7:00 AM – 8:00 PM) at Getalsud Bazar, Angara, Ranchi – 835103.',
    },
    hi: {
      eyebrow: 'चरण 05 · घरेलू, कृषि सामग्री और स्टोर',
      title: 'कुमार सेंटर',
      subtitle: '2000 से गेतलसूद की सेवा में · गुणवत्ता, भरोसा और सेवा।',
      desc: 'घरेलू उपयोग, कृषि सामग्री से लेकर हार्डवेयर तक—गेतलसूद बाज़ार, अनगड़ा, रांची – 835103 पर प्रतिदिन सुबह 7:00 से रात 8:00 बजे तक पधारें।',
    },
  },
]

function StaticPhotoStage({ stage }) {
  const src = MEDIA_MAP[stage.photoKey]
  return (
    <div className="relative flex h-full w-full items-center justify-center p-4 sm:p-8">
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
  const progressBarRef = useRef(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const pointerRafRef = useRef(null)
  const reduced = useReducedMotion()

  const [activeStage, setActiveStage] = useState(0)
  const [pointer, setPointer] = useState({ x: 0, y: 0 })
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

  // GSAP ScrollTrigger controlling 3D progress smoothly without scroll hijacking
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
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${Math.max(8, Math.round(p * 100))}%`
        }
        const nextIdx =
          p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.85 ? 3 : 4
        setActiveStage((prev) => (prev === nextIdx ? prev : nextIdx))
      },
    })

    return () => {
      st.kill()
      if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
    }
  }, [reduced])

  const jumpToStage = (idx) => {
    setActiveStage(idx)
    const targetP = [0.08, 0.31, 0.53, 0.75, 0.96][idx]
    progressRef.current = targetP
    if (progressBarRef.current) {
      progressBarRef.current.style.width = `${Math.max(8, Math.round(targetP * 100))}%`
    }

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

  const handleMouseMove = (e) => {
    if (reduced || isMobile) return
    const r = e.currentTarget.getBoundingClientRect()
    const next = {
      x: (e.clientX - r.left) / r.width - 0.5,
      y: (e.clientY - r.top) / r.height - 0.5,
    }
    pointerRef.current = next
    if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
    pointerRafRef.current = requestAnimationFrame(() => setPointer(next))
  }

  const handleMouseLeave = () => {
    const reset = { x: 0, y: 0 }
    pointerRef.current = reset
    if (pointerRafRef.current) cancelAnimationFrame(pointerRafRef.current)
    setPointer(reset)
  }

  const stage = STAGES[activeStage]
  const copy = lang === 'hi' ? stage.hi : stage.en
  const callouts = lang === 'hi' ? stage.callouts.hi : stage.callouts.en
  const use3D = webglReady && !reduced
  const waUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `Hello ${settings.businessName}, I explored your 3D showcase and would like to enquire.`,
  )

  return (
    <section
      id="showcase-3d"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label="Everything Your Home Needs 3D Showcase"
      className={`relative bg-[#071530] text-white ${
        reduced ? 'py-16' : 'h-[400vh] md:h-[460vh]'
      }`}
    >
      <div
        className={`${
          reduced
            ? 'relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8'
            : 'sticky top-0 flex h-[100svh] w-full flex-col justify-center overflow-hidden'
        }`}
      >
        {/* Base deep navy industrial showroom surface */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(155deg,#102D59_0%,#0B214B_48%,#06132B_100%)]"
        />

        {/* Live Reusable Animated Industrial Background (stage-reactive) */}
        <IndustrialBackdrop
          variant="dark"
          intensity="rich"
          accent={stage.id}
          pointer={pointer}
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
                  ref={progressBarRef}
                  style={{ width: '8%' }}
                  className="h-full rounded-full bg-[#FFC400] transition-all duration-150"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Main Split Layout: Same identity & 3D stage across desktop, tablet and mobile */}
        <div className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 content-center items-center gap-3 px-4 py-3 sm:gap-5 sm:px-6 md:grid-cols-12 md:gap-8 md:py-6 lg:px-8">
          {/* Left Changing Headings, Story & Stage Controls */}
          <div className="md:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${stage.id}-${lang}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <p className="inline-flex items-center gap-2 rounded-full border border-[#FFC400]/40 bg-[#FFC400]/12 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#FFC400] sm:px-3.5 sm:text-[11px]">
                  {copy.eyebrow}
                </p>

                <h2
                  className={`font-display mt-2 text-2xl font-extrabold leading-[1.08] tracking-[-0.025em] text-white sm:mt-3 sm:text-4xl lg:text-[2.85rem] ${
                    lang === 'hi' ? 'font-hindi tracking-normal' : ''
                  }`}
                >
                  {copy.title}
                </h2>

                <p className="font-hindi mt-1.5 text-xs font-semibold text-[#FFC400] sm:mt-2 sm:text-base">
                  {copy.subtitle}
                </p>

                <p
                  className={`mt-2 max-w-md text-xs leading-relaxed text-[#DCE4F0] sm:mt-3 sm:text-base ${
                    lang === 'hi' ? 'font-hindi' : ''
                  }`}
                >
                  {copy.desc}
                </p>

                {/* Stage 5 CTAs */}
                {activeStage === 4 && (
                  <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-2.5">
                    <Link
                      to="/products"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#FFC400] px-4 text-xs font-extrabold text-[#102D59] shadow-lg transition hover:bg-[#FFD02C] sm:min-h-[44px] sm:gap-2 sm:px-5 sm:text-sm"
                    >
                      <span>{lang === 'hi' ? 'उत्पाद देखें' : 'Explore Products'}</span>
                      <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </Link>
                    <Link
                      to="/contact"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 text-xs font-bold text-white backdrop-blur-sm transition hover:border-[#FFC400] sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-sm"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#FFC400] sm:h-4 sm:w-4" />
                      <span>{lang === 'hi' ? 'संपर्क करें' : 'Contact the Owner'}</span>
                    </Link>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#FFC400]/50 bg-[#FFC400]/15 px-3.5 text-xs font-bold text-[#FFC400] transition hover:bg-[#FFC400] hover:text-[#102D59] sm:min-h-[44px] sm:gap-2 sm:px-4 sm:text-sm"
                    >
                      <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      <span>{lang === 'hi' ? 'व्हाट्सऐप पूछताछ' : 'WhatsApp Enquiry'}</span>
                    </a>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Clickable 5-Stage Progress Navigation Pills */}
            <div className="mt-4 flex flex-wrap gap-1.5 sm:mt-7 sm:gap-2">
              {STAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => jumpToStage(idx)}
                  aria-label={`Jump to ${st.en.eyebrow}`}
                  className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition ${
                    activeStage === idx
                      ? 'border-[#FFC400] bg-[#FFC400] text-[#102D59] shadow-sm'
                      : 'border-white/15 bg-white/[0.06] text-[#DCE4F0] hover:border-[#FFC400]/50 hover:text-white'
                  }`}
                >
                  <span>{st.indexLabel}</span>
                </button>
              ))}
            </div>

            {/* Subtle honest exhibition caption */}
            <p className="mt-3 text-[10px] font-medium tracking-wide text-[#DCE4F0]/55">
              {activeStage === 4
                ? lang === 'hi'
                  ? 'वास्तविक कुमार सेंटर दुकान की तस्वीरें · 3D परिवेश संकेतात्मक है'
                  : 'Real Kumar Center shop photos · Surrounding 3D models are illustrative'
                : lang === 'hi'
                  ? 'इंटरैक्टिव 3D प्रदर्शनी मॉडल (संकेतात्मक दृश्य)'
                  : 'Interactive 3D exhibition models (illustrative visual)'}
            </p>
          </div>

          {/* Right Large 3D Exhibition / Stage 5 Real Storefront Reveal */}
          <div className="relative h-[38svh] min-h-[250px] w-full sm:h-[44svh] md:col-span-7 md:h-[70svh]">
            {/* Real 3D Canvas active across desktop, tablet AND mobile (even lightly framing Stage 05!) */}
            {use3D && (
              <div
                className={`absolute inset-0 transition-opacity duration-700 ${
                  activeStage === 4 ? 'opacity-85' : 'opacity-100'
                }`}
              >
                <Suspense fallback={<StaticPhotoStage stage={stage} />}>
                  <ShowcaseScene3D
                    progressRef={progressRef}
                    pointerRef={pointerRef}
                    compact={isMobile}
                    fallback={<StaticPhotoStage stage={stage} />}
                  />
                </Suspense>
              </div>
            )}

            {/* Floating technical callout labels with hairline connector lines (desktop & tablet) */}
            {use3D && callouts.length > 0 && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`callouts-${stage.id}-${lang}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 hidden lg:block"
                >
                  {callouts.map((c, idx) => (
                    <motion.div
                      key={c.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      className={`absolute flex items-center gap-2 ${c.pos} ${
                        c.align === 'left' ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className={`rounded-lg border border-white/15 bg-[#071530]/75 px-2.5 py-1.5 backdrop-blur-md ${
                          c.align === 'right' ? 'text-right' : 'text-left'
                        }`}
                      >
                        <p className="font-display text-[11px] font-bold leading-tight text-white">
                          {c.title}
                        </p>
                        <p className="text-[10px] leading-tight text-[#FFC400]/85">
                          {c.sub}
                        </p>
                      </div>
                      <span className="h-px w-8 bg-gradient-to-r from-[#FFC400]/75 to-white/20" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#FFC400] shadow-[0_0_8px_rgba(255,196,0,0.85)]" />
                    </motion.div>
                  ))}
                </motion.div>
              </AnimatePresence>
            )}

            {/* Static fallback ONLY when WebGL unavailable or reduced-motion enabled */}
            {!use3D && activeStage < 4 && (
              <div className="absolute inset-0">
                <AnimatePresence mode="wait">
                  <StaticPhotoStage stage={stage} key={stage.id} />
                </AnimatePresence>
              </div>
            )}

            {/* Stage 5: Real Kumar Center Exterior & Interior Layered Reveal (framed by warm 3D models) */}
            <AnimatePresence>
              {activeStage === 4 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 14 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-20 flex h-full w-full items-center justify-center p-2 sm:p-8"
                >
                  <div className="relative w-full max-w-lg pb-4 sm:pb-6">
                    <div className="relative overflow-hidden rounded-2xl border border-[#FFC400]/55 bg-[#0B214B]/95 p-1 shadow-[0_28px_60px_-18px_rgba(4,14,34,0.92)] sm:rounded-3xl sm:p-1.5">
                      <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-4 w-4 border-l-2 border-t-2 border-[#FFC400] sm:left-3 sm:top-3 sm:h-5 sm:w-5" />
                      <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-4 w-4 border-b-2 border-r-2 border-[#FFC400] sm:bottom-3 sm:right-3 sm:h-5 sm:w-5" />
                      <div className="aspect-[16/10] overflow-hidden rounded-xl sm:rounded-2xl">
                        <img
                          src={MEDIA_MAP.exteriorHero}
                          alt="Kumar Center storefront in Getalsud Bazar, Ranchi"
                          className="h-full w-full object-cover brightness-[1.05]"
                        />
                      </div>
                    </div>

                    <div className="absolute bottom-0 left-2 w-[40%] overflow-hidden rounded-xl border-2 border-white bg-white shadow-2xl sm:-bottom-4 sm:-left-3 sm:w-[44%] sm:rounded-2xl">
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
