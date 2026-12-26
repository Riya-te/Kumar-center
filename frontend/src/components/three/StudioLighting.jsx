import { Environment, Lightformer } from '@react-three/drei'

/**
 * Shared procedural studio lighting & reflection rig for all Kumar Center
 * WebGL scenes so metallic chrome, brushed steel, brass, and gold reflections
 * stay visually unified across the entire website — with ZERO external HDR files.
 */
export default function StudioLighting({ compact = false }) {
  return (
    <>
      <ambientLight intensity={compact ? 0.56 : 0.44} color="#DCE4F0" />
      <directionalLight
        position={[4, 6, 5]}
        intensity={2.05}
        color="#FFF7DC"
        castShadow={!compact}
        shadow-mapSize={[512, 512]}
      />
      <directionalLight position={[-5, 2, -2]} intensity={0.95} color="#7DA6E8" />
      <pointLight position={[2, -2, 3]} intensity={0.9} color="#FFC400" distance={10} />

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
          intensity={1.45}
          position={[-6, 1, 2]}
          scale={[6, 6, 1]}
          color="#A9C8F5"
        />
        <Lightformer
          form="ring"
          intensity={1.7}
          position={[6, -1, 1]}
          scale={5}
          color="#FFC400"
        />
      </Environment>
    </>
  )
}
