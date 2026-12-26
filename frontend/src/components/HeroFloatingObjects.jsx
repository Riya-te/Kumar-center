import { motion, useReducedMotion } from 'framer-motion'
import {
  Droplets,
  Hammer,
  Lightbulb,
  Nut,
  PaintRoller,
  Settings2,
  Wrench,
} from 'lucide-react'

const FLOATING_ITEMS = [
  // Positioned carefully along outer margins/corners of the left column so
  // headline, search bar, and buttons stay 100% unobstructed and crisp.
  {
    id: 'wrench',
    Icon: Wrench,
    pos: 'left-2 top-16 xl:left-5 xl:top-20',
    size: 'h-11 w-11',
    iconSize: 'h-5 w-5',
    rotate: -24,
    drift: -10,
    dur: 6.2,
    delay: 0,
  },
  {
    id: 'hammer',
    Icon: Hammer,
    pos: 'left-[43%] top-12 hidden xl:flex',
    size: 'h-10 w-10',
    iconSize: 'h-4.5 w-4.5',
    rotate: 18,
    drift: -8,
    dur: 7.1,
    delay: 0.4,
  },
  {
    id: 'nut',
    Icon: Nut,
    pos: 'left-1 bottom-20 xl:left-4 xl:bottom-24',
    size: 'h-10 w-10',
    iconSize: 'h-5 w-5',
    rotate: 15,
    drift: 9,
    dur: 5.8,
    delay: 0.8,
  },
  {
    id: 'bulb',
    Icon: Lightbulb,
    pos: 'left-[46%] bottom-12 hidden lg:flex',
    size: 'h-10 w-10',
    iconSize: 'h-4.5 w-4.5',
    rotate: -12,
    drift: -11,
    dur: 6.6,
    delay: 0.2,
  },
  {
    id: 'roller',
    Icon: PaintRoller,
    pos: 'left-[49%] top-[44%] hidden 2xl:flex',
    size: 'h-9 w-9',
    iconSize: 'h-4 w-4',
    rotate: 14,
    drift: 8,
    dur: 7.4,
    delay: 0.6,
  },
  {
    id: 'tap',
    Icon: Droplets,
    pos: 'left-10 top-[54%] hidden 2xl:flex',
    size: 'h-9 w-9',
    iconSize: 'h-4 w-4',
    rotate: -10,
    drift: -7,
    dur: 6.9,
    delay: 1.0,
  },
  {
    id: 'gear',
    Icon: Settings2,
    pos: 'left-[22%] bottom-8 hidden xl:flex',
    size: 'h-9 w-9',
    iconSize: 'h-4 w-4',
    rotate: 24,
    drift: -6,
    dur: 6.4,
    delay: 0.5,
  },
]

const GOLD_PARTICLES = [
  { top: '18%', left: '12%', size: 4, dur: 4.8 },
  { top: '34%', left: '4%', size: 3, dur: 5.6 },
  { top: '62%', left: '44%', size: 3.5, dur: 6.1 },
  { top: '76%', left: '14%', size: 3, dur: 5.2 },
  { top: '22%', left: '39%', size: 2.5, dur: 4.4 },
  { top: '84%', left: '34%', size: 4, dur: 6.4 },
]

/**
 * Refined, lightweight CSS 3D floating hardware accents around the hero left margin.
 * Automatically hidden on small mobile screens and respects prefers-reduced-motion.
 */
export default function HeroFloatingObjects() {
  const reduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-hidden md:block"
    >
      {/* Subtle blueprint radial halos behind left editorial space */}
      <div className="absolute -left-16 top-16 h-64 w-64 rounded-full bg-[#FFC400]/[0.08] blur-3xl" />
      <div className="absolute left-[26%] bottom-10 h-52 w-52 rounded-full bg-[#DCE4F0]/[0.07] blur-3xl" />

      {/* Faint technical crosshair drafting lines */}
      <svg
        className="absolute left-0 top-0 h-full w-1/2 opacity-[0.09]"
        viewBox="0 0 600 650"
        fill="none"
      >
        <circle cx="90" cy="140" r="92" stroke="#DCE4F0" strokeDasharray="4 6" />
        <circle cx="90" cy="140" r="56" stroke="#FFC400" strokeOpacity="0.6" />
        <circle cx="480" cy="520" r="110" stroke="#DCE4F0" strokeDasharray="5 7" />
        <line x1="0" y1="140" x2="210" y2="140" stroke="#DCE4F0" strokeWidth="0.7" />
        <line x1="90" y1="30" x2="90" y2="260" stroke="#DCE4F0" strokeWidth="0.7" />
      </svg>

      {/* Tiny drifting gold light particles */}
      {!reduced &&
        GOLD_PARTICLES.map((p, idx) => (
          <motion.span
            key={idx}
            style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
            animate={{ y: [0, -14, 0], opacity: [0.25, 0.78, 0.25] }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: idx * 0.4,
            }}
            className="absolute rounded-full bg-[#FFC400] shadow-[0_0_10px_#FFC400]"
          />
        ))}

      {/* Subtle floating metallic hardware medallions */}
      {FLOATING_ITEMS.map(({ id, Icon, pos, size, iconSize, rotate, drift, dur, delay }) => (
        <motion.div
          key={id}
          animate={
            reduced
              ? undefined
              : {
                  y: [0, drift, 0],
                  rotate: [rotate, rotate + 7, rotate],
                }
          }
          transition={{
            duration: dur,
            repeat: Infinity,
            ease: 'easeInOut',
            delay,
          }}
          style={{
            transform: `perspective(600px) rotateX(12deg) rotateY(-12deg) rotate(${rotate}deg)`,
          }}
          className={`absolute flex items-center justify-center rounded-2xl border border-[#FFC400]/28 bg-gradient-to-br from-white/[0.12] to-[#0B214B]/45 text-[#FFC400] shadow-[0_14px_30px_-10px_rgba(4,14,34,0.7),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-md ${pos} ${size}`}
        >
          <Icon className={iconSize} strokeWidth={1.85} />
        </motion.div>
      ))}
    </div>
  )
}
