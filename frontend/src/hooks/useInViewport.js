import { useEffect, useRef, useState } from 'react'

/**
 * Tracks whether a section/canvas wrapper is near the visible viewport so WebGL
 * scenes automatically pause their animation loop when scrolled off-screen.
 */
export function useInViewport(rootMargin = '180px 0px') {
  const ref = useRef(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry.isIntersecting)),
      { rootMargin, threshold: 0.01 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [rootMargin])

  return [ref, inView]
}
