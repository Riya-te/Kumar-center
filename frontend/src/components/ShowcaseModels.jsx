import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Smooth stage weight helper (bell-curve fade in/out over scroll progress [0..1]).
 */
function stageWeight(progress, center, halfWidth, fade = 0.065) {
  const dist = Math.abs(progress - center)
  if (dist >= halfWidth + fade) return 0
  if (dist <= halfWidth - fade) return 1
  return 1 - THREE.MathUtils.smoothstep(dist, halfWidth - fade, halfWidth + fade)
}

/**
 * Shared procedural PBR materials memoized once and properly disposed on unmount.
 */
function useHardwareMaterials() {
  const mats = useMemo(() => {
    return {
      chrome: new THREE.MeshStandardMaterial({
        color: '#E2E8F0',
        metalness: 0.96,
        roughness: 0.14,
      }),
      brushedSteel: new THREE.MeshStandardMaterial({
        color: '#94A3B8',
        metalness: 0.88,
        roughness: 0.34,
      }),
      goldMetal: new THREE.MeshStandardMaterial({
        color: '#FFC400',
        metalness: 0.82,
        roughness: 0.24,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#D4A017',
        metalness: 0.9,
        roughness: 0.26,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: '#C87542',
        metalness: 0.88,
        roughness: 0.3,
      }),
      navyPaint: new THREE.MeshStandardMaterial({
        color: '#102D59',
        metalness: 0.28,
        roughness: 0.38,
      }),
      royalPaint: new THREE.MeshStandardMaterial({
        color: '#173D78',
        metalness: 0.25,
        roughness: 0.4,
      }),
      matteWhite: new THREE.MeshStandardMaterial({
        color: '#F1F5F9',
        metalness: 0.04,
        roughness: 0.58,
      }),
      matteDark: new THREE.MeshStandardMaterial({
        color: '#172033',
        metalness: 0.15,
        roughness: 0.65,
      }),
      wood: new THREE.MeshStandardMaterial({
        color: '#8B5A2B',
        metalness: 0.02,
        roughness: 0.78,
      }),
      bristle: new THREE.MeshStandardMaterial({
        color: '#E8CFA0',
        metalness: 0.0,
        roughness: 0.92,
      }),
      bulbGlass: new THREE.MeshPhysicalMaterial({
        color: '#FFFBEB',
        emissive: '#FFD166',
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.05,
        transmission: 0.22,
        thickness: 0.6,
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: '#7DD3FC',
        roughness: 0.06,
        metalness: 0.05,
        transparent: true,
        opacity: 0.78,
      }),
    }
  }, [])

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose())
    }
  }, [mats])

  return mats
}

/**
 * STAGE 1: Hardware & Tools — Wrench, Hammer, Screwdriver, Hex Nuts & Bolts, Pliers.
 */
function Stage1Hardware({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const wrenchRef = useRef(null)
  const hammerRef = useRef(null)
  const screwRef = useRef(null)
  const nutRef = useRef(null)
  const pliersRef = useRef(null)

  const hexGeo = useMemo(() => {
    const shape = new THREE.Shape()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(a) * 0.34
      const y = Math.sin(a) * 0.34
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()
    const hole = new THREE.Path()
    hole.absarc(0, 0, 0.16, 0, Math.PI * 2, true)
    shape.holes.push(hole)
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.025,
      bevelThickness: 0.025,
    })
    g.center()
    return g
  }, [])

  const wrenchJawGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.absarc(0, 0, 0.42, 0.55, Math.PI * 2 - 0.55, false)
    s.lineTo(0.12, -0.15)
    s.lineTo(0.12, 0.15)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.12,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    })
    g.center()
    return g
  }, [])

  useEffect(() => {
    return () => {
      hexGeo.dispose()
      wrenchJawGeo.dispose()
    }
  }, [hexGeo, wrenchJawGeo])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.1, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.0) / 0.22, 0, 1)
    grp.scale.setScalar((0.68 + 0.34 * w) * (compact ? 0.78 : 1))
    grp.position.y = (1 - w) * (p > 0.1 ? 1.8 : -1.5) + Math.sin(t * 0.9) * 0.06
    grp.rotation.y = (local - 0.5) * 0.9 + Math.sin(t * 0.4) * 0.08

    if (wrenchRef.current) {
      wrenchRef.current.rotation.z = 0.55 + local * 0.35 + Math.sin(t * 0.8) * 0.04
    }
    if (hammerRef.current) {
      hammerRef.current.rotation.z = -0.62 - local * 0.25 + Math.cos(t * 0.75) * 0.04
    }
    if (screwRef.current) {
      screwRef.current.rotation.x = 0.25 + t * 0.35
    }
    if (nutRef.current) {
      nutRef.current.rotation.y = t * 0.7
      nutRef.current.rotation.x = t * 0.4
    }
    if (pliersRef.current) {
      pliersRef.current.rotation.z = -0.25 + Math.sin(t * 0.65) * 0.06
    }
  })

  return (
    <group ref={groupRef}>
      {/* Adjustable Wrench */}
      <group ref={wrenchRef} position={[-0.75, 0.15, 0.15]}>
        <mesh material={mats.chrome} castShadow receiveShadow>
          <boxGeometry args={[0.24, 2.2, 0.11]} />
        </mesh>
        <mesh geometry={wrenchJawGeo} material={mats.chrome} position={[0, 1.12, 0]} rotation={[0, 0, Math.PI / 2.4]} castShadow />
        <mesh material={mats.goldMetal} position={[0.1, 0.85, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.09, 0.09, 0.16, 16]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0, -0.55, 0]} castShadow>
          <boxGeometry args={[0.28, 1.0, 0.14]} />
        </mesh>
      </group>

      {/* Claw Hammer */}
      <group ref={hammerRef} position={[0.68, 0.2, -0.15]}>
        <mesh material={mats.wood} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.13, 2.25, 18]} />
        </mesh>
        <group position={[0, 1.05, 0]}>
          <mesh material={mats.brushedSteel} rotation={[0, 0, Math.PI / 2]} castShadow>
            <boxGeometry args={[0.32, 1.05, 0.3]} />
          </mesh>
          <mesh material={mats.chrome} position={[-0.58, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.16, 0.18, 0.22, 18]} />
          </mesh>
          <mesh material={mats.brushedSteel} position={[0.52, -0.06, 0]} rotation={[0, 0, -0.45]}>
            <boxGeometry args={[0.34, 0.14, 0.22]} />
          </mesh>
        </group>
      </group>

      {/* Screwdriver */}
      <group ref={screwRef} position={[0.05, -0.82, 0.52]} rotation={[0, 0, Math.PI / 2.3]}>
        <mesh material={mats.goldMetal} castShadow>
          <cylinderGeometry args={[0.15, 0.14, 0.85, 12]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.165, 0.165, 0.26, 12]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.92, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 1.1, 14]} />
        </mesh>
        <mesh material={mats.brushedSteel} position={[0, 1.5, 0]}>
          <boxGeometry args={[0.11, 0.16, 0.03]} />
        </mesh>
      </group>

      {/* Orbiting Hex Nuts & Bolt */}
      <group ref={nutRef} position={[-0.12, 1.18, 0.35]}>
        <mesh geometry={hexGeo} material={mats.brass} castShadow />
      </group>
      {!compact && (
        <>
          <group position={[1.25, -0.78, 0.3]} rotation={[0.6, 0.5, 0.2]}>
            <mesh geometry={hexGeo} material={mats.goldMetal} scale={0.78} castShadow />
            <mesh material={mats.chrome} position={[0, -0.42, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.72, 16]} />
            </mesh>
          </group>
          {/* Pliers */}
          <group ref={pliersRef} position={[-1.28, -0.58, -0.25]} scale={0.78}>
            <mesh material={mats.goldMetal} position={[-0.12, -0.45, 0]} rotation={[0, 0, -0.14]}>
              <boxGeometry args={[0.11, 1.05, 0.1]} />
            </mesh>
            <mesh material={mats.goldMetal} position={[0.12, -0.45, 0]} rotation={[0, 0, 0.14]}>
              <boxGeometry args={[0.11, 1.05, 0.1]} />
            </mesh>
            <mesh material={mats.brushedSteel} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.18, 0.18, 0.14, 18]} />
            </mesh>
            <mesh material={mats.chrome} position={[-0.08, 0.42, 0]} rotation={[0, 0, 0.12]}>
              <boxGeometry args={[0.11, 0.58, 0.1]} />
            </mesh>
            <mesh material={mats.chrome} position={[0.08, 0.42, 0]} rotation={[0, 0, -0.12]}>
              <boxGeometry args={[0.11, 0.58, 0.1]} />
            </mesh>
          </group>
        </>
      )}
    </group>
  )
}

/**
 * STAGE 2: Electrical & Lighting — Glowing LED Bulb, Switch Plate, 3-Pin Plug, Copper Wire Coil.
 */
function Stage2Electrical({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const bulbMeshRef = useRef(null)
  const bulbLightRef = useRef(null)
  const coilRef = useRef(null)
  const switchRef = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.32, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.2) / 0.24, 0, 1)
    grp.scale.setScalar((0.68 + 0.34 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.32 ? 1.8 : -1.5) + Math.sin(t * 1.1) * 0.05
    grp.rotation.y = (local - 0.5) * 0.75

    // Gently illuminate LED bulb as stage peaks
    if (bulbMeshRef.current?.material) {
      bulbMeshRef.current.material.emissiveIntensity =
        0.25 + w * 2.1 + Math.sin(t * 2.2) * 0.15
    }
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = w * 4.5
    }
    if (coilRef.current) {
      coilRef.current.rotation.z = t * 0.28
    }
    if (switchRef.current) {
      switchRef.current.rotation.x = Math.sin(t * 1.2) * 0.12
    }
  })

  return (
    <group ref={groupRef}>
      {/* Illuminated LED Bulb */}
      <group position={[0, 0.25, 0.25]}>
        <pointLight ref={bulbLightRef} color="#FFD166" distance={6} decay={2} intensity={0} />
        <mesh ref={bulbMeshRef} material={mats.bulbGlass} position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.68, 32, 24]} />
        </mesh>
        <mesh material={mats.matteWhite} position={[0, -0.05, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.36, 0.42, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, -0.42, 0]}>
          <cylinderGeometry args={[0.26, 0.24, 0.38, 22]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, -0.62, 0]}>
          <sphereGeometry args={[0.14, 16, 12]} />
        </mesh>
      </group>

      {/* Modular Switch Plate */}
      <group ref={switchRef} position={[-1.12, -0.35, -0.15]} rotation={[0.12, 0.38, 0]}>
        <mesh material={mats.matteWhite} castShadow receiveShadow>
          <boxGeometry args={[1.05, 1.05, 0.16]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, 0, 0.085]}>
          <boxGeometry args={[0.88, 0.88, 0.03]} />
        </mesh>
        <mesh material={mats.matteWhite} position={[-0.18, 0, 0.12]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.26, 0.46, 0.08]} />
        </mesh>
        <mesh material={mats.matteWhite} position={[0.18, 0, 0.12]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.26, 0.46, 0.08]} />
        </mesh>
      </group>

      {/* Copper Wire Coil */}
      <group ref={coilRef} position={[1.05, -0.42, -0.25]} rotation={[0.45, -0.4, 0]}>
        {[0, 0.11, 0.22].map((z) => (
          <mesh key={z} material={mats.copper} position={[0, 0, z]} castShadow>
            <torusGeometry args={[0.56, 0.075, 16, 40]} />
          </mesh>
        ))}
        <mesh material={mats.navyPaint} position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.38, 0.38, 0.32, 24]} />
        </mesh>
      </group>

      {/* 3-Pin Plug */}
      {!compact && (
        <group position={[0.05, -1.05, 0.55]} rotation={[0.3, -0.2, 0.35]}>
          <mesh material={mats.matteDark} castShadow>
            <boxGeometry args={[0.58, 0.44, 0.28]} />
          </mesh>
          <mesh material={mats.brass} position={[-0.16, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.32, 12]} />
          </mesh>
          <mesh material={mats.brass} position={[0.16, 0, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.32, 12]} />
          </mesh>
          <mesh material={mats.brass} position={[0, 0.14, 0.32]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.065, 0.065, 0.38, 12]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

/**
 * STAGE 3: Plumbing & Bathroom — Chrome Tap, Rain Shower Head, Brass Valve, PVC Elbow & Droplets.
 */
function Stage3Plumbing({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const dropsRef = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.54, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.42) / 0.24, 0, 1)
    grp.scale.setScalar((0.68 + 0.34 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.54 ? 1.8 : -1.5) + Math.sin(t * 0.9) * 0.05
    grp.rotation.y = (local - 0.5) * 0.95 + Math.sin(t * 0.35) * 0.08

    if (dropsRef.current) {
      dropsRef.current.children.forEach((drop, idx) => {
        const cycle = (t * 0.9 + idx * 0.33) % 1
        drop.position.y = -0.25 - cycle * 1.15
        drop.scale.setScalar(1 - cycle * 0.45)
      })
    }
  })

  return (
    <group ref={groupRef}>
      {/* Chrome Bib Cock Water Tap */}
      <group position={[-0.35, 0.05, 0.2]} rotation={[0.08, 0.28, 0]}>
        <mesh material={mats.chrome} position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.3, 0.3, 0.12, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 1.15, 22]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.4, -0.22, 0]} rotation={[0, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.14, 0.12, 0.58, 22]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.05, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.14, 0.5, 20]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.05, 0.62, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <boxGeometry args={[0.12, 0.78, 0.12]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0.05, 0.62, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.16, 16]} />
        </mesh>

        {/* Subtle glistening falling droplets */}
        <group ref={dropsRef} position={[0.46, 0, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} material={mats.water}>
              <sphereGeometry args={[0.065, 14, 12]} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Square Rain Shower Head */}
      <group position={[0.92, 0.82, -0.2]} rotation={[0.32, -0.35, 0]}>
        <mesh material={mats.chrome} castShadow>
          <boxGeometry args={[0.95, 0.1, 0.95]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.32, -0.28]} rotation={[0.7, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.68, 16]} />
        </mesh>
      </group>

      {/* Brass Ball Valve */}
      <group position={[0.85, -0.78, 0.35]} rotation={[0.15, -0.45, 0]}>
        <mesh material={mats.brass} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.88, 18]} />
        </mesh>
        <mesh material={mats.brass} position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.34, 16]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0.26, 0.45, 0]}>
          <boxGeometry args={[0.68, 0.09, 0.16]} />
        </mesh>
      </group>

      {/* PVC Pipe Elbow */}
      {!compact && (
        <group position={[-1.08, -0.82, -0.2]} rotation={[0.2, 0.45, -0.2]}>
          <mesh material={mats.matteWhite} castShadow>
            <torusGeometry args={[0.38, 0.16, 16, 28, Math.PI / 2]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

/**
 * STAGE 4: Paints & Finishing — Paint Cans, Roller, Brush & Swatch Deck.
 */
function Stage4Paints({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const rollerRef = useRef(null)
  const swatchRef = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.76, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.64) / 0.24, 0, 1)
    grp.scale.setScalar((0.68 + 0.34 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.76 ? 1.8 : -1.5) + Math.sin(t * 0.85) * 0.05
    grp.rotation.y = (local - 0.5) * 0.8

    if (rollerRef.current) {
      rollerRef.current.rotation.z = -0.35 + Math.sin(t * 0.9) * 0.08
    }
    if (swatchRef.current) {
      swatchRef.current.children.forEach((card, i) => {
        card.rotation.z = -0.15 - i * (0.14 + w * 0.12)
      })
    }
  })

  const swatchColors = ['#102D59', '#173D78', '#FFC400', '#DCE4F0', '#F8FAFC']

  return (
    <group ref={groupRef}>
      {/* Primary Navy Paint Can */}
      <group position={[-0.52, -0.18, 0.2]}>
        <mesh material={mats.navyPaint} castShadow receiveShadow>
          <cylinderGeometry args={[0.58, 0.58, 1.18, 32]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, -0.12, 0]}>
          <cylinderGeometry args={[0.59, 0.59, 0.24, 32]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.6, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.08, 32]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.25, 0]} rotation={[0.4, 0, 0]}>
          <torusGeometry args={[0.62, 0.025, 10, 32, Math.PI]} />
        </mesh>
      </group>

      {/* Secondary Gold Paint Can */}
      <group position={[0.56, -0.38, -0.25]} scale={0.78}>
        <mesh material={mats.goldMetal} castShadow receiveShadow>
          <cylinderGeometry args={[0.54, 0.54, 1.05, 28]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0, -0.08, 0]}>
          <cylinderGeometry args={[0.55, 0.55, 0.22, 28]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.54, 0]}>
          <cylinderGeometry args={[0.56, 0.56, 0.08, 28]} />
        </mesh>
      </group>

      {/* Paint Roller */}
      <group ref={rollerRef} position={[0.52, 0.72, 0.3]}>
        <mesh material={mats.goldMetal} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 1.15, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.62, -0.18, 0]}>
          <boxGeometry args={[0.06, 0.42, 0.06]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0.62, -0.68, 0]}>
          <cylinderGeometry args={[0.095, 0.085, 0.62, 16]} />
        </mesh>
      </group>

      {/* Paint Brush */}
      {!compact && (
        <group position={[-1.25, 0.65, -0.2]} rotation={[0.15, 0.25, 0.45]}>
          <mesh material={mats.wood} position={[0, -0.45, 0]} castShadow>
            <boxGeometry args={[0.22, 0.85, 0.1]} />
          </mesh>
          <mesh material={mats.chrome} position={[0, 0.08, 0]}>
            <boxGeometry args={[0.48, 0.22, 0.12]} />
          </mesh>
          <mesh material={mats.bristle} position={[0, 0.46, 0]}>
            <boxGeometry args={[0.5, 0.56, 0.11]} />
          </mesh>
        </group>
      )}

      {/* Fanned Colour Swatch Deck */}
      <group ref={swatchRef} position={[-0.08, -1.02, 0.6]}>
        {swatchColors.map((hex, i) => (
          <mesh key={hex} position={[0, 0, -i * 0.03]}>
            <boxGeometry args={[0.42, 0.92, 0.025]} />
            <meshStandardMaterial color={hex} roughness={0.45} metalness={0.08} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export default function ShowcaseModels({ progressRef, compact = false }) {
  const mats = useHardwareMaterials()

  useFrame((state) => {
    const p = progressRef.current
    // Smooth scroll-linked camera dolly tuned for both desktop and mobile framing
    const targetX = compact ? 0 : Math.sin(p * Math.PI * 2) * 0.22
    const targetY = (compact ? 0.12 : 0.25) + Math.cos(p * Math.PI) * 0.14
    const targetZ = compact ? 6.1 - Math.sin(p * Math.PI) * 0.25 : 5.6 - Math.sin(p * Math.PI) * 0.4
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.06)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.06)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.06)
    state.camera.lookAt(0, 0, 0)
  })

  return (
    <>
      <Stage1Hardware mats={mats} progressRef={progressRef} compact={compact} />
      <Stage2Electrical mats={mats} progressRef={progressRef} compact={compact} />
      <Stage3Plumbing mats={mats} progressRef={progressRef} compact={compact} />
      <Stage4Paints mats={mats} progressRef={progressRef} compact={compact} />
    </>
  )
}
