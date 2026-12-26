import { ContactShadows } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Component, useState } from 'react'
import { useInViewport } from '../hooks/useInViewport'
import ShowcaseModels from './ShowcaseModels'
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

export default function ShowcaseScene3D({ progressRef, compact = false, fallback }) {
  const [wrapRef, inView] = useInViewport('220px 0px')
  const [contextLost, setContextLost] = useState(false)

  if (contextLost) return fallback || null

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div ref={wrapRef} className="h-full w-full">
        <Canvas
          frameloop={inView ? 'always' : 'demand'}
          shadows={!compact}
          dpr={compact ? [1, 1.2] : [1, 1.75]}
          camera={{
            position: [0, compact ? 0.15 : 0.25, compact ? 6.2 : 5.6],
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
          <ShowcaseModels progressRef={progressRef} compact={compact} />

          {!compact && (
            <ContactShadows
              position={[0, -1.78, 0]}
              opacity={0.42}
              scale={7}
              blur={2.4}
              far={4.2}
              color="#030A18"
            />
          )}
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  )
}
