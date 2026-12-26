import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { MEDIA_MAP } from '../data/media'

/**
 * Elegant, brief branded entrance loader using the original Kumar Center logo.
 * Plays quickly once per session and respects prefers-reduced-motion.
 */
export default function BrandLoader() {
  const [visible, setVisible] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return false
      }
      return !sessionStorage.getItem('kc_loader_seen')
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => {
      setVisible(false)
      try {
        sessionStorage.setItem('kc_loader_seen', '1')
      } catch {
        // Ignore
      }
    }, 820)
    return () => clearTimeout(timer)
  }, [visible])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0B214B] text-white"
          aria-label="Loading Kumar Center"
        >
          <div className="architectural-grid pointer-events-none absolute inset-0 opacity-50" />

          <div className="relative flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
              className="absolute h-28 w-28 rounded-full border-2 border-[#FFC400]/25 border-t-[#FFC400]"
            />
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-22 w-22 items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-[0_0_40px_rgba(255,196,0,0.3)]"
            >
              <img
                src={MEDIA_MAP.logo}
                alt="Kumar Center"
                className="h-full w-full rounded-full object-contain"
              />
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.12 }}
            className="relative z-10 mt-6 text-center"
          >
            <p className="font-display text-lg font-extrabold tracking-tight text-white">
              Kumar Center
            </p>
            <p className="font-hindi mt-0.5 text-sm font-semibold text-[#FFC400]">
              कुमार सेंटर · Est. 2000
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
