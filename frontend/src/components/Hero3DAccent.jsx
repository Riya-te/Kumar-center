import { Float } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useInViewport } from '../hooks/useInViewport'
import StudioLighting from './three/StudioLighting'

class SceneErrorBoundary extends Component {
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
 * Shared procedural hero hardware emblem: brushed-gold precision hex nut,
 * companion chrome bolt head, washer ring, and blueprint orbit rings.
 */
function HardwareEmblem3D() {
  const groupRef = useRef(null)
  const ringRef = useRef(null)
  const boltRef = useRef(null)

  const hexNutGeometry = useMemo(() => {
    const outer = new THREE.Shape()
    const radius = 1.1
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (i === 0) outer.moveTo(x, y)
      else outer.lineTo(x, y)
    }
    outer.closePath()
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.54, 0, Math.PI * 2, true)
    outer.holes.push(hole)
    const geom = new THREE.ExtrudeGeometry(outer, {
      depth: 0.4,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.055,
      bevelThickness: 0.055,
    })
    geom.center()
    return geom
  }, [])

  useEffect(() => () => hexNutGeometry.dispose(), [hexNutGeometry])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.14
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.36 + state.pointer.y * 0.18,
        0.04,
      )
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -0.1 + state.pointer.x * 0.12,
        0.04,
      )
    }
    if (ringRef.current) ringRef.current.rotation.z -= dt * 0.07
    if (boltRef.current) boltRef.current.rotation.y -= dt * 0.25
  })

  return (
    <Float speed={1.4} rotationIntensity={0.18} floatIntensity={0.3}>
      <group ref={groupRef} scale={1.12}>
        {/* Primary brushed-gold hex nut */}
        <mesh geometry={hexNutGeometry}>
          <meshStandardMaterial
            color="#FFC400"
            metalness={0.86}
            roughness={0.26}
            transparent
            opacity={0.36}
          />
        </mesh>

        {/* Crisp drafting wireframe */}
        <mesh geometry={hexNutGeometry} scale={1.015}>
          <meshBasicMaterial color="#DCE4F0" wireframe transparent opacity={0.14} />
        </mesh>

        {/* Companion precision chrome hex bolt */}
        <group ref={boltRef} position={[1.45, -0.85, 0.35]} rotation={[0.5, 0.4, 0.2]} scale={0.44}>
          <mesh geometry={hexNutGeometry}>
            <meshStandardMaterial color="#CBD5E1" metalness={0.94} roughness={0.18} transparent opacity={0.48} />
          </mesh>
          <mesh position={[0, 0, -0.58]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.38, 0.38, 1.0, 18]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.25} transparent opacity={0.45} />
          </mesh>
        </group>

        {/* Outer precision washer ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[2.02, 0.025, 12, 72]} />
          <meshBasicMaterial color="#FFC400" transparent opacity={0.28} />
        </mesh>

        {/* Secondary architectural orbit ring */}
        <mesh rotation={[Math.PI / 3.2, 0.5, 0]}>
          <torusGeometry args={[2.52, 0.015, 8, 84]} />
          <meshBasicMaterial color="#DCE4F0" transparent opacity={0.18} />
        </mesh>
      </group>
    </Float>
  )
}

const HERO_SHADOW_CONFIG = { enabled: false, type: THREE.PCFShadowMap }

export default function Hero3DAccent() {
  const [wrapRef, inView] = useInViewport('120px 0px')
  const [contextLost, setContextLost] = useState(false)
  const [shouldRender, setShouldRender] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(min-width: 1024px)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
  })

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setShouldRender(mqDesktop.matches && !mqReduced.matches)
    mqDesktop.addEventListener('change', update)
    mqReduced.addEventListener('change', update)
    return () => {
      mqDesktop.removeEventListener('change', update)
      mqReduced.removeEventListener('change', update)
    }
  }, [])

  if (!shouldRender || contextLost) return null

  return (
    <SceneErrorBoundary>
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-10 z-0 hidden h-[520px] w-[520px] opacity-85 lg:block xl:right-4 xl:top-2"
      >
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          shadows={HERO_SHADOW_CONFIG}
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              setContextLost(true)
            })
          }}
        >
          <StudioLighting compact />
          <HardwareEmblem3D />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
