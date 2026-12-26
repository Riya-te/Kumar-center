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
  {
    id: 'wrench',
    Icon: Wrench,
    pos: 'right-3 top-20 opacity-60 md:left-2 md:right-auto md:top-16 md:opacity-100 xl:left-5 xl:top-20',
    size: 'h-9 w-9 md:h-11 md:w-11',
    iconSize: 'h-4 w-4 md:h-5 md:w-5',
    rotate: -24,
    drift: -10,
    dur: 6.2,
    delay: 0,
    depth: 18,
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
    depth: 26,
  },
  {
    id: 'nut',
    Icon: Nut,
    pos: 'right-3 bottom-16 opacity-60 md:left-1 md:right-auto md:bottom-20 md:opacity-100 xl:left-4 xl:bottom-24',
    size: 'h-8.5 w-8.5 md:h-10 md:w-10',
    iconSize: 'h-4 w-4 md:h-5 md:w-5',
    rotate: 15,
    drift: 9,
    dur: 5.8,
    delay: 0.8,
    depth: 14,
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
    depth: 22,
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
    depth: 28,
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
    depth: 16,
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
    depth: 20,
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
 * Lightweight CSS-3D floating hardware environment around the left hero margin
 * with smooth mouse-following parallax depth. Never covers text or buttons.
 */
export default function HeroFloatingObjects({ pointer = { x: 0, y: 0 } }) {
  const reduced = useReducedMotion()

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Layered navy & gold ambient depth */}
      <div className="absolute -left-16 top-16 h-64 w-64 rounded-full bg-[#FFC400]/[0.08] blur-3xl" />
      <div className="absolute bottom-10 left-[26%] h-52 w-52 rounded-full bg-[#173D78]/45 blur-3xl" />

      {/* Subtle hardware blueprint crosshair graphics */}
      <svg
        className="absolute left-0 top-0 h-full w-1/2 opacity-[0.09]"
        viewBox="0 0 600 650"
        fill="none"
      >
        <circle cx="90" cy="140" r="92" stroke="#DCE4F0" strokeDasharray="4 6" />
        <circle cx="90" cy="140" r="56" stroke="#FFC400" strokeOpacity="0.65" />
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
            animate={{ y: [0, -14, 0], opacity: [0.22, 0.72, 0.22] }}
            transition={{
              duration: p.dur,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: idx * 0.4,
            }}
            className="absolute rounded-full bg-[#FFC400] shadow-[0_0_8px_rgba(255,196,0,0.8)]"
          />
        ))}

      {/* Metallic floating hardware medallions with depth-scaled mouse parallax */}
      {FLOATING_ITEMS.map(({ id, Icon, pos, size, iconSize, rotate, drift, dur, delay, depth }) => {
        const px = reduced ? 0 : pointer.x * depth
        const py = reduced ? 0 : pointer.y * depth
        return (
          <motion.div
            key={id}
            style={{
              transform: `translate3d(${px}px, ${py}px, 0)`,
              transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`absolute ${pos}`}
          >
            <motion.div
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
                transform: `perspective(600px) rotateX(14deg) rotateY(-14deg) rotate(${rotate}deg)`,
              }}
              className={`flex items-center justify-center rounded-2xl border border-[#FFC400]/30 bg-gradient-to-br from-white/[0.14] via-[#173D78]/40 to-[#102D59]/60 text-[#FFC400] shadow-[0_14px_30px_-10px_rgba(4,14,34,0.72),inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-md ${size}`}
            >
              <Icon className={iconSize} strokeWidth={1.85} />
            </motion.div>
          </motion.div>
        )
      })}
    </div>
  )
}
