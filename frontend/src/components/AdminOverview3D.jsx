import { Canvas, useFrame } from '@react-three/fiber'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useInViewport } from '../hooks/useInViewport'
import StudioLighting from './three/StudioLighting'

const SHADOW_CONFIG = { enabled: false, type: THREE.PCFShadowMap }

class AccentErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return null
    return this.props.children
  }
}

/**
 * Lightweight brushed-gold precision hex nut & drafting ring used solely
 * inside the Admin Overview banner — zero interference with forms or tables.
 */
function OverviewHardwareBadge() {
  const groupRef = useRef(null)
  const ringRef = useRef(null)

  const hexGeo = useMemo(() => {
    const outer = new THREE.Shape()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(a) * 0.92
      const y = Math.sin(a) * 0.92
      if (i === 0) outer.moveTo(x, y)
      else outer.lineTo(x, y)
    }
    outer.closePath()
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.44, 0, Math.PI * 2, true)
    outer.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(outer, {
      depth: 0.34,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.045,
      bevelThickness: 0.045,
    })
    g.center()
    return g
  }, [])

  useEffect(() => () => hexGeo.dispose(), [hexGeo])

  useFrame((_state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.28
      groupRef.current.rotation.x = 0.38
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.16
    }
  })

  return (
    <group ref={groupRef}>
      <mesh geometry={hexGeo}>
        <meshStandardMaterial color="#FFC400" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0, 0]}>
        <torusGeometry args={[1.48, 0.025, 10, 56]} />
        <meshBasicMaterial color="#DCE4F0" transparent opacity={0.48} />
      </mesh>
    </group>
  )
}

export default function AdminOverview3D() {
  const [wrapRef, inView] = useInViewport('80px 0px')
  const [contextLost, setContextLost] = useState(false)
  const [compact, setCompact] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  )
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  )

  useEffect(() => {
    const mqMob = window.matchMedia('(max-width: 767px)')
    const mqRed = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMob = (e) => setCompact(e.matches)
    const onRed = (e) => setReduced(e.matches)
    mqMob.addEventListener('change', onMob)
    mqRed.addEventListener('change', onRed)
    return () => {
      mqMob.removeEventListener('change', onMob)
      mqRed.removeEventListener('change', onRed)
    }
  }, [])

  // Skip WebGL on reduced-motion or lost context — render crisp static gold accent ring
  if (reduced || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-[#FFC400]/45 bg-[#FFC400]/10 sm:h-28 sm:w-28"
      >
        <div className="h-12 w-12 rotate-12 rounded-xl border-2 border-[#FFC400]" />
      </div>
    )
  }

  return (
    <AccentErrorBoundary>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none h-24 w-24 shrink-0 sm:h-28 sm:w-28 md:h-32 md:w-32"
      >
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          shadows={SHADOW_CONFIG}
          dpr={compact ? [1, 1.15] : [1, 1.5]}
          camera={{ position: [0, 0, 4.4], fov: 36 }}
          gl={{ alpha: true, antialias: !compact, powerPreference: 'low-power' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              setContextLost(true)
            })
          }}
        >
          <StudioLighting compact />
          <OverviewHardwareBadge />
        </Canvas>
      </div>
    </AccentErrorBoundary>
  )
}
