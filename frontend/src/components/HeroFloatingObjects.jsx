import { motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'

/**
 * Six refined translucent glass bubbles (1 medium + 2 small + 2 medium-small
 * + 1 tiny) positioned with breathing room around the left-side hero content —
 * away from the status badges, clear of important text/inputs/buttons/divider,
 * and strictly behind foreground content (`z-0`). Independent mobile layout.
 */
const GLASS_BUBBLES = [
  {
    id: 'bubble-medium',
    size: 'h-12 w-12 sm:h-14 sm:w-14 lg:h-[72px] lg:w-[72px]',
    // Moved further right & slightly higher for breathing room from status badges
    pos: 'right-[5%] top-[10.5%] sm:right-[7%] sm:top-[11%] lg:right-auto lg:left-[42.5%] lg:top-[12.5%] xl:left-[44%] xl:top-[13%]',
    floatY: -13,
    floatX: 6,
    rotate: 9,
    durY: 7.4,
    durX: 9.8,
    durR: 11.4,
    phaseY: 0.14,
    phaseX: 0.42,
    phaseR: 0.65,
    depth: 20,
    opacityClass: 'opacity-90',
    blurClass: 'backdrop-blur-[5px]',
    tint:
      'radial-gradient(circle at 30% 24%, rgba(255,255,255,0.38) 0%, rgba(168,204,255,0.16) 24%, rgba(255,196,0,0.11) 46%, rgba(18,52,108,0.14) 76%, rgba(9,27,61,0.08) 100%)',
    border: 'border-white/24',
    glow: 'shadow-[inset_0_1px_9px_rgba(255,255,255,0.28),inset_0_-6px_12px_rgba(255,196,0,0.12),inset_4px_0_10px_rgba(147,197,253,0.14),0_10px_22px_-12px_rgba(4,14,34,0.38)]',
    specOpacity: 0.42,
    goldOpacity: 0.28,
  },
  {
    id: 'bubble-small-a',
    size: 'h-8 w-8 sm:h-9 sm:w-9 lg:h-11 lg:w-11',
    // Shifted slightly left and made more airy/transparent
    pos: 'left-[62%] top-[30.5%] sm:left-[68%] sm:top-[31%] lg:left-[38%] lg:top-[42%] xl:left-[39.5%] xl:top-[40.5%]',
    floatY: 11,
    floatX: -5,
    rotate: -11,
    durY: 5.9,
    durX: 8.3,
    durR: 9.7,
    phaseY: 0.52,
    phaseX: 0.19,
    phaseR: 0.34,
    depth: 14,
    opacityClass: 'opacity-70',
    blurClass: 'backdrop-blur-[3.5px]',
    tint:
      'radial-gradient(circle at 32% 26%, rgba(255,255,255,0.26) 0%, rgba(191,219,254,0.11) 30%, rgba(16,47,104,0.12) 68%, rgba(255,196,0,0.08) 100%)',
    border: 'border-white/18',
    glow: 'shadow-[inset_0_1px_7px_rgba(255,255,255,0.22),inset_0_-4px_9px_rgba(147,197,253,0.12),0_6px_14px_-10px_rgba(4,14,34,0.28)]',
    specOpacity: 0.28,
    goldOpacity: 0.18,
  },
  {
    id: 'bubble-small-b',
    size: 'h-7 w-7 sm:h-8 sm:w-8 lg:h-10 lg:w-10',
    // Lifted clearly upward away from the location divider line
    pos: 'left-[4%] top-[40%] sm:left-[5%] sm:top-[41%] lg:left-[18.5%] lg:top-[69%] xl:left-[21%] xl:top-[68%]',
    floatY: -9,
    floatX: 5,
    rotate: 7,
    durY: 8.3,
    durX: 10.6,
    durR: 12.8,
    phaseY: 0.79,
    phaseX: 0.61,
    phaseR: 0.15,
    depth: 11,
    opacityClass: 'opacity-82',
    blurClass: 'backdrop-blur-[4px]',
    tint:
      'radial-gradient(circle at 28% 24%, rgba(255,250,235,0.34) 0%, rgba(255,196,0,0.12) 28%, rgba(147,197,253,0.12) 56%, rgba(16,47,104,0.12) 84%, rgba(7,27,61,0.08) 100%)',
    border: 'border-white/22',
    glow: 'shadow-[inset_0_1px_7px_rgba(255,255,255,0.25),inset_0_-5px_10px_rgba(255,196,0,0.1),inset_3px_0_8px_rgba(147,197,253,0.12),0_8px_18px_-10px_rgba(4,14,34,0.32)]',
    specOpacity: 0.34,
    goldOpacity: 0.24,
  },
  // Additional medium-small bubble near outer left edge of headline
  {
    id: 'bubble-ms-c',
    size: 'h-7 w-7 sm:h-8 sm:w-8 lg:h-[38px] lg:w-[38px]',
    pos: 'left-[3%] top-[18%] sm:left-[4%] sm:top-[19%] lg:left-[3.5%] lg:top-[28%] xl:left-[5%] xl:top-[27%]',
    floatY: -10,
    floatX: 4,
    rotate: -8,
    durY: 9.1,
    durX: 11.7,
    durR: 13.5,
    phaseY: 0.31,
    phaseX: 0.77,
    phaseR: 0.51,
    depth: 13,
    opacityClass: 'opacity-75',
    blurClass: 'backdrop-blur-[4px]',
    tint:
      'radial-gradient(circle at 30% 25%, rgba(255,255,255,0.3) 0%, rgba(168,204,255,0.14) 28%, rgba(255,196,0,0.09) 56%, rgba(16,47,104,0.12) 82%, rgba(7,27,61,0.07) 100%)',
    border: 'border-white/20',
    glow: 'shadow-[inset_0_1px_7px_rgba(255,255,255,0.24),inset_0_-4px_8px_rgba(147,197,253,0.12),inset_2px_0_7px_rgba(255,196,0,0.09),0_7px_16px_-10px_rgba(4,14,34,0.3)]',
    specOpacity: 0.32,
    goldOpacity: 0.2,
  },
  // Additional medium-small bubble in open channel beside search & CTA buttons
  {
    id: 'bubble-ms-d',
    size: 'h-6 w-6 sm:h-7 sm:w-7 lg:h-[34px] lg:w-[34px]',
    pos: 'right-[4.5%] top-[37.5%] sm:right-[6%] sm:top-[38.5%] lg:right-auto lg:left-[43.5%] lg:top-[63.5%] xl:left-[45%] xl:top-[62.5%]',
    floatY: 9,
    floatX: -4,
    rotate: 10,
    durY: 6.8,
    durX: 9.2,
    durR: 10.9,
    phaseY: 0.64,
    phaseX: 0.28,
    phaseR: 0.84,
    depth: 16,
    opacityClass: 'opacity-68',
    blurClass: 'backdrop-blur-[3.5px]',
    tint:
      'radial-gradient(circle at 32% 24%, rgba(255,255,255,0.28) 0%, rgba(191,219,254,0.13) 32%, rgba(255,196,0,0.09) 60%, rgba(16,47,104,0.11) 86%, rgba(7,27,61,0.06) 100%)',
    border: 'border-white/18',
    glow: 'shadow-[inset_0_1px_6px_rgba(255,255,255,0.22),inset_0_-4px_8px_rgba(255,196,0,0.09),inset_2px_0_6px_rgba(147,197,253,0.11),0_6px_14px_-10px_rgba(4,14,34,0.26)]',
    specOpacity: 0.28,
    goldOpacity: 0.19,
  },
  // Optional tiny translucent droplet framing outer-left search/CTA edge
  {
    id: 'bubble-tiny-e',
    size: 'h-4 w-4 sm:h-5 sm:w-5 lg:h-[22px] lg:w-[22px]',
    pos: 'right-[14%] top-[17.5%] sm:right-[16%] sm:top-[18.5%] lg:right-auto lg:left-[3.8%] lg:top-[58%] xl:left-[5.5%] xl:top-[57%]',
    floatY: -7,
    floatX: 3.5,
    rotate: -6,
    durY: 5.4,
    durX: 7.9,
    durR: 9.3,
    phaseY: 0.91,
    phaseX: 0.49,
    phaseR: 0.23,
    depth: 9,
    opacityClass: 'opacity-65',
    blurClass: 'backdrop-blur-[3px]',
    tint:
      'radial-gradient(circle at 30% 24%, rgba(255,252,240,0.34) 0%, rgba(191,219,254,0.14) 36%, rgba(255,196,0,0.1) 66%, rgba(16,47,104,0.1) 100%)',
    border: 'border-white/20',
    glow: 'shadow-[inset_0_1px_5px_rgba(255,255,255,0.26),inset_0_-3px_6px_rgba(255,196,0,0.1),0_4px_10px_-6px_rgba(4,14,34,0.24)]',
    specOpacity: 0.3,
    goldOpacity: 0.18,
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
 * Refined left-side translucent floating glass bubbles (6 total) powered by GSAP
 * with desynchronized organic drift, subtle light reflections, and smooth
 * eased desktop mouse parallax.
 */
export default function HeroFloatingObjects({ pointer = { x: 0, y: 0 } }) {
  const reduced = useReducedMotion()
  const scopeRef = useRef(null)
  const parallaxRefs = useRef([])
  const floatRefs = useRef([])
  const glintRefs = useRef([])
  const causticRefs = useRef([])
  const quickToRef = useRef([])

  // Desynchronized multi-axis GSAP float + subtle optical reflection drift
  useEffect(() => {
    if (reduced || !scopeRef.current) return

    const ctx = gsap.context(() => {
      GLASS_BUBBLES.forEach((b, idx) => {
        const node = floatRefs.current[idx]
        if (!node) return

        // Independent periods and starting phases prevent synchronized motion
        gsap
          .fromTo(
            node,
            { y: -b.floatY * 0.5 },
            {
              y: b.floatY,
              duration: b.durY,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              force3D: true,
            },
          )
          .progress(b.phaseY)

        gsap
          .fromTo(
            node,
            { x: -b.floatX },
            {
              x: b.floatX,
              duration: b.durX,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              force3D: true,
            },
          )
          .progress(b.phaseX)

        gsap
          .fromTo(
            node,
            { rotation: -b.rotate * 0.65 },
            {
              rotation: b.rotate,
              duration: b.durR,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              force3D: true,
            },
          )
          .progress(b.phaseR)

        // Subtle glass specular highlight drift as the bubble moves
        const glint = glintRefs.current[idx]
        if (glint) {
          gsap
            .fromTo(
              glint,
              { x: -1.5, y: -1, opacity: b.specOpacity * 0.78 },
              {
                x: 2,
                y: 1.5,
                opacity: b.specOpacity,
                duration: b.durY * 0.85,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              },
            )
            .progress(b.phaseX)
        }

        // Restrained pale gold caustic rim shift
        const caustic = causticRefs.current[idx]
        if (caustic) {
          gsap
            .fromTo(
              caustic,
              { x: 1.5, opacity: b.goldOpacity * 0.6 },
              {
                x: -2,
                opacity: b.goldOpacity,
                duration: b.durX * 0.9,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              },
            )
            .progress(b.phaseR)
        }
      })

      // Smooth eased quickTo setters for desktop mouse-follow parallax
      quickToRef.current = GLASS_BUBBLES.map((_, idx) => {
        const wrap = parallaxRefs.current[idx]
        if (!wrap) return null
        return {
          x: gsap.quickTo(wrap, 'x', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(wrap, 'y', { duration: 0.9, ease: 'power3.out' }),
        }
      })
    }, scopeRef)

    return () => {
      quickToRef.current = []
      ctx.revert()
    }
  }, [reduced])

  // Gentle desktop mouse-follow parallax clamped within safe visual margins
  useEffect(() => {
    if (reduced || !quickToRef.current.length) return
    const clampedX = Math.max(-0.5, Math.min(0.5, pointer.x))
    const clampedY = Math.max(-0.5, Math.min(0.5, pointer.y))

    GLASS_BUBBLES.forEach((b, idx) => {
      const setter = quickToRef.current[idx]
      if (!setter) return
      setter.x(clampedX * b.depth)
      setter.y(clampedY * b.depth * 0.8)
    })
  }, [pointer.x, pointer.y, reduced])

  return (
    <div
      ref={scopeRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Existing layered navy & gold ambient depth */}
      <div className="absolute -left-16 top-16 h-64 w-64 rounded-full bg-[#FFC400]/[0.08] blur-3xl" />
      <div className="absolute bottom-10 left-[26%] h-52 w-52 rounded-full bg-[#173D78]/45 blur-3xl" />

      {/* Existing subtle hardware blueprint crosshair graphics */}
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

      {/* Existing drifting gold light particles */}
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

      {/* Six refined translucent glass bubbles (1 medium + 2 small + 2 medium-small + 1 tiny) */}
      {GLASS_BUBBLES.map((b, idx) => (
        <div
          key={b.id}
          ref={(el) => {
            parallaxRefs.current[idx] = el
          }}
          className={`absolute ${b.pos} ${b.opacityClass}`}
        >
          <div
            ref={(el) => {
              floatRefs.current[idx] = el
            }}
            style={{ background: b.tint }}
            className={`relative rounded-full border will-change-transform ${b.blurClass} ${b.size} ${b.border} ${b.glow}`}
          >
            {/* Soft blue-white inner arc highlight for optical depth */}
            <span className="absolute inset-[1px] rounded-full bg-[linear-gradient(145deg,rgba(255,255,255,0.22)_0%,rgba(147,197,253,0.08)_28%,transparent_58%,rgba(255,196,0,0.08)_100%)]" />
            {/* Soft top-left specular glass reflection */}
            <span
              ref={(el) => {
                glintRefs.current[idx] = el
              }}
              style={{ opacity: b.specOpacity }}
              className="absolute left-[18%] top-[14%] h-[25%] w-[34%] -rotate-25 rounded-full bg-gradient-to-br from-white via-[#DCEAFE] to-transparent blur-[1.2px]"
            />
            {/* Tiny restrained bottom-right golden rim glint */}
            <span
              ref={(el) => {
                causticRefs.current[idx] = el
              }}
              style={{ opacity: b.goldOpacity }}
              className="absolute bottom-[15%] right-[16%] h-[15%] w-[24%] rotate-25 rounded-full bg-[#FFC400] blur-[2px]"
            />
          </div>
        </div>
      ))}
    </div>
  )
}
