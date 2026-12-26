import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

const STAGE_COLORS = [
  new THREE.Color('#FFC400'), // 01 Hardware — industrial gold
  new THREE.Color('#38BDF8'), // 02 Electrical — crisp electric blue
  new THREE.Color('#7DD3FC'), // 03 Plumbing — cool water cyan
  new THREE.Color('#E2C044'), // 04 Paints — warm metallic gold
  new THREE.Color('#F59E0B'), // 05 Household & Agriculture — warm showroom amber
]

const SECONDARY_COLORS = [
  new THREE.Color('#7DA6E8'),
  new THREE.Color('#FFD166'),
  new THREE.Color('#FFC400'),
  new THREE.Color('#93C5FD'),
  new THREE.Color('#FDE68A'),
]

/**
 * Real-time Three.js industrial showroom environment rendered inside the
 * existing ShowcaseScene3D canvas (zero extra WebGL contexts).
 * Features:
 * - Seamlessly scrolling technical blueprint floor grid
 * - Counter-rotating circular wireframe technical rings
 * - Floating 3D metallic dust particle field (adaptive count for mobile)
 * - Smooth stage-reactive rim lighting interpolation
 */
export default function IndustrialEnvironment3D({
  progressRef,
  compact = false,
}) {
  const gridRef = useRef(null)
  const outerRingRef = useRef(null)
  const innerRingRef = useRef(null)
  const arcRef = useRef(null)
  const dustRef = useRef(null)
  const rimLightRef = useRef(null)
  const outerMatRef = useRef(null)
  const innerMatRef = useRef(null)
  const arcMatRef = useRef(null)
  const targetA = useMemo(() => new THREE.Color(), [])
  const targetB = useMemo(() => new THREE.Color(), [])

  const particleCount = compact ? 44 : 96

  // Deterministic pseudo-random floating metallic dust geometry (zero Math.random() in render)
  const dustGeo = useMemo(() => {
    const positions = new Float32Array(particleCount * 3)
    let seed = 1337
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (rand() - 0.5) * (compact ? 6.4 : 9.2)
      positions[i * 3 + 1] = (rand() - 0.5) * (compact ? 4.8 : 5.4)
      positions[i * 3 + 2] = -0.8 - rand() * 3.8
    }

    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return g
  }, [particleCount, compact])

  useEffect(() => {
    return () => dustGeo.dispose()
  }, [dustGeo])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const stageIdx =
      p < 0.2 ? 0 : p < 0.42 ? 1 : p < 0.64 ? 2 : p < 0.85 ? 3 : 4

    targetA.copy(STAGE_COLORS[stageIdx])
    targetB.copy(SECONDARY_COLORS[stageIdx])

    // Smoothly transition technical ring & rim light colours per active stage
    if (rimLightRef.current) {
      rimLightRef.current.color.lerp(targetA, Math.min(1, delta * 3))
      rimLightRef.current.intensity = THREE.MathUtils.lerp(
        rimLightRef.current.intensity,
        stageIdx === 4 ? 2.4 : stageIdx === 1 ? 2.2 : 1.7,
        Math.min(1, delta * 3),
      )
    }
    if (outerMatRef.current) {
      outerMatRef.current.color.lerp(targetA, Math.min(1, delta * 2.5))
    }
    if (innerMatRef.current) {
      innerMatRef.current.color.lerp(targetB, Math.min(1, delta * 2.5))
    }
    if (arcMatRef.current) {
      arcMatRef.current.color.lerp(targetA, Math.min(1, delta * 2.5))
    }

    // Continuous seamless scrolling blueprint floor grid
    if (gridRef.current) {
      const cell = 10 / 20
      gridRef.current.position.z = (t * 0.46) % cell
    }

    // Slow counter-rotating wireframe technical rings behind the products
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = t * 0.16 + p * 1.4
      outerRingRef.current.rotation.x = 0.22 + Math.sin(t * 0.35) * 0.06
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z = -t * 0.22 - p * 1.1
      innerRingRef.current.rotation.y = 0.35 + Math.cos(t * 0.28) * 0.08
    }
    if (arcRef.current) {
      arcRef.current.rotation.z = t * 0.34
    }

    // Lively upward drift on metallic dust cloud
    if (dustRef.current) {
      dustRef.current.rotation.y = t * 0.042 + p * 0.45
      dustRef.current.position.y = Math.sin(t * 0.48) * 0.24
    }
  })

  return (
    <group>
      {/* Dynamic stage-tinted rim light */}
      <pointLight
        ref={rimLightRef}
        position={[-2.6, 1.4, -0.8]}
        intensity={1.7}
        distance={11}
        decay={2}
        color="#FFC400"
      />

      {/* Slowly drifting wireframe industrial floor grid */}
      <gridHelper
        ref={gridRef}
        args={[10, 20, '#FFC400', '#2E5699']}
        position={[0, compact ? -1.85 : -1.92, 0]}
        material-opacity={compact ? 0.18 : 0.22}
        material-transparent
      />

      {/* Rotating concentric technical rings behind the 3D exhibition */}
      <group position={[0, 0.08, compact ? -2.2 : -1.9]} scale={compact ? 0.84 : 1}>
        <mesh ref={outerRingRef}>
          <torusGeometry args={[2.55, 0.012, 8, 96]} />
          <meshBasicMaterial
            ref={outerMatRef}
            color="#FFC400"
            transparent
            opacity={0.28}
          />
        </mesh>

        <mesh ref={innerRingRef}>
          <torusGeometry args={[1.92, 0.01, 8, 72]} />
          <meshBasicMaterial
            ref={innerMatRef}
            color="#7DA6E8"
            transparent
            opacity={0.24}
          />
        </mesh>

        {/* Partial technical golden caliper arc */}
        <mesh ref={arcRef}>
          <torusGeometry args={[2.24, 0.018, 8, 48, Math.PI * 0.62]} />
          <meshBasicMaterial
            ref={arcMatRef}
            color="#FFC400"
            transparent
            opacity={0.42}
          />
        </mesh>
      </group>

      {/* Floating 3D metallic dust particle field */}
      <points ref={dustRef} geometry={dustGeo}>
        <pointsMaterial
          color="#F5E6B8"
          size={compact ? 0.056 : 0.052}
          sizeAttenuation
          transparent
          opacity={0.72}
          depthWrite={false}
        />
      </points>
    </group>
  )
}
