import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { useInViewport } from '../hooks/useInViewport'

gsap.registerPlugin(ScrollTrigger)

const STAGE_ACCENTS = {
  hardware: {
    primary: 'rgba(255, 196, 0, 0.14)',
    secondary: 'rgba(148, 163, 184, 0.18)',
    trailA: '#FFC400',
    trailB: '#7DA6E8',
    ringStroke: '#DCE4F0',
  },
  electrical: {
    primary: 'rgba(255, 209, 102, 0.18)',
    secondary: 'rgba(56, 189, 248, 0.18)',
    trailA: '#FFD166',
    trailB: '#38BDF8',
    ringStroke: '#BAE6FD',
  },
  plumbing: {
    primary: 'rgba(125, 211, 252, 0.2)',
    secondary: 'rgba(23, 61, 120, 0.34)',
    trailA: '#7DD3FC',
    trailB: '#FFC400',
    ringStroke: '#CBE9FB',
  },
  paints: {
    primary: 'rgba(255, 196, 0, 0.16)',
    secondary: 'rgba(99, 102, 241, 0.16)',
    trailA: '#FFC400',
    trailB: '#93C5FD',
    ringStroke: '#E2E8F0',
  },
  store: {
    primary: 'rgba(255, 196, 0, 0.2)',
    secondary: 'rgba(217, 119, 6, 0.12)',
    trailA: '#FFC400',
    trailB: '#FDE68A',
    ringStroke: '#FEF3C7',
  },
}

const DARK_PARTICLES = [
  { x: '8%', y: '18%', s: 4.5, o: 0.72, d: 4.4, p: 0.1 },
  { x: '16%', y: '72%', s: 3.6, o: 0.58, d: 5.1, p: 0.4 },
  { x: '27%', y: '34%', s: 3.2, o: 0.54, d: 3.9, p: 0.7 },
  { x: '39%', y: '82%', s: 4.4, o: 0.66, d: 5.4, p: 0.25 },
  { x: '52%', y: '14%', s: 3.8, o: 0.64, d: 4.7, p: 0.6 },
  { x: '64%', y: '62%', s: 4.8, o: 0.72, d: 4.9, p: 0.82 },
  { x: '76%', y: '24%', s: 3.6, o: 0.62, d: 4.1, p: 0.33 },
  { x: '86%', y: '78%', s: 4.0, o: 0.68, d: 5.6, p: 0.55 },
  { x: '93%', y: '42%', s: 3.2, o: 0.56, d: 4.3, p: 0.18 },
  { x: '44%', y: '48%', s: 2.8, o: 0.52, d: 5.2, p: 0.68 },
]

/**
 * Reusable live animated industrial blueprint background system.
 * Combines continuous CSS blueprint-grid drift, GSAP-driven rotating technical
 * rings, travelling golden & blue light trails, floating metallic dust particles,
 * clamped desktop mouse parallax, and smooth scroll-linked depth drift.
 * Automatically pauses animations when scrolled off-screen or when
 * prefers-reduced-motion is enabled.
 */
export default function IndustrialBackdrop({
  variant = 'dark',
  accent = 'hardware',
  intensity = 'subtle',
  pointer = { x: 0, y: 0 },
  className = '',
}) {
  const reduced = useReducedMotion()
  const [wrapRef, inView] = useInViewport('160px 0px')
  const parallaxRef = useRef(null)
  const scrollLayerRef = useRef(null)
  const ringOuterRef = useRef(null)
  const ringInnerRef = useRef(null)
  const ringCornerRef = useRef(null)
  const trailARef = useRef(null)
  const trailBRef = useRef(null)
  const dustRefs = useRef([])
  const quickToRef = useRef(null)
  const tlRefs = useRef([])

  const isDark = variant === 'dark'
  const isRich = intensity === 'rich'
  const palette = STAGE_ACCENTS[accent] || STAGE_ACCENTS.hardware

  const particles = useMemo(
    () => (isRich ? DARK_PARTICLES : DARK_PARTICLES.slice(0, 5)),
    [isRich],
  )

  // Continuous GSAP motion: rotating technical rings, travelling light trails & metallic dust
  useEffect(() => {
    if (reduced || !wrapRef.current) return

    const ctx = gsap.context(() => {
      const tweens = []

      if (ringOuterRef.current) {
        tweens.push(
          gsap.to(ringOuterRef.current, {
            rotation: 360,
            duration: isRich ? 38 : 48,
            repeat: -1,
            ease: 'none',
            transformOrigin: '50% 50%',
          }),
        )
      }
      if (ringInnerRef.current) {
        tweens.push(
          gsap.to(ringInnerRef.current, {
            rotation: -360,
            duration: isRich ? 28 : 36,
            repeat: -1,
            ease: 'none',
            transformOrigin: '50% 50%',
          }),
        )
      }
      if (ringCornerRef.current) {
        tweens.push(
          gsap.to(ringCornerRef.current, {
            rotation: 360,
            duration: 54,
            repeat: -1,
            ease: 'none',
            transformOrigin: '50% 50%',
          }),
        )
      }

      if (trailARef.current) {
        tweens.push(
          gsap.fromTo(
            trailARef.current,
            { strokeDashoffset: 920 },
            {
              strokeDashoffset: -920,
              duration: isRich ? 5.8 : 8.2,
              repeat: -1,
              ease: 'none',
            },
          ),
        )
      }

      if (trailBRef.current) {
        tweens.push(
          gsap.fromTo(
            trailBRef.current,
            { strokeDashoffset: -860 },
            {
              strokeDashoffset: 860,
              duration: isRich ? 7.4 : 9.8,
              repeat: -1,
              ease: 'none',
            },
          ),
        )
      }

      particles.forEach((pt, idx) => {
        const el = dustRefs.current[idx]
        if (!el) return
        tweens.push(
          gsap
            .fromTo(
              el,
              { y: 12, x: -4, opacity: pt.o * 0.45 },
              {
                y: -16,
                x: 6,
                opacity: pt.o,
                duration: pt.d,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              },
            )
            .progress(pt.p),
        )
      })

      tlRefs.current = tweens

      // Scroll-responsive subtle vertical drift on the technical blueprint layer
      if (scrollLayerRef.current && wrapRef.current.parentElement) {
        gsap.to(scrollLayerRef.current, {
          y: isRich ? -34 : -22,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.7,
          },
        })
      }

      // Smooth eased desktop mouse parallax setter
      if (parallaxRef.current) {
        quickToRef.current = {
          x: gsap.quickTo(parallaxRef.current, 'x', { duration: 0.9, ease: 'power3.out' }),
          y: gsap.quickTo(parallaxRef.current, 'y', { duration: 0.9, ease: 'power3.out' }),
        }
      }
    }, wrapRef)

    return () => {
      tlRefs.current = []
      quickToRef.current = null
      ctx.revert()
    }
  }, [reduced, isRich, particles, wrapRef])

  // Pause/resume continuous GSAP tweens when off-screen for Android battery & GPU efficiency
  useEffect(() => {
    tlRefs.current.forEach((tw) => {
      if (!tw) return
      if (inView) tw.play()
      else tw.pause()
    })
  }, [inView])

  // Gentle desktop mouse-follow parallax clamped to subtle visual range
  useEffect(() => {
    if (reduced || !quickToRef.current) return
    const cx = Math.max(-0.5, Math.min(0.5, pointer.x))
    const cy = Math.max(-0.5, Math.min(0.5, pointer.y))
    quickToRef.current.x(cx * (isRich ? 28 : 14))
    quickToRef.current.y(cy * (isRich ? 20 : 10))
  }, [pointer.x, pointer.y, reduced, isRich])

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Stage-reactive ambient depth wash */}
      {isDark ? (
        <div
          className="absolute inset-0 transition-all duration-1000 ease-out"
          style={{
            background: `radial-gradient(ellipse 56% 52% at 68% 48%, ${palette.secondary}, transparent 68%), radial-gradient(ellipse 46% 42% at 22% 24%, ${palette.primary}, transparent 65%)`,
          }}
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 58% 46% at 85% 18%, rgba(16,47,104,0.055), transparent 66%), radial-gradient(ellipse 48% 40% at 12% 84%, rgba(255,196,0,0.065), transparent 64%)',
          }}
        />
      )}

      {/* Continuously drifting technical blueprint grid */}
      <div
        className={`absolute -inset-24 will-change-transform ${
          isDark
            ? isRich
              ? 'industrial-grid-dark opacity-70'
              : 'industrial-grid-dark opacity-45'
            : 'industrial-grid-light opacity-70'
        } ${!inView || reduced ? 'industrial-paused' : ''}`}
      />

      {/* Scroll-drift + desktop mouse-parallax container */}
      <div ref={scrollLayerRef} className="absolute inset-0 will-change-transform">
        <div ref={parallaxRef} className="absolute inset-0 will-change-transform">
          {/* Primary Rotating Technical Compass / Orbital Rings */}
          <svg
            viewBox="0 0 600 600"
            fill="none"
            className={`absolute ${
              isRich
                ? 'right-[-10%] top-1/2 h-[540px] w-[540px] -translate-y-1/2 opacity-[0.22] sm:right-[-4%] md:h-[680px] md:w-[680px]'
                : 'right-[-160px] top-[-120px] h-[380px] w-[380px] opacity-[0.12] sm:h-[460px] sm:w-[460px]'
            }`}
          >
            <g ref={ringOuterRef}>
              <circle
                cx="300"
                cy="300"
                r="268"
                stroke={isDark ? palette.ringStroke : '#102F68'}
                strokeWidth="0.9"
                strokeDasharray="6 10"
              />
              <circle
                cx="300"
                cy="300"
                r="238"
                stroke={isDark ? '#FFC400' : '#102F68'}
                strokeOpacity={isDark ? '0.45' : '0.35'}
                strokeWidth="0.7"
                strokeDasharray="2 14"
              />
              {/* Precision degree ticks */}
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <line
                  key={deg}
                  x1="300"
                  y1="24"
                  x2="300"
                  y2="42"
                  stroke={isDark ? '#FFC400' : '#102F68'}
                  strokeWidth="1.2"
                  transform={`rotate(${deg} 300 300)`}
                />
              ))}
            </g>
            <g ref={ringInnerRef}>
              <circle
                cx="300"
                cy="300"
                r="176"
                stroke={isDark ? '#7DA6E8' : '#102F68'}
                strokeOpacity={isDark ? '0.55' : '0.4'}
                strokeWidth="0.8"
                strokeDasharray="48 18 10 18"
              />
              <circle
                cx="300"
                cy="300"
                r="128"
                stroke={isDark ? palette.ringStroke : '#102F68'}
                strokeOpacity="0.3"
                strokeWidth="0.6"
              />
            </g>
            <line
              x1="12"
              y1="300"
              x2="588"
              y2="300"
              stroke={isDark ? '#DCE4F0' : '#102F68'}
              strokeOpacity="0.16"
              strokeWidth="0.6"
            />
            <line
              x1="300"
              y1="12"
              x2="300"
              y2="588"
              stroke={isDark ? '#DCE4F0' : '#102F68'}
              strokeOpacity="0.16"
              strokeWidth="0.6"
            />
          </svg>

          {/* Secondary subtle bottom-left technical ring */}
          <svg
            viewBox="0 0 320 320"
            fill="none"
            className={`absolute -bottom-24 -left-20 h-[260px] w-[260px] sm:h-[320px] sm:w-[320px] ${
              isDark ? (isRich ? 'opacity-[0.18]' : 'opacity-[0.09]') : 'opacity-[0.075]'
            }`}
          >
            <g ref={ringCornerRef}>
              <circle
                cx="160"
                cy="160"
                r="134"
                stroke={isDark ? '#FFC400' : '#102F68'}
                strokeWidth="0.9"
                strokeDasharray="5 11"
              />
              <circle
                cx="160"
                cy="160"
                r="92"
                stroke={isDark ? '#DCE4F0' : '#102F68'}
                strokeWidth="0.7"
                strokeDasharray="24 12"
              />
            </g>
          </svg>

          {/* Travelling Golden & Blue Light Trails */}
          {isDark && (
            <svg
              viewBox="0 0 1440 800"
              preserveAspectRatio="none"
              fill="none"
              className={`absolute inset-0 h-full w-full ${
                isRich ? 'opacity-68' : 'opacity-42'
              }`}
            >
              <path
                ref={trailARef}
                d="M-40 620 C 260 470, 520 560, 780 340 S 1180 120, 1480 210"
                stroke={palette.trailA}
                strokeWidth={isRich ? '2.2' : '1.6'}
                strokeLinecap="round"
                strokeDasharray="240 680"
              />
              <path
                ref={trailBRef}
                d="M-60 220 C 240 310, 480 140, 820 260 S 1220 560, 1500 480"
                stroke={palette.trailB}
                strokeWidth={isRich ? '1.8' : '1.3'}
                strokeLinecap="round"
                strokeDasharray="200 660"
              />
            </svg>
          )}

          {/* Subtle floating metallic dust particles */}
          {particles.map((pt, idx) => (
            <span
              key={idx}
              ref={(el) => {
                dustRefs.current[idx] = el
              }}
              style={{
                left: pt.x,
                top: pt.y,
                width: `${pt.s}px`,
                height: `${pt.s}px`,
                opacity: pt.o,
              }}
              className={`absolute rounded-full will-change-transform ${
                isDark
                  ? idx % 3 === 0
                    ? 'bg-[#FFC400] shadow-[0_0_8px_rgba(255,196,0,0.55)]'
                    : 'bg-[#F1F5F9] shadow-[0_0_6px_rgba(220,228,240,0.45)]'
                  : idx % 2 === 0
                    ? 'bg-[#102F68]/55'
                    : 'bg-[#D4A017]/65'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
