import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { Component, useState } from 'react'
import ShowcaseModels from './ShowcaseModels'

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
  const [contextLost, setContextLost] = useState(false)

  if (contextLost) return fallback || null

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <Canvas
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
        {/* Controlled Studio Lighting */}
        <ambientLight intensity={compact ? 0.55 : 0.42} color="#DCE4F0" />
        <directionalLight
          position={[4, 6, 5]}
          intensity={2.0}
          color="#FFF7DC"
          castShadow={!compact}
          shadow-mapSize={[512, 512]}
        />
        <directionalLight position={[-5, 2, -2]} intensity={0.9} color="#7DA6E8" />
        <pointLight position={[2, -2, 3]} intensity={0.9} color="#FFC400" distance={10} />

        {/* Self-contained procedural studio reflection environment (lower res on mobile) */}
        <Environment resolution={compact ? 64 : 128} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.2}
            position={[0, 5, 3]}
            scale={[10, 4, 1]}
            color="#FFF7DF"
          />
          <Lightformer
            form="rect"
            intensity={1.4}
            position={[-6, 1, 2]}
            scale={[6, 6, 1]}
            color="#A9C8F5"
          />
          <Lightformer
            form="ring"
            intensity={1.6}
            position={[6, -1, 1]}
            scale={5}
            color="#FFC400"
          />
        </Environment>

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
    </WebGLErrorBoundary>
  )
}
