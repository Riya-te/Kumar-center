import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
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
        color: '#E5EBF2',
        metalness: 0.96,
        roughness: 0.13,
      }),
      stainless: new THREE.MeshStandardMaterial({
        color: '#CBD5E1',
        metalness: 0.92,
        roughness: 0.22,
      }),
      brushedSteel: new THREE.MeshStandardMaterial({
        color: '#94A3B8',
        metalness: 0.88,
        roughness: 0.34,
      }),
      darkSteel: new THREE.MeshStandardMaterial({
        color: '#475569',
        metalness: 0.82,
        roughness: 0.42,
      }),
      goldMetal: new THREE.MeshStandardMaterial({
        color: '#FFC400',
        metalness: 0.84,
        roughness: 0.22,
      }),
      brass: new THREE.MeshStandardMaterial({
        color: '#D4A017',
        metalness: 0.9,
        roughness: 0.25,
      }),
      copper: new THREE.MeshStandardMaterial({
        color: '#C87542',
        metalness: 0.88,
        roughness: 0.29,
      }),
      navyPaint: new THREE.MeshStandardMaterial({
        color: '#102D59',
        metalness: 0.28,
        roughness: 0.36,
      }),
      royalPaint: new THREE.MeshStandardMaterial({
        color: '#173D78',
        metalness: 0.24,
        roughness: 0.38,
      }),
      matteWhite: new THREE.MeshStandardMaterial({
        color: '#F1F5F9',
        metalness: 0.04,
        roughness: 0.56,
      }),
      matteDark: new THREE.MeshStandardMaterial({
        color: '#172033',
        metalness: 0.18,
        roughness: 0.62,
      }),
      wood: new THREE.MeshStandardMaterial({
        color: '#9A6330',
        metalness: 0.02,
        roughness: 0.74,
      }),
      burlap: new THREE.MeshStandardMaterial({
        color: '#B69362',
        metalness: 0.0,
        roughness: 0.92,
      }),
      gardenGreen: new THREE.MeshStandardMaterial({
        color: '#2F6F4E',
        metalness: 0.12,
        roughness: 0.52,
      }),
      bristle: new THREE.MeshStandardMaterial({
        color: '#E8CFA0',
        metalness: 0.0,
        roughness: 0.92,
      }),
      bulbGlass: new THREE.MeshPhysicalMaterial({
        color: '#FFFBEB',
        emissive: '#FFD166',
        emissiveIntensity: 0.45,
        roughness: 0.16,
        metalness: 0.04,
        transmission: 0.28,
        thickness: 0.6,
      }),
      water: new THREE.MeshPhysicalMaterial({
        color: '#7DD3FC',
        roughness: 0.05,
        metalness: 0.08,
        transparent: true,
        opacity: 0.72,
      }),
      ripple: new THREE.MeshBasicMaterial({
        color: '#BAE6FD',
        transparent: true,
        opacity: 0.38,
      }),
      electricTrail: new THREE.MeshBasicMaterial({
        color: '#38BDF8',
        transparent: true,
        opacity: 0.52,
      }),
      goldTrail: new THREE.MeshBasicMaterial({
        color: '#FFC400',
        transparent: true,
        opacity: 0.44,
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
 * STAGE 01: Hardware & Tools Exhibition
 * Detailed Adjustable Wrench, Claw Hammer, Screwdriver, Combination Pliers,
 * Threaded Hex Bolt, Brass Hex Nut, Flat Washer & Slotted Wood Screw.
 */
function Stage1Hardware({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const wrenchRef = useRef(null)
  const hammerRef = useRef(null)
  const screwRef = useRef(null)
  const nutRef = useRef(null)
  const boltRef = useRef(null)
  const woodScrewRef = useRef(null)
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

  const hexSolidGeo = useMemo(() => {
    const shape = new THREE.Shape()
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6
      const x = Math.cos(a) * 0.24
      const y = Math.sin(a) * 0.24
      if (i === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    }
    shape.closePath()
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.15,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    })
    g.center()
    return g
  }, [])

  const wrenchJawGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.absarc(0, 0, 0.44, 0.52, Math.PI * 2 - 0.52, false)
    s.lineTo(0.11, -0.15)
    s.lineTo(0.11, 0.15)
    s.closePath()
    const g = new THREE.ExtrudeGeometry(s, {
      depth: 0.13,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.022,
      bevelThickness: 0.022,
    })
    g.center()
    return g
  }, [])

  useEffect(() => {
    return () => {
      hexGeo.dispose()
      hexSolidGeo.dispose()
      wrenchJawGeo.dispose()
    }
  }, [hexGeo, hexSolidGeo, wrenchJawGeo])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.1, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp(p / 0.22, 0, 1)
    grp.scale.setScalar((0.72 + 0.3 * w) * (compact ? 0.78 : 1))
    grp.position.y = (1 - w) * (p > 0.1 ? 1.75 : -1.45) + Math.sin(t * 0.8) * 0.05
    grp.rotation.y = (local - 0.5) * 0.85 + Math.sin(t * 0.32) * 0.08

    if (wrenchRef.current) {
      wrenchRef.current.rotation.z = 0.52 + local * 0.32 + Math.sin(t * 0.75) * 0.04
      wrenchRef.current.position.y = 0.14 + Math.sin(t * 0.9) * 0.06
    }
    if (hammerRef.current) {
      hammerRef.current.rotation.z = -0.6 - local * 0.24 + Math.cos(t * 0.7) * 0.04
      hammerRef.current.position.y = 0.2 + Math.cos(t * 0.85) * 0.05
    }
    if (screwRef.current) {
      screwRef.current.rotation.x = 0.25 + t * 0.32
      screwRef.current.position.y = -0.82 + Math.sin(t * 1.1) * 0.05
    }
    if (nutRef.current) {
      nutRef.current.rotation.y = t * 0.62
      nutRef.current.rotation.x = t * 0.34
    }
    if (boltRef.current) {
      boltRef.current.rotation.y = -t * 0.46
      boltRef.current.rotation.z = 0.55 + Math.sin(t * 0.6) * 0.1
    }
    if (woodScrewRef.current) {
      woodScrewRef.current.rotation.y = t * 0.72
      woodScrewRef.current.position.y = -0.18 + Math.sin(t * 1.3 + 1.2) * 0.07
    }
    if (pliersRef.current) {
      pliersRef.current.rotation.z = -0.26 + Math.sin(t * 0.62) * 0.06
    }
  })

  return (
    <group ref={groupRef}>
      {/* Detailed Adjustable Wrench */}
      <group ref={wrenchRef} position={[-0.78, 0.14, 0.16]}>
        <mesh material={mats.chrome} castShadow receiveShadow>
          <boxGeometry args={[0.25, 2.22, 0.1]} />
        </mesh>
        {/* Recessed forged weight-relief groove */}
        <mesh material={mats.darkSteel} position={[0, 0.25, 0.052]}>
          <boxGeometry args={[0.09, 0.82, 0.015]} />
        </mesh>
        <mesh material={mats.darkSteel} position={[0, 0.25, -0.052]}>
          <boxGeometry args={[0.09, 0.82, 0.015]} />
        </mesh>
        {/* Angled adjustable jaw */}
        <mesh
          geometry={wrenchJawGeo}
          material={mats.chrome}
          position={[0, 1.14, 0]}
          rotation={[0, 0, Math.PI / 2.4]}
          castShadow
        />
        {/* Knurled golden adjustment thumbwheel */}
        <group position={[0.1, 0.86, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh material={mats.goldMetal}>
            <cylinderGeometry args={[0.095, 0.095, 0.17, 18]} />
          </mesh>
          <mesh material={mats.brass} position={[0, 0.04, 0]}>
            <torusGeometry args={[0.095, 0.014, 8, 20]} />
          </mesh>
          <mesh material={mats.brass} position={[0, -0.04, 0]}>
            <torusGeometry args={[0.095, 0.014, 8, 20]} />
          </mesh>
        </group>
        {/* Ergonomic navy grip sleeve */}
        <mesh material={mats.navyPaint} position={[0, -0.58, 0]} castShadow>
          <boxGeometry args={[0.29, 0.96, 0.14]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, -1.04, 0]}>
          <boxGeometry args={[0.3, 0.07, 0.145]} />
        </mesh>
      </group>

      {/* Detailed Claw Hammer */}
      <group ref={hammerRef} position={[0.72, 0.2, -0.14]}>
        <mesh material={mats.wood} castShadow receiveShadow>
          <cylinderGeometry args={[0.1, 0.135, 2.26, 20]} />
        </mesh>
        {/* Brass neck collar */}
        <mesh material={mats.brass} position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.125, 0.115, 0.14, 18]} />
        </mesh>
        {/* Forged head */}
        <group position={[0, 1.07, 0]}>
          <mesh material={mats.brushedSteel} rotation={[0, 0, Math.PI / 2]} castShadow>
            <boxGeometry args={[0.34, 1.04, 0.31]} />
          </mesh>
          {/* Tapered striking poll */}
          <mesh material={mats.chrome} position={[-0.6, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.165, 0.19, 0.24, 20]} />
          </mesh>
          {/* Twin curved claw prongs */}
          <mesh material={mats.brushedSteel} position={[0.56, -0.06, 0.06]} rotation={[0, 0, -0.48]}>
            <boxGeometry args={[0.36, 0.13, 0.09]} />
          </mesh>
          <mesh material={mats.brushedSteel} position={[0.56, -0.06, -0.06]} rotation={[0, 0, -0.48]}>
            <boxGeometry args={[0.36, 0.13, 0.09]} />
          </mesh>
        </group>
      </group>

      {/* Detailed Fluted Screwdriver */}
      <group ref={screwRef} position={[0.04, -0.82, 0.5]} rotation={[0, 0, Math.PI / 2.3]}>
        <mesh material={mats.goldMetal} castShadow>
          <cylinderGeometry args={[0.15, 0.135, 0.88, 12]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0, -0.18, 0]}>
          <cylinderGeometry args={[0.168, 0.168, 0.24, 12]} />
        </mesh>
        <mesh material={mats.darkSteel} position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.12, 0.145, 0.1, 14]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.96, 0]} castShadow>
          <cylinderGeometry args={[0.046, 0.046, 1.06, 16]} />
        </mesh>
        <mesh material={mats.brushedSteel} position={[0, 1.52, 0]}>
          <boxGeometry args={[0.115, 0.16, 0.028]} />
        </mesh>
      </group>

      {/* Brass Hex Nut + Flat Washer */}
      <group ref={nutRef} position={[-0.12, 1.18, 0.34]}>
        <mesh geometry={hexGeo} material={mats.brass} castShadow />
        <mesh material={mats.stainless} position={[0, 0, -0.22]}>
          <ringGeometry args={[0.2, 0.38, 28]} />
        </mesh>
      </group>

      {/* Combination Pliers (visible on both desktop & compactly scaled on mobile) */}
      <group
        ref={pliersRef}
        position={compact ? [-1.1, -0.62, -0.2] : [-1.36, -0.56, -0.22]}
        scale={compact ? 0.62 : 0.84}
      >
        {/* Insulated handles */}
        <mesh material={mats.goldMetal} position={[-0.14, -0.46, 0]} rotation={[0, 0, -0.15]}>
          <boxGeometry args={[0.115, 1.02, 0.11]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0.14, -0.46, 0]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[0.115, 1.02, 0.11]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[-0.19, -0.78, 0]} rotation={[0, 0, -0.15]}>
          <boxGeometry args={[0.125, 0.32, 0.12]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0.19, -0.78, 0]} rotation={[0, 0, 0.15]}>
          <boxGeometry args={[0.125, 0.32, 0.12]} />
        </mesh>
        {/* Rivet pivot */}
        <mesh material={mats.darkSteel} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.14, 20]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.165, 16]} />
        </mesh>
        {/* Jaws */}
        <mesh material={mats.chrome} position={[-0.08, 0.44, 0]} rotation={[0, 0, 0.11]}>
          <boxGeometry args={[0.11, 0.62, 0.1]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.08, 0.44, 0]} rotation={[0, 0, -0.11]}>
          <boxGeometry args={[0.11, 0.62, 0.1]} />
        </mesh>
      </group>

      {/* Threaded Steel Hex Bolt */}
      <group
        ref={boltRef}
        position={compact ? [1.05, -0.78, 0.25] : [1.3, -0.74, 0.28]}
        scale={compact ? 0.72 : 0.92}
      >
        <mesh geometry={hexSolidGeo} material={mats.goldMetal} castShadow />
        <mesh material={mats.chrome} position={[0, 0, -0.44]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.78, 18]} />
        </mesh>
        {/* Thread rings for close-up metallic realism */}
        {[-0.22, -0.34, -0.46, -0.58, -0.7].map((z) => (
          <mesh key={z} material={mats.darkSteel} position={[0, 0, z]}>
            <torusGeometry args={[0.102, 0.015, 8, 18]} />
          </mesh>
        ))}
      </group>

      {/* Slotted Tapered Wood Screw */}
      {!compact && (
        <group ref={woodScrewRef} position={[1.48, -0.18, -0.25]} rotation={[0.4, 0.3, -0.5]} scale={0.78}>
          <mesh material={mats.stainless} position={[0, 0.28, 0]}>
            <cylinderGeometry args={[0.16, 0.09, 0.12, 20]} />
          </mesh>
          <mesh material={mats.chrome} position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.065, 0.014, 0.72, 16]} />
          </mesh>
          {[0.12, 0.02, -0.08, -0.18, -0.28, -0.38].map((y) => (
            <mesh key={y} material={mats.darkSteel} position={[0, y, 0]} rotation={[Math.PI / 2 + 0.12, 0, 0]}>
              <torusGeometry args={[0.068 - (0.12 - y) * 0.08, 0.011, 6, 16]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  )
}

/**
 * STAGE 02: Electrical & Lighting — Glowing LED Bulb with Heat Sink,
 * Orbital Electric Light Trails, Modular Switch Plate, Copper Wire Coil & 3-Pin Plug.
 */
function Stage2Electrical({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const bulbMeshRef = useRef(null)
  const bulbLightRef = useRef(null)
  const trailARef = useRef(null)
  const trailBRef = useRef(null)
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
    grp.scale.setScalar((0.72 + 0.3 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.32 ? 1.75 : -1.45) + Math.sin(t * 1.05) * 0.05
    grp.rotation.y = (local - 0.5) * 0.72

    if (bulbMeshRef.current?.material) {
      bulbMeshRef.current.material.emissiveIntensity =
        0.3 + w * 2.2 + Math.sin(t * 2.2) * 0.16
    }
    if (bulbLightRef.current) {
      bulbLightRef.current.intensity = w * 4.8
    }
    if (trailARef.current) {
      trailARef.current.rotation.z = t * 1.1
    }
    if (trailBRef.current) {
      trailBRef.current.rotation.z = -t * 0.85
    }
    if (coilRef.current) {
      coilRef.current.rotation.z = t * 0.28
    }
    if (switchRef.current) {
      switchRef.current.rotation.x = Math.sin(t * 1.2) * 0.1
    }
  })

  return (
    <group ref={groupRef}>
      {/* Illuminated LED Bulb with Ribbed Heat Sink */}
      <group position={[0, 0.25, 0.25]}>
        <pointLight ref={bulbLightRef} color="#FFD166" distance={6.5} decay={2} intensity={0} />
        <mesh ref={bulbMeshRef} material={mats.bulbGlass} position={[0, 0.55, 0]} castShadow>
          <sphereGeometry args={[0.68, 32, 24]} />
        </mesh>
        {/* Warm internal filament core */}
        <mesh position={[0, 0.52, 0]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshBasicMaterial color="#FFF3C4" transparent opacity={0.85} />
        </mesh>
        {/* Heat-sink body + cooling fins */}
        <mesh material={mats.matteWhite} position={[0, -0.05, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.36, 0.42, 24]} />
        </mesh>
        {[-0.02, -0.1, -0.18].map((y) => (
          <mesh key={y} material={mats.stainless} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.48 + y * 0.42, 0.015, 8, 28]} />
          </mesh>
        ))}
        <mesh material={mats.chrome} position={[0, -0.42, 0]}>
          <cylinderGeometry args={[0.26, 0.24, 0.38, 22]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, -0.62, 0]}>
          <sphereGeometry args={[0.14, 16, 12]} />
        </mesh>

        {/* Orbiting electrical light trails */}
        <mesh ref={trailARef} position={[0, 0.45, 0]} rotation={[1.1, 0.3, 0]} material={mats.electricTrail}>
          <torusGeometry args={[1.05, 0.016, 8, 48, Math.PI * 0.72]} />
        </mesh>
        <mesh ref={trailBRef} position={[0, 0.45, 0]} rotation={[-0.85, -0.4, 0]} material={mats.goldTrail}>
          <torusGeometry args={[1.22, 0.014, 8, 48, Math.PI * 0.58]} />
        </mesh>
      </group>

      {/* Modular Switch Plate */}
      <group ref={switchRef} position={[-1.14, -0.35, -0.14]} rotation={[0.12, 0.38, 0]}>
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
      <group ref={coilRef} position={[1.08, -0.4, -0.24]} rotation={[0.45, -0.4, 0]}>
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
        <group position={[0.05, -1.06, 0.55]} rotation={[0.3, -0.2, 0.35]}>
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
 * STAGE 03: Plumbing & Bathroom — Chrome Tap with Animated Flowing Water Stream,
 * Droplets & Ripple Ring, Rain Shower Head, Brass Valve & PVC Elbow.
 */
function Stage3Plumbing({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const dropsRef = useRef(null)
  const streamRef = useRef(null)
  const rippleRef = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.54, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.42) / 0.24, 0, 1)
    grp.scale.setScalar((0.72 + 0.3 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.54 ? 1.75 : -1.45) + Math.sin(t * 0.85) * 0.05
    grp.rotation.y = (local - 0.5) * 0.92 + Math.sin(t * 0.34) * 0.08

    if (streamRef.current) {
      const pulse = 0.9 + Math.sin(t * 8.5) * 0.12
      streamRef.current.scale.set(pulse, 1, pulse)
    }
    if (dropsRef.current) {
      dropsRef.current.children.forEach((drop, idx) => {
        const cycle = (t * 0.95 + idx * 0.25) % 1
        drop.position.y = -0.3 - cycle * 1.25
        drop.scale.setScalar(1 - cycle * 0.42)
      })
    }
    if (rippleRef.current) {
      const rCycle = (t * 0.7) % 1
      rippleRef.current.scale.setScalar(0.5 + rCycle * 1.55)
      rippleRef.current.material.opacity = (1 - rCycle) * 0.44
    }
  })

  return (
    <group ref={groupRef}>
      {/* Chrome Bib Cock Water Tap */}
      <group position={[-0.36, 0.1, 0.22]} rotation={[0.08, 0.28, 0]}>
        <mesh material={mats.chrome} position={[-0.78, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.31, 0.31, 0.12, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[-0.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.16, 0.18, 1.15, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.4, -0.22, 0]} rotation={[0, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.14, 0.12, 0.58, 24]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.05, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.1, 0.14, 0.5, 20]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.05, 0.62, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <boxGeometry args={[0.12, 0.78, 0.12]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0.05, 0.62, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.16, 16]} />
        </mesh>

        {/* Subtle continuous flowing water stream + shimmering droplets + ripple */}
        <group position={[0.46, -0.45, 0]}>
          <mesh ref={streamRef} position={[0, -0.58, 0]} material={mats.water}>
            <cylinderGeometry args={[0.036, 0.052, 1.24, 14]} />
          </mesh>
          <group ref={dropsRef} position={[0, 0.2, 0]}>
            {[0, 1, 2, 3].map((i) => (
              <mesh key={i} material={mats.water}>
                <sphereGeometry args={[0.056, 12, 10]} />
              </mesh>
            ))}
          </group>
          <mesh
            ref={rippleRef}
            position={[0, -1.24, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={mats.ripple}
          >
            <ringGeometry args={[0.18, 0.23, 32]} />
          </mesh>
        </group>
      </group>

      {/* Square Rain Shower Head */}
      <group position={[0.94, 0.82, -0.2]} rotation={[0.32, -0.35, 0]}>
        <mesh material={mats.chrome} castShadow>
          <boxGeometry args={[0.98, 0.1, 0.98]} />
        </mesh>
        <mesh material={mats.brass} position={[0, -0.055, 0]}>
          <boxGeometry args={[0.78, 0.02, 0.78]} />
        </mesh>
        <mesh material={mats.chrome} position={[0, 0.32, -0.28]} rotation={[0.7, 0, 0]}>
          <cylinderGeometry args={[0.075, 0.075, 0.68, 16]} />
        </mesh>
      </group>

      {/* Brass Ball Valve */}
      <group position={[0.88, -0.78, 0.34]} rotation={[0.15, -0.45, 0]}>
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
        <group position={[-1.12, -0.82, -0.2]} rotation={[0.2, 0.45, -0.2]}>
          <mesh material={mats.matteWhite} castShadow>
            <torusGeometry args={[0.38, 0.16, 16, 28, Math.PI / 2]} />
          </mesh>
          <mesh material={mats.stainless} position={[0.38, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.175, 0.02, 8, 22]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

/**
 * STAGE 04: Paints & Finishing — Paint Cans, Roller, Brush, Swatch Deck
 * & Soft Floating Colour Particle Flecks.
 */
function Stage4Paints({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const rollerRef = useRef(null)
  const swatchRef = useRef(null)
  const flecksRef = useRef(null)

  const flecks = useMemo(
    () => [
      { pos: [-1.1, 0.2, 0.4], color: '#FFC400', s: 0.06 },
      { pos: [1.18, 0.35, -0.1], color: '#7DA6E8', s: 0.055 },
      { pos: [-0.35, 1.05, -0.2], color: '#F1F5F9', s: 0.05 },
      { pos: [0.22, 0.92, 0.45], color: '#173D78', s: 0.062 },
      { pos: [1.32, -0.5, 0.25], color: '#F59E0B', s: 0.05 },
      { pos: [-1.3, -0.45, 0.15], color: '#DCE4F0', s: 0.055 },
    ],
    [],
  )

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.76, 0.1, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    const local = THREE.MathUtils.clamp((p - 0.64) / 0.24, 0, 1)
    grp.scale.setScalar((0.72 + 0.3 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * (p > 0.76 ? 1.75 : -1.45) + Math.sin(t * 0.82) * 0.05
    grp.rotation.y = (local - 0.5) * 0.78

    if (rollerRef.current) {
      rollerRef.current.rotation.z = -0.35 + Math.sin(t * 0.9) * 0.08
    }
    if (swatchRef.current) {
      swatchRef.current.children.forEach((card, i) => {
        card.rotation.z = -0.15 - i * (0.14 + w * 0.12)
      })
    }
    if (flecksRef.current) {
      flecksRef.current.children.forEach((f, i) => {
        f.position.y = flecks[i].pos[1] + Math.sin(t * 1.1 + i * 1.3) * 0.14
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
        <mesh material={mats.chrome} position={[0, -0.58, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.06, 32]} />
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

      {/* Soft Floating Paint Colour Particle Flecks */}
      <group ref={flecksRef}>
        {flecks.slice(0, compact ? 4 : 6).map((f, i) => (
          <mesh key={i} position={f.pos}>
            <sphereGeometry args={[f.s, 12, 10]} />
            <meshStandardMaterial
              color={f.color}
              roughness={0.25}
              metalness={0.18}
              emissive={f.color}
              emissiveIntensity={0.25}
            />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/**
 * STAGE 05: Household & Agriculture — Warm Showroom Orbital Models
 * framing the real Kumar Center storefront & interior photographs.
 * Includes stainless utility vessel, agricultural brass sprayer, coiled
 * irrigation hose, and burlap seed sack canister.
 */
function Stage5HouseholdAgri({ mats, progressRef, compact }) {
  const groupRef = useRef(null)
  const hoseRef = useRef(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const p = progressRef.current
    const w = stageWeight(p, 0.95, 0.11, 0.08)
    const grp = groupRef.current
    if (!grp) return
    grp.visible = w > 0.01
    if (!grp.visible) return

    grp.scale.setScalar((0.76 + 0.24 * w) * (compact ? 0.8 : 1))
    grp.position.y = (1 - w) * -1.1 + Math.sin(t * 0.65) * 0.04
    grp.rotation.y = Math.sin(t * 0.28) * 0.18
    if (hoseRef.current) {
      hoseRef.current.rotation.z = t * 0.18
    }
  })

  // Positioned cleanly on outer flanks so the real storefront photos stay crisp center-stage
  return (
    <group ref={groupRef}>
      {/* Left Flank: Stainless Utility Canister + Seed Sack Accent */}
      <group position={[-2.25, 0.62, -1.0]} rotation={[0.12, 0.3, -0.08]} scale={0.78}>
        <mesh material={mats.stainless} castShadow>
          <cylinderGeometry args={[0.36, 0.38, 0.95, 24]} />
        </mesh>
        <mesh material={mats.goldMetal} position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.37, 0.37, 0.12, 24]} />
        </mesh>
        <mesh material={mats.navyPaint} position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.24, 0.3, 0.18, 20]} />
        </mesh>
      </group>

      {/* Right Flank: Brass Agricultural Sprayer Canister */}
      <group position={[2.25, 0.58, -1.0]} rotation={[0.08, -0.35, 0.08]} scale={0.78}>
        <mesh material={mats.brass} castShadow>
          <cylinderGeometry args={[0.34, 0.36, 0.88, 22]} />
        </mesh>
        <mesh material={mats.gardenGreen} position={[0, 0.52, 0]}>
          <cylinderGeometry args={[0.14, 0.26, 0.22, 18]} />
        </mesh>
        <mesh material={mats.chrome} position={[0.32, 0.54, 0]} rotation={[0, 0, -1.1]}>
          <cylinderGeometry args={[0.032, 0.032, 0.65, 12]} />
        </mesh>
      </group>

      {/* Lower Right: Coiled Garden / Irrigation Hose Ring */}
      {!compact && (
        <group ref={hoseRef} position={[2.35, -0.82, -1.15]} rotation={[0.5, -0.35, 0]} scale={0.72}>
          <mesh material={mats.gardenGreen}>
            <torusGeometry args={[0.48, 0.085, 12, 32]} />
          </mesh>
          <mesh material={mats.brass} position={[0.48, 0, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.2, 14]} />
          </mesh>
        </group>
      )}

      {/* Lower Left: Burlap Seed Canister */}
      {!compact && (
        <group position={[-2.3, -0.86, -1.15]} rotation={[0.1, 0.35, 0.05]} scale={0.72}>
          <mesh material={mats.burlap}>
            <cylinderGeometry args={[0.32, 0.38, 0.72, 20]} />
          </mesh>
          <mesh material={mats.goldMetal} position={[0, 0.24, 0]}>
            <torusGeometry args={[0.34, 0.025, 8, 24]} />
          </mesh>
        </group>
      )}
    </group>
  )
}

export default function ShowcaseModels({
  progressRef,
  pointerRef,
  compact = false,
}) {
  const mats = useHardwareMaterials()

  useFrame((state) => {
    const p = progressRef.current
    const px = pointerRef?.current?.x || 0
    const py = pointerRef?.current?.y || 0

    // Smooth scroll-linked camera dolly + gentle clamped desktop mouse parallax
    const targetX = compact
      ? 0
      : Math.sin(p * Math.PI * 2) * 0.22 + px * 0.55
    const targetY =
      (compact ? 0.12 : 0.24) + Math.cos(p * Math.PI) * 0.12 - py * 0.32
    const targetZ = compact
      ? 6.2 - Math.sin(p * Math.PI) * 0.22
      : 5.65 - Math.sin(p * Math.PI) * 0.38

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
      <Stage5HouseholdAgri mats={mats} progressRef={progressRef} compact={compact} />
    </>
  )
}
