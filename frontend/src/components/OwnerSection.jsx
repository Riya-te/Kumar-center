import { motion } from 'framer-motion'
import {
  Calendar,
  GraduationCap,
  MapPin,
  Sprout,
  UserCheck,
} from 'lucide-react'
import { MEDIA_MAP } from '../data/media'

export default function OwnerSection({ settings, lang }) {
  const timeline = Array.isArray(settings.ownerTimeline)
    ? settings.ownerTimeline
    : []

  const bioParagraphs = String(settings.ownerBio || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)

  return (
    <section
      id="founder"
      className="architectural-grid-light relative overflow-hidden bg-[#F4F6FA] py-16 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Authentic Portrait + Signature Card */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6 }}
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#FFC400]/35 via-transparent to-[#102F68]/20 blur-md"
              />
              <div className="relative overflow-hidden rounded-3xl border-4 border-white bg-white shadow-[0_28px_60px_-22px_rgba(16,47,104,0.38)]">
                <div className="aspect-[3/4] overflow-hidden bg-[#172033]">
                  <img
                    src={MEDIA_MAP.ownerBirendra}
                    alt={`${settings.ownerName}, Founder of ${settings.businessName}`}
                    loading="lazy"
                    className="h-full w-full object-cover object-top brightness-[1.03] contrast-[1.03]"
                  />
                </div>
                <div className="bg-[#102F68] px-5 py-4 text-white">
                  <p className="font-display text-lg font-extrabold">
                    {settings.ownerName}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-[#FFC400]">
                    Founder &amp; Proprietor · {settings.businessName}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-white/15 pt-3 text-[11px] font-medium text-[#DCE4F0]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#FFC400]" />
                      Bihar → Getalsud, Ranchi
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#FFC400]" />
                      Est. {settings.established}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Verified Story + Journey Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <p className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE4F0] bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#102F68]">
              <UserCheck className="h-3.5 w-3.5 text-[#FFC400]" />
              <span>{lang === 'hi' ? 'हमारी कहानी' : 'Our Story'}</span>
            </p>

            <h2 className="font-display mt-3 text-3xl font-extrabold tracking-[-0.025em] text-[#102F68] sm:text-4xl">
              The Journey of {settings.ownerName}
            </h2>

            <p className="font-display mt-2 text-base font-bold text-[#1A428A] sm:text-lg">
              A Journey Built on Hard Work, Determination and Trust
            </p>

            {/* Story Paragraphs */}
            <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#172033]/85 sm:text-base">
              {bioParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            {/* Verified Highlight Cards */}
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <GraduationCap className="h-3.5 w-3.5 text-[#FFC400]" />
                  Education
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  Graduate, Ranchi
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  Diploma in Agriculture
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <Calendar className="h-3.5 w-3.5 text-[#FFC400]" />
                  Established
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  {settings.established}
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  Getalsud Bazar, Angara
                </p>
              </div>
              <div className="rounded-xl border border-[#DCE4F0] bg-white p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                  <Sprout className="h-3.5 w-3.5 text-[#FFC400]" />
                  Multi-Category
                </p>
                <p className="font-display mt-1 text-sm font-extrabold text-[#102F68]">
                  Home &amp; Agri Needs
                </p>
                <p className="text-[11px] text-[#172033]/70">
                  Hardware, seeds, pesticides &amp; more
                </p>
              </div>
            </div>

            {/* Journey Timeline */}
            {timeline.length > 0 && (
              <div className="mt-7 rounded-2xl border border-[#DCE4F0] bg-white p-5 sm:p-6">
                <h3 className="font-display mb-4 text-base font-extrabold text-[#102F68]">
                  Milestones
                </h3>

                <ol className="relative space-y-4 border-l-2 border-[#DCE4F0] pl-5">
                  {timeline.map((step) => (
                    <li key={step.id} className="relative">
                      <span
                        className={`absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white ${
                          step.isPlaceholder ? 'bg-[#DCE4F0]' : 'bg-[#FFC400]'
                        }`}
                      />
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#102F68]/70">
                        {step.year}
                      </p>
                      <h4 className="font-display text-sm font-bold text-[#102F68]">
                        {step.title}
                      </h4>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#172033]/75">
                        {step.description}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            {/* Closing Signature Banner */}
            <div className="mt-6 rounded-2xl border border-[#102F68]/15 bg-[#102F68] px-5 py-4 text-white shadow-md">
              <p className="font-display text-sm font-extrabold tracking-wide text-[#FFC400] sm:text-base">
                Kumar Center — Serving Getalsud Since {settings.established}.
              </p>
              <p className="font-hindi mt-1 text-sm italic text-[#DCE4F0] sm:text-[15px]">
                आपका अपना कुमार सेंटर — विश्वास और सेवा की पहचान।
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
