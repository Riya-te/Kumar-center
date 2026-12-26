import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

/**
 * Razor-thin golden scroll progress bar fixed cleanly at the top edge.
 */
export default function ScrollProgressBar() {
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  })

  if (reduced) return null

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-gradient-to-r from-[#173D78] via-[#FFC400] to-[#FFE173] shadow-[0_0_8px_rgba(255,196,0,0.45)]"
    />
  )
}
