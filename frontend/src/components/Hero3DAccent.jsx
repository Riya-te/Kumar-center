import { Float } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { Component, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

/**
 * Simple ErrorBoundary so WebGL unavailability never breaks the hero.
 */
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
 * Subtle precision hex nut + blueprint rings representing hardware craftsmanship.
 * Kept intentionally low-poly and understated so photography stays the star.
 */
function HardwareEmblem3D() {
  const groupRef = useRef(null)
  const ringRef = useRef(null)

  // Procedural hexagonal nut with cylindrical bore
  const hexNutGeometry = useMemo(() => {
    const outer = new THREE.Shape()
    const radius = 1.15
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(angle) * radius
      const y = Math.sin(angle) * radius
      if (i === 0) outer.moveTo(x, y)
      else outer.lineTo(x, y)
    }
    outer.closePath()

    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.56, 0, Math.PI * 2, true)
    outer.holes.push(hole)

    const geom = new THREE.ExtrudeGeometry(outer, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.06,
      bevelThickness: 0.06,
    })
    geom.center()
    return geom
  }, [])

  useEffect(() => {
    return () => {
      hexNutGeometry.dispose()
    }
  }, [hexNutGeometry])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.16
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.38 + state.pointer.y * 0.18,
        0.04,
      )
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        -0.12 + state.pointer.x * 0.12,
        0.04,
      )
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= dt * 0.08
    }
  })

  return (
    <Float speed={1.6} rotationIntensity={0.2} floatIntensity={0.35}>
      <group ref={groupRef} scale={1.15}>
        {/* Brushed gold hexagonal nut */}
        <mesh geometry={hexNutGeometry}>
          <meshStandardMaterial
            color="#FFC400"
            metalness={0.78}
            roughness={0.32}
            transparent
            opacity={0.34}
          />
        </mesh>

        {/* Crisp blueprint wireframe overlay */}
        <mesh geometry={hexNutGeometry} scale={1.015}>
          <meshBasicMaterial
            color="#DCE4F0"
            wireframe
            transparent
            opacity={0.14}
          />
        </mesh>

        {/* Outer precision washer ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 2.2, 0, 0]}>
          <torusGeometry args={[2.05, 0.025, 12, 72]} />
          <meshBasicMaterial color="#FFC400" transparent opacity={0.26} />
        </mesh>

        {/* Secondary architectural orbit ring */}
        <mesh rotation={[Math.PI / 3.2, 0.5, 0]}>
          <torusGeometry args={[2.55, 0.015, 8, 84]} />
          <meshBasicMaterial color="#DCE4F0" transparent opacity={0.18} />
        </mesh>
      </group>
    </Float>
  )
}

export default function Hero3DAccent() {
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    const mqDesktop = window.matchMedia('(min-width: 1024px)')
    const mqReduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setShouldRender(mqDesktop.matches && !mqReduced.matches)
    }
    update()
    mqDesktop.addEventListener('change', update)
    mqReduced.addEventListener('change', update)
    return () => {
      mqDesktop.removeEventListener('change', update)
      mqReduced.removeEventListener('change', update)
    }
  }, [])

  if (!shouldRender) return null

  return (
    <SceneErrorBoundary>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-10 z-0 hidden h-[520px] w-[520px] opacity-85 lg:block xl:right-4 xl:top-2"
      >
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0, 6.2], fov: 38 }}
          gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
        >
          <ambientLight intensity={0.75} />
          <directionalLight position={[4, 5, 4]} intensity={1.8} color="#FFF4CC" />
          <directionalLight position={[-4, -3, 2]} intensity={0.9} color="#DCE4F0" />
          <HardwareEmblem3D />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
