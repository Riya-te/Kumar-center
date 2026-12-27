import { ContactShadows } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Component, useState } from 'react'
import * as THREE from 'three'
import { useInViewport } from '../hooks/useInViewport'
import ShowcaseModels from './ShowcaseModels'
import IndustrialEnvironment3D from './three/IndustrialEnvironment3D'
import StudioLighting from './three/StudioLighting'

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return this.props.fallback || null
    return this.props.children
  }
}

const MOBILE_SHADOW_CONFIG = { enabled: false, type: THREE.PCFShadowMap }

export default function ShowcaseScene3D({
  progressRef,
  pointerRef,
  compact = false,
  fallback,
}) {
  const [wrapRef, inView] = useInViewport('220px 0px')
  const [contextLost, setContextLost] = useState(false)

  if (contextLost) return fallback || null

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div ref={wrapRef} className="h-full w-full">
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          shadows={compact ? MOBILE_SHADOW_CONFIG : 'percentage'}
          dpr={compact ? [1, 1.25] : [1, 1.75]}
          camera={{
            position: [0, compact ? 0.14 : 0.24, compact ? 6.25 : 5.65],
            fov: compact ? 42 : 38,
          }}
          gl={{
            alpha: true,
            antialias: !compact,
            powerPreference: compact ? 'low-power' : 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault()
              setContextLost(true)
            })
          }}
          className="h-full w-full"
        >
          <StudioLighting compact={compact} />
          <IndustrialEnvironment3D progressRef={progressRef} compact={compact} />
          <ShowcaseModels
            progressRef={progressRef}
            pointerRef={pointerRef}
            compact={compact}
          />

          {!compact && (
            <ContactShadows
              position={[0, -1.78, 0]}
              opacity={0.44}
              scale={7.2}
              blur={2.4}
              far={4.4}
              color="#030A18"
            />
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
