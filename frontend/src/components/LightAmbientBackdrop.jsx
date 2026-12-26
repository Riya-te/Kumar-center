import { useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useEffect, useRef } from 'react'
import { useInViewport } from '../hooks/useInViewport'

gsap.registerPlugin(ScrollTrigger)

const CHAMPAGNE_PALETTE = [
  [230, 194, 101], // Champagne gold
  [216, 174, 72],  // Warm antique gold
  [241, 217, 150], // Pale sunlit gold
  [201, 162, 58],  // Soft brushed brass
  [245, 233, 200], // Warm ivory highlight
]

/**
 * Reusable organic SVG curve definitions. All paths use `pathLength="1000"`
 * so `strokeDashoffset: 0 -> -1000` loops mathematically seamlessly with zero jump.
 * Coordinates hug outer margins, top/bottom edges, and soft diagonals so lines
 * frame content elegantly instead of cutting through important text or photos.
 */
const PRESETS = {
  story: {
    showGrid: true,
    showSheen: true,
    density: 1.08,
    lightIntensity: 1.12,
    waveBase: [245, 220, 148],
    bubbles: [
      { pos: 'left-[1.8%] top-[14%]', size: 'h-11 w-11 sm:h-16 sm:w-16', fy: -17, fx: 6, d: 5.9, p: 0.22 },
      { pos: 'right-[2%] top-[42%]', size: 'h-9 w-9 sm:h-13 sm:w-13', fy: 14, fx: -5, d: 6.7, p: 0.68 },
      { pos: 'left-[6%] bottom-[10%]', size: 'h-7 w-7 sm:h-10 sm:w-10', fy: -12, fx: 4, d: 7.4, p: 0.45 },
    ],
    curves: [
      {
        d: 'M-40 60 C 260 10, 560 95, 920 35 S 1280 5, 1480 65',
        stroke: '#D4A017',
        opacity: 0.46,
        width: 1.75,
        dash: '260 740',
        durDash: 9.2,
        driftY: 8,
        driftX: 12,
        durDrift: 7.8,
        phase: 0.15,
      },
      {
        d: 'M-40 315 C 320 355, 640 275, 1020 330 S 1310 295, 1480 340',
        stroke: '#E6C265',
        opacity: 0.42,
        width: 1.5,
        dash: '220 780',
        durDash: 11.4,
        driftY: -9,
        driftX: -10,
        durDrift: 8.6,
        phase: 0.58,
      },
    ],
  },
  departments: {
    showGrid: true,
    showSheen: true,
    density: 0.85,
    lightIntensity: 0.96,
    waveBase: [246, 224, 152],
    bubbles: [
      { pos: 'left-[2%] top-[16%]', size: 'h-9 w-9 sm:h-13 sm:w-13', fy: -14, fx: 5, d: 6.2, p: 0.18 },
      { pos: 'right-[2.5%] bottom-[12%]', size: 'h-7 w-7 sm:h-11 sm:w-11', fy: 12, fx: -4, d: 7.1, p: 0.62 },
    ],
    curves: [
      {
        d: 'M-40 325 C 300 285, 680 350, 1080 300 S 1340 280, 1480 315',
        stroke: '#E0BE64',
        opacity: 0.36,
        width: 1.4,
        dash: '220 780',
        durDash: 11.8,
        driftY: -7,
        driftX: 10,
        durDrift: 9.2,
        phase: 0.34,
      },
    ],
  },
  catalogue: {
    showGrid: true,
    showSheen: true,
    density: 0.72,
    lightIntensity: 0.9,
    waveBase: [244, 222, 154],
    bubbles: [
      { pos: 'right-[1.8%] top-[18%]', size: 'h-8 w-8 sm:h-12 sm:w-12', fy: -13, fx: -4, d: 6.6, p: 0.35 },
      { pos: 'left-[1.8%] bottom-[16%]', size: 'h-7 w-7 sm:h-10 sm:w-10', fy: 11, fx: 4, d: 7.5, p: 0.8 },
    ],
    curves: [
      {
        d: 'M-40 42 C 320 8, 720 68, 1120 26 S 1360 12, 1480 44',
        stroke: '#D8B14A',
        opacity: 0.28,
        width: 1.25,
        dash: '210 790',
        durDash: 13.2,
        driftY: 6,
        driftX: 8,
        durDrift: 9.8,
        phase: 0.2,
      },
      {
        d: 'M-40 332 C 280 306, 680 352, 1060 314 S 1340 296, 1480 336',
        stroke: '#E6C97A',
        opacity: 0.26,
        width: 1.2,
        dash: '190 810',
        durDash: 14.6,
        driftY: -6,
        driftX: -8,
        durDrift: 10.4,
        phase: 0.72,
      },
    ],
  },
  brands: {
    showGrid: true,
    showSheen: true,
    density: 0.78,
    lightIntensity: 0.92,
    waveBase: [247, 227, 164],
    bubbles: [
      { pos: 'left-[2.2%] top-[24%]', size: 'h-6 w-6 sm:h-9 sm:w-9', fy: -11, fx: 4, d: 6.4, p: 0.42 },
      { pos: 'right-[2.2%] bottom-[22%]', size: 'h-5 w-5 sm:h-8 sm:w-8', fy: 10, fx: -3, d: 7.2, p: 0.76 },
    ],
    curves: [
      {
        d: 'M-40 52 C 260 12, 620 82, 980 28 S 1300 10, 1480 50',
        stroke: '#D4A017',
        opacity: 0.52,
        width: 1.75,
        dash: '250 750',
        durDash: 8.6,
        driftY: 7,
        driftX: 12,
        durDrift: 7.2,
        phase: 0.1,
      },
      {
        d: 'M-40 312 C 300 352, 660 282, 1020 326 S 1320 296, 1480 332',
        stroke: '#E6C265',
        opacity: 0.46,
        width: 1.5,
        dash: '210 790',
        durDash: 10.8,
        driftY: -8,
        driftX: -10,
        durDrift: 8.4,
        phase: 0.54,
      },
    ],
  },
  gallery: {
    showGrid: true,
    showSheen: false,
    density: 0.56,
    lightIntensity: 0.78,
    waveBase: [242, 218, 152],
    bubbles: [],
    curves: [
      {
        d: 'M-40 336 C 320 312, 740 352, 1140 318 S 1360 302, 1480 334',
        stroke: '#DEC277',
        opacity: 0.24,
        width: 1.15,
        dash: '180 820',
        durDash: 14.8,
        driftY: -5,
        driftX: 8,
        durDrift: 10.6,
        phase: 0.48,
      },
    ],
  },
  contact: {
    showGrid: true,
    showSheen: true,
    density: 1.0,
    lightIntensity: 1.06,
    waveBase: [246, 224, 158],
    bubbles: [
      { pos: 'right-[2%] top-[15%]', size: 'h-10 w-10 sm:h-15 sm:w-15', fy: -15, fx: -5, d: 5.8, p: 0.44 },
      { pos: 'left-[1.8%] bottom-[13%]', size: 'h-8 w-8 sm:h-12 sm:w-12', fy: 13, fx: 5, d: 6.5, p: 0.12 },
      { pos: 'right-[8%] bottom-[8%]', size: 'h-6 w-6 sm:h-9 sm:w-9', fy: -11, fx: -3, d: 7.3, p: 0.71 },
    ],
    curves: [
      {
        d: 'M-40 48 C 280 12, 620 76, 980 28 S 1300 10, 1480 54',
        stroke: '#D4A017',
        opacity: 0.42,
        width: 1.65,
        dash: '240 760',
        durDash: 9.6,
        driftY: 7,
        driftX: 11,
        durDrift: 8.1,
        phase: 0.28,
      },
      {
        d: 'M-40 324 C 310 356, 670 286, 1040 330 S 1320 298, 1480 338',
        stroke: '#E6C265',
        opacity: 0.38,
        width: 1.4,
        dash: '205 795',
        durDash: 11.9,
        driftY: -7,
        driftX: -9,
        durDrift: 9.0,
        phase: 0.65,
      },
    ],
  },
  faq: {
    showGrid: true,
    showSheen: true,
    density: 0.74,
    lightIntensity: 0.88,
    waveBase: [243, 221, 156],
    bubbles: [
      { pos: 'right-[2.5%] bottom-[14%]', size: 'h-7 w-7 sm:h-11 sm:w-11', fy: -12, fx: -4, d: 6.9, p: 0.38 },
    ],
    curves: [
      {
        d: 'M-40 328 C 320 298, 690 348, 1080 308 S 1340 290, 1480 324',
        stroke: '#DFBE64',
        opacity: 0.3,
        width: 1.3,
        dash: '200 800',
        durDash: 12.6,
        driftY: -6,
        driftX: 8,
        durDrift: 9.6,
        phase: 0.22,
      },
    ],
  },
  strip: {
    showGrid: true,
    showSheen: true,
    density: 0.64,
    lightIntensity: 0.82,
    waveBase: [245, 223, 158],
    bubbles: [],
    curves: [
      {
        d: 'M-40 190 C 340 150, 740 230, 1140 175 S 1380 160, 1480 192',
        stroke: '#E6C265',
        opacity: 0.3,
        width: 1.25,
        dash: '190 810',
        durDash: 11.6,
        driftY: 5,
        driftX: 8,
        durDrift: 8.8,
        phase: 0.14,
      },
    ],
  },
}

function createRng(seed) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

function buildParticles(width, height, density, isMobile, seedKey) {
  const area = Math.max(width * height, 240_000)
  const baseCount = Math.round((area / 22_000) * density)
  const count = isMobile
    ? Math.max(12, Math.min(30, Math.round(baseCount * 0.52)))
    : Math.max(20, Math.min(68, baseCount))

  const rand = createRng(seedKey)
  const list = []

  for (let i = 0; i < count; i++) {
    const roll = rand()
    const color = CHAMPAGNE_PALETTE[Math.floor(rand() * CHAMPAGNE_PALETTE.length)]
    // 3 depth tiers: far translucent bokeh globes, mid glowing orbs, near champagne specks
    let tier = 'near'
    let radius = (isMobile ? 1.9 : 2.2) + rand() * 2.2
    let vy = -(26 + rand() * 24)
    let vx = (rand() - 0.32) * 18
    let alpha = 0.44 + rand() * 0.32

    if (roll < 0.2) {
      tier = 'bokeh'
      radius = (isMobile ? 14 : 18) + rand() * (isMobile ? 13 : 20)
      vy = -(11 + rand() * 9)
      vx = (rand() - 0.5) * 9
      alpha = 0.15 + rand() * 0.12
    } else if (roll < 0.6) {
      tier = 'mid'
      radius = (isMobile ? 4.0 : 4.8) + rand() * 4.2
      vy = -(19 + rand() * 17)
      vx = (rand() - 0.28) * 15
      alpha = 0.34 + rand() * 0.26
    }

    list.push({
      tier,
      x: rand() * width,
      y: rand() * height,
      radius,
      vx,
      vy,
      alpha,
      color,
      swayAmp: 10 + rand() * 18,
      swaySpeed: 0.55 + rand() * 0.72,
      twinkleSpeed: 1.0 + rand() * 1.35,
      phase: rand() * Math.PI * 2,
    })
  }

  return list
}

function presetSeed(preset) {
  let hash = 97
  for (let i = 0; i < preset.length; i++) {
    hash = hash * 31 + preset.charCodeAt(i)
  }
  return hash
}

/**
 * Single unified animated background system for ALL cream, ivory & off-white
 * sections of Kumar Center. Preserves the Our Story visual language (golden
 * glass bubbles, flowing champagne curves, warm ambient light & faint blueprint
 * grid) with section-specific density balance so every section feels cohesive
 * without competing with text, cards, or real shop photographs.
 */
export default function LightAmbientBackdrop({
  preset = 'departments',
  className = '',
}) {
  const reduced = useReducedMotion()
  const [wrapRef, inView] = useInViewport('140px 0px')
  const canvasRef = useRef(null)
  const parallaxRef = useRef(null)
  const curveRefs = useRef([])
  const curveWrapRefs = useRef([])
  const bubbleRefs = useRef([])
  const tweensRef = useRef([])
  const inViewRef = useRef(inView)

  const cfg = PRESETS[preset] || PRESETS.departments

  useEffect(() => {
    inViewRef.current = inView
  }, [inView])

  // Continuous seamless Canvas 2D engine: champagne particles + flowing ambient light waves
  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const activeCfg = PRESETS[preset] || PRESETS.departments
    let width = 0
    let height = 0
    let dpr = 1
    let particles = []
    let rafId = null
    let lastTs = 0
    let elapsed = 0
    let destroyed = false

    const measureAndSeed = () => {
      const rect = wrap.getBoundingClientRect()
      const nextW = Math.max(1, Math.round(rect.width))
      const nextH = Math.max(1, Math.round(rect.height))
      const isMobile = window.matchMedia('(max-width: 639px)').matches
      dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5)

      if (Math.abs(nextW - width) < 4 && Math.abs(nextH - height) < 4 && particles.length) {
        return
      }

      width = nextW
      height = nextH
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      particles = buildParticles(
        width,
        height,
        activeCfg.density,
        isMobile,
        presetSeed(preset),
      )
    }

    const drawFrame = (timeSec) => {
      ctx.clearRect(0, 0, width, height)

      // 1. Soft flowing champagne-gold & warm-ivory ambient light gradients
      const [wr, wg, wb] = activeCfg.waveBase
      const intensity = activeCfg.lightIntensity
      const maxDim = Math.max(width, height)

      const waves = [
        {
          cx: width * (0.5 + 0.36 * Math.sin(timeSec * 0.17)),
          cy: height * (0.45 + 0.28 * Math.cos(timeSec * 0.13)),
          rad: maxDim * 0.46,
          alpha: (0.26 + 0.07 * Math.sin(timeSec * 0.26)) * intensity,
          rgb: [wr, wg, wb],
        },
        {
          cx: width * (0.5 + 0.34 * Math.cos(timeSec * 0.15 + 1.8)),
          cy: height * (0.52 + 0.3 * Math.sin(timeSec * 0.12 + 0.7)),
          rad: maxDim * 0.4,
          alpha: (0.21 + 0.06 * Math.cos(timeSec * 0.22 + 1.1)) * intensity,
          rgb: [238, 224, 194],
        },
        {
          cx: width * (0.5 + 0.28 * Math.sin(timeSec * 0.11 + 3.4)),
          cy: height * (0.48 + 0.26 * Math.sin(timeSec * 0.16 + 2.2)),
          rad: maxDim * 0.34,
          alpha: (0.16 + 0.05 * Math.sin(timeSec * 0.3 + 2.5)) * intensity,
          rgb: [222, 232, 246],
        },
      ]

      for (let i = 0; i < waves.length; i++) {
        const wv = waves[i]
        const grad = ctx.createRadialGradient(wv.cx, wv.cy, 0, wv.cx, wv.cy, wv.rad)
        grad.addColorStop(0, `rgba(${wv.rgb[0]}, ${wv.rgb[1]}, ${wv.rgb[2]}, ${wv.alpha})`)
        grad.addColorStop(0.55, `rgba(${wv.rgb[0]}, ${wv.rgb[1]}, ${wv.rgb[2]}, ${wv.alpha * 0.38})`)
        grad.addColorStop(1, `rgba(${wv.rgb[0]}, ${wv.rgb[1]}, ${wv.rgb[2]}, 0)`)
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, width, height)
      }

      // 2. Multi-depth floating champagne & pale-gold particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const [r, g, b] = p.color
        const swayX = Math.sin(timeSec * p.swaySpeed + p.phase) * p.swayAmp
        const twinkle = 0.72 + 0.28 * Math.sin(timeSec * p.twinkleSpeed + p.phase)
        const a = p.alpha * twinkle
        const px = p.x + swayX
        const py = p.y

        if (p.tier === 'bokeh') {
          const grad = ctx.createRadialGradient(px, py, 0, px, py, p.radius)
          grad.addColorStop(0, `rgba(255, 250, 232, ${a * 0.9})`)
          grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${a})`)
          grad.addColorStop(0.72, `rgba(${r}, ${g}, ${b}, ${a * 0.34})`)
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(px, py, p.radius, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${a * 0.42})`
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.arc(px, py, p.radius * 0.86, 0, Math.PI * 2)
          ctx.stroke()
        } else if (p.tier === 'mid') {
          const halo = p.radius * 2.8
          const grad = ctx.createRadialGradient(px, py, 0, px, py, halo)
          grad.addColorStop(0, `rgba(255, 252, 238, ${Math.min(0.82, a * 1.1)})`)
          grad.addColorStop(0.28, `rgba(${r}, ${g}, ${b}, ${a})`)
          grad.addColorStop(0.58, `rgba(${r}, ${g}, ${b}, ${a * 0.34})`)
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(px, py, halo, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const halo = p.radius * 2.2
          const grad = ctx.createRadialGradient(px, py, 0, px, py, halo)
          grad.addColorStop(0, `rgba(255, 252, 235, ${Math.min(0.9, a * 1.12)})`)
          grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, ${a * 0.84})`)
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(px, py, halo, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    const tick = (ts) => {
      if (destroyed) return
      if (!lastTs) lastTs = ts
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts

      if (inViewRef.current && !document.hidden) {
        elapsed += dt
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i]
          p.x += p.vx * dt
          p.y += p.vy * dt

          const pad = p.radius * 2.5 + 16
          if (p.y < -pad) {
            p.y = height + pad
            p.x = (p.x + width) % width
          }
          if (p.x < -pad) p.x = width + pad
          else if (p.x > width + pad) p.x = -pad
        }
        drawFrame(elapsed)
      }

      rafId = window.requestAnimationFrame(tick)
    }

    measureAndSeed()
    drawFrame(1.2)

    const ro = new ResizeObserver(measureAndSeed)
    ro.observe(wrap)

    if (!reduced) {
      rafId = window.requestAnimationFrame(tick)
    }

    return () => {
      destroyed = true
      ro.disconnect()
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [preset, reduced, wrapRef])

  // GSAP: seamless flowing curves, breathing opacity, golden glass bubbles & scroll parallax
  useEffect(() => {
    if (reduced || !wrapRef.current) return
    const activeCfg = PRESETS[preset] || PRESETS.departments

    const ctx = gsap.context(() => {
      const tweens = []

      activeCfg.curves.forEach((c, idx) => {
        const pathEl = curveRefs.current[idx]
        const wrapEl = curveWrapRefs.current[idx]

        // Seamless pathLength="1000" dash loop (0 -> -1000, zero abrupt reset!)
        if (pathEl) {
          tweens.push(
            gsap
              .fromTo(
                pathEl,
                { strokeDashoffset: 0 },
                {
                  strokeDashoffset: -1000,
                  duration: c.durDash,
                  repeat: -1,
                  ease: 'none',
                },
              )
              .progress(c.phase),
          )
          tweens.push(
            gsap
              .fromTo(
                pathEl,
                { strokeOpacity: c.opacity * 0.55 },
                {
                  strokeOpacity: c.opacity,
                  duration: c.durDrift * 0.85,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                },
              )
              .progress(c.phase),
          )
        }

        // Gentle horizontal/vertical breathing drift so the whole curve feels alive
        if (wrapEl) {
          tweens.push(
            gsap
              .fromTo(
                wrapEl,
                { y: -c.driftY, x: -c.driftX },
                {
                  y: c.driftY,
                  x: c.driftX,
                  duration: c.durDrift,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                },
              )
              .progress(c.phase),
          )
        }
      })

      activeCfg.bubbles.forEach((b, idx) => {
        const el = bubbleRefs.current[idx]
        if (!el) return
        tweens.push(
          gsap
            .fromTo(
              el,
              { y: -b.fy * 0.6, x: -b.fx * 0.6, rotation: -6 },
              {
                y: b.fy,
                x: b.fx,
                rotation: 6,
                duration: b.d,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
              },
            )
            .progress(b.p),
        )
      })

      tweensRef.current = tweens

      // Subtle ScrollTrigger vertical depth parallax
      if (parallaxRef.current && wrapRef.current.parentElement) {
        gsap.to(parallaxRef.current, {
          y: -28,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        })
      }
    }, wrapRef)

    return () => {
      tweensRef.current = []
      ctx.revert()
    }
  }, [reduced, preset, wrapRef])

  useEffect(() => {
    tweensRef.current.forEach((tw) => {
      if (!tw) return
      if (inView) tw.play()
      else tw.pause()
    })
  }, [inView])

  const pausedClass = !inView || reduced ? 'light-anim-paused' : ''

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {/* Preserved faint drifting technical blueprint grid */}
      {cfg.showGrid && (
        <div
          className={`light-blueprint-grid absolute -inset-16 will-change-transform ${pausedClass}`}
        />
      )}

      {/* Subtle diagonal warm champagne reflection sheen */}
      {cfg.showSheen && (
        <div
          className={`light-sheen-sweep absolute inset-y-0 left-0 w-[44%] will-change-transform ${pausedClass}`}
        />
      )}

      {/* Full-section Canvas 2D layer: flowing ambient light + continuous floating particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
      />

      {/* Scroll-parallax overlay for seamless champagne-gold curves & glass bubbles */}
      <div ref={parallaxRef} className="absolute inset-0 will-change-transform">
        {cfg.curves.length > 0 && (
          <svg
            viewBox="0 0 1440 360"
            preserveAspectRatio="none"
            fill="none"
            className="absolute inset-0 h-full w-full"
          >
            {cfg.curves.map((c, idx) => (
              <g
                key={idx}
                ref={(el) => {
                  curveWrapRefs.current[idx] = el
                }}
                className="will-change-transform"
              >
                <path
                  ref={(el) => {
                    curveRefs.current[idx] = el
                  }}
                  d={c.d}
                  pathLength="1000"
                  stroke={c.stroke}
                  strokeOpacity={c.opacity}
                  strokeWidth={c.width}
                  strokeLinecap="round"
                  strokeDasharray={c.dash}
                />
              </g>
            ))}
          </svg>
        )}

        {cfg.bubbles.map((b, idx) => (
          <div
            key={idx}
            ref={(el) => {
              bubbleRefs.current[idx] = el
            }}
            className={`absolute rounded-full border border-[#D4A017]/32 backdrop-blur-[2.5px] will-change-transform ${b.pos} ${b.size}`}
            style={{
              background:
                'radial-gradient(circle at 30% 26%, rgba(255,255,255,0.88) 0%, rgba(246,222,150,0.34) 40%, rgba(220,228,240,0.22) 76%, rgba(255,255,255,0.08) 100%)',
              boxShadow:
                'inset 0 1px 8px rgba(255,255,255,0.85), inset 0 -5px 10px rgba(212,160,23,0.18), 0 8px 18px -8px rgba(16,47,104,0.14)',
            }}
          >
            <span className="absolute left-[20%] top-[16%] h-[25%] w-[34%] -rotate-25 rounded-full bg-white/85 blur-[1px]" />
          </div>
        ))}
      </div>
    </div>
  )
}
