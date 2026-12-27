import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import {
  Calendar,
  GraduationCap,
  MapPin,
  Sprout,
  UserCheck,
} from 'lucide-react'
import { useRef } from 'react'
import { MEDIA_MAP } from '../data/media'
import LightAmbientBackdrop from './LightAmbientBackdrop'
import OrnamentalDivider from './OrnamentalDivider'

export default function OwnerSection({ settings, lang, t }) {
  const timelineRef = useRef(null)
  const reduced = useReducedMotion()

  // Subtle 3D tilt on Birendra Kumar's portrait frame
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), { stiffness: 160, damping: 22 })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-4.5, 4.5]), { stiffness: 160, damping: 22 })

  // Scroll-linked gold timeline drawing line
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 65%'],
  })
  const lineScaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 26 })
  const adminParagraphs = String(settings.ownerBio || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  const bioParagraphs = lang === 'hi' ? t.founder.paragraphs : adminParagraphs
  const timeline =
    lang === 'hi'
      ? t.founder.timeline
      : Array.isArray(settings.ownerTimeline) && settings.ownerTimeline.length > 0
        ? settings.ownerTimeline
        : t.founder.timeline

  return (
    <section
      id="founder"
      className="relative overflow-x-clip bg-[#FBF8F1] py-16 sm:py-24"
    >
      <LightAmbientBackdrop preset="story" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Authentic Portrait */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            <div
              className="relative mx-auto max-w-md lg:max-w-none"
              style={{ perspective: 1000 }}
              onMouseMove={(e) => {
                if (reduced) return
                const r = e.currentTarget.getBoundingClientRect()
                mx.set((e.clientX - r.left) / r.width - 0.5)
                my.set((e.clientY - r.top) / r.height - 0.5)
              }}
              onMouseLeave={() => {
                mx.set(0)
                my.set(0)
              }}
            >
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#FFC400]/35 via-transparent to-[#102F68]/20 blur-md"
              />
              <motion.div
                style={{
                  rotateX: reduced ? 0 : rotateX,
                  rotateY: reduced ? 0 : rotateY,
                  transformStyle: 'preserve-3d',
                }}
                className="relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_28px_60px_-22px_rgba(16,47,104,0.38)]"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#172033]">
                  <img
                    src={MEDIA_MAP.ownerBirendra}
                    alt={`${settings.ownerName}, ${t.founder.role}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top brightness-[1.03] contrast-[1.03]"
                  />
                </div>
                <div className="bg-[#102F68] px-5 py-4 text-white">
                  <p className="font-display text-lg font-extrabold">
                    {settings.ownerName}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#FFC400]">
                    {t.founder.role} · {settings.businessName}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 border-t border-white/15 pt-3 text-[11px] font-medium text-[#DCE4F0]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
                      {t.founder.roots}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#FFC400]" />
                      {t.founder.est} {settings.established}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Verified Story + Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <UserCheck className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{t.founder.badge}</span>
            </p>

            <h2
              className={`font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl ${
                lang === 'hi' ? 'font-hindi' : ''
              }`}
            >
              {t.founder.titlePrefix} {settings.ownerName}
            </h2>
            <div className="mt-2.5">
              <OrnamentalDivider />
            </div>

            <p className={`mt-3 text-base font-bold text-[#1A428A] sm:text-lg ${lang === 'hi' ? 'font-hindi' : 'font-display'}`}>
              {t.founder.subtitle}
            </p>

            <div className={`mt-5 space-y-4 text-sm leading-relaxed text-[#172033]/85 sm:text-base ${lang === 'hi' ? 'font-hindi' : ''}`}>
              {bioParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <GraduationCap className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.founder.eduTitle}
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  {t.founder.eduMain}
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  {t.founder.eduSub}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <Calendar className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.founder.estTitle}
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  {settings.established}
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  {t.founder.estSub}
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <Sprout className="h-3.5 w-3.5 text-[#FFC400]" />
                  {t.founder.multiTitle}
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  {t.founder.multiMain}
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  {t.founder.multiSub}
                </p>
              </div>
            </div>

            {timeline.length > 0 && (
              <div
                ref={timelineRef}
                className="mt-7 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6"
              >
                <h3 className="font-display mb-4 text-base font-extrabold text-[#102F68]">
                  {t.founder.milestones}
                </h3>

                <div className="relative pl-5">
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-0 top-1 w-0.5 rounded-full bg-[#DCE4F0]"
                  />
                  {!reduced && (
                    <motion.span
                      aria-hidden="true"
                      style={{ scaleY: lineScaleY, transformOrigin: 'top center' }}
                      className="absolute bottom-1 left-0 top-1 w-0.5 rounded-full bg-gradient-to-b from-[#FFC400] via-[#173D78] to-[#FFC400]"
                    />
                  )}
                  <ol className="relative space-y-4">
                    {timeline.map((step, i) => (
                      <motion.li
                        key={step.id}
                        initial={{ opacity: 0, x: reduced ? 0 : 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, amount: 0.35 }}
                        transition={{ duration: 0.35, delay: i * 0.05 }}
                        className="relative"
                      >
                        <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white bg-[#FFC400] shadow-sm" />
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#102F68]/70">
                          {step.year}
                        </p>
                        <h4 className={`font-display text-sm font-bold text-[#102F68] ${lang === 'hi' ? 'font-hindi' : ''}`}>
                          {step.title}
                        </h4>
                        <p className={`mt-0.5 text-xs leading-relaxed text-[#172033]/75 ${lang === 'hi' ? 'font-hindi' : ''}`}>
                          {step.description}
                        </p>
                      </motion.li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            <div className="mt-6 rounded-2xl border border-[#102F68]/15 bg-[#102F68] px-5 py-4 text-white shadow-md">
              <p className="font-display text-sm font-extrabold tracking-wide text-[#FFC400] sm:text-base">
                {t.founder.closingLine} {settings.established}.
              </p>
              <p className="font-hindi mt-1 text-sm italic text-[#DCE4F0] sm:text-[15px]">
                {t.founder.closingHindi}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
