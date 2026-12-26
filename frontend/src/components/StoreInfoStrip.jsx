import { motion } from 'framer-motion'
import {
  Banknote,
  CalendarClock,
  PhoneCall,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { getShopOpenStatus } from '../lib/hours'
import LightAmbientBackdrop from './LightAmbientBackdrop'

export default function StoreInfoStrip({ settings, lang, t }) {
  const [status, setStatus] = useState(() =>
    getShopOpenStatus(settings.openHour, settings.closeHour),
  )

  useEffect(() => {
    const id = setInterval(
      () => setStatus(getShopOpenStatus(settings.openHour, settings.closeHour)),
      60_000,
    )
    return () => clearInterval(id)
  }, [settings.openHour, settings.closeHour])

  const statusText =
    lang === 'hi'
      ? status.isOpen
        ? t.hero.openNow
        : t.hero.closedNow
      : status.label

  const cards = [
    {
      Icon: CalendarClock,
      title: t.strip.hoursTitle,
      primary: t.strip.hoursMain,
      sub: `${statusText} · ${status.detail}`,
      badge: status.isOpen
        ? 'bg-emerald-100 text-emerald-800'
        : 'bg-amber-100 text-amber-800',
    },
    {
      Icon: PhoneCall,
      title: t.strip.phoneTitle,
      primary: settings.phone,
      sub: t.strip.phoneSub,
      href: `tel:+91${settings.phone}`,
    },
    {
      Icon: Banknote,
      title: t.strip.payTitle,
      primary: t.strip.payMain,
      sub: t.strip.paySub,
      secondaryIcon: Smartphone,
    },
    {
      Icon: ShieldCheck,
      title: t.strip.trustTitle,
      primary: `${t.hero.since} ${settings.established}`,
      sub: `${t.strip.ownerLabel}: ${settings.ownerName}`,
    },
  ]

  return (
    <section className="relative overflow-hidden bg-[#FCFAF6] pb-8 pt-6 sm:pb-12 sm:pt-10">
      <LightAmbientBackdrop preset="strip" />
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
          {cards.map(({ Icon, secondaryIcon: SecIcon, title, primary, sub, href, badge }, i) => {
            const inner = (
              <div className="flex h-full items-start gap-3.5 rounded-2xl border border-[#DCE4F0] bg-[#F4F6FA] p-4.5 transition hover:border-[#102F68]/25 hover:bg-white hover:shadow-md">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#102F68] text-[#FFC400] shadow-sm">
                  <Icon className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#102F68]/65">
                    {title}
                  </p>
                  <p className="font-display mt-0.5 flex items-center gap-1.5 text-sm font-extrabold text-[#102F68] sm:text-[15px]">
                    <span className="truncate">{primary}</span>
                    {SecIcon && <SecIcon className="h-3.5 w-3.5 shrink-0 text-[#FFC400]" />}
                  </p>
                  {badge ? (
                    <span
                      className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${badge}`}
                    >
                      {sub}
                    </span>
                  ) : (
                    <p className="mt-1 truncate text-xs text-[#172033]/70">{sub}</p>
                  )}
                </div>
              </div>
            )

            return (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.45, delay: i * 0.06 }}
              >
                {href ? (
                  <a href={href} className="block h-full">
                    {inner}
                  </a>
                ) : (
                  inner
                )}
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
