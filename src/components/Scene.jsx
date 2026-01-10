import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import TextParticles from './TextParticles'
import FloatingText from './FloatingText'

export default function Scene({ hands, isFrozen, fingerText }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 60 }}
      style={{ background: '#050510' }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    >
      {/* Text forming particle system */}
      <TextParticles hands={hands} isFrozen={isFrozen} />
      
      {/* Floating text at finger tips */}
      <FloatingText hands={hands} text={fingerText} />
      
      {/* Controls for debug */}
      <OrbitControls 
        enableZoom={true}
        enablePan={false}
        enableRotate={true}
        autoRotate={false}
        minDistance={4}
        maxDistance={15}
      />
    </Canvas>
  )
}
