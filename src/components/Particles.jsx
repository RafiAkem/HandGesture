import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const ORB_COUNT = 100
const INTERACTION_RADIUS = 2.5

// Physics settings
const PHYSICS = {
  damping: 0.95,
  returnStrength: 0.02,
  baseSpeed: 1
}

// Gesture effects configuration
const GESTURE_EFFECTS = {
  open: { type: 'repel', strength: 0.15, color: null },
  fist: { type: 'attract', strength: 0.12, color: null },
  peace: { type: 'freeze', strength: 0, color: '#ff00ff' },
  pointing: { type: 'none', strength: 0, color: null },
  thumbsUp: { type: 'speedBoost', strength: 0.3, color: '#00ff00' },
  thumbsDown: { type: 'slowMotion', strength: 0.05, color: '#0066ff' },
  rock: { type: 'explode', strength: 0.4, color: '#ff4400' },
  spock: { type: 'split', strength: 0.2, color: '#00ffff' },
  love: { type: 'spiral', strength: 0.15, color: '#ff69b4' },
  ok: { type: 'orbit', strength: 0.1, color: '#ffff00' },
  pinch: { type: 'implode', strength: 0.25, color: '#9900ff' },
  three: { type: 'wave', strength: 0.15, color: '#00ff88' },
  four: { type: 'burst', strength: 0.2, color: '#ff8800' },
  gun: { type: 'beam', strength: 0.3, color: '#ff0000' },
  call: { type: 'wave', strength: 0.1, color: '#00aaff' },
  unknown: { type: 'none', strength: 0, color: null }
}

function Orb({ position, color, scale, index, handsRef, frozenRef, timeScaleRef }) {
  const meshRef = useRef()
  const materialRef = useRef()
  const velocityRef = useRef(new THREE.Vector3(0, 0, 0))
  const originalPos = useRef(new THREE.Vector3(...position))
  const originalColor = useRef(color)
  const targetColor = useRef(new THREE.Color(color))
  const currentColor = useRef(new THREE.Color(color))
  
  useFrame((state) => {
    if (!meshRef.current) return
    
    const mesh = meshRef.current
    const velocity = velocityRef.current
    const hands = handsRef.current
    const isFrozen = frozenRef.current
    const timeScale = timeScaleRef.current
    const time = state.clock.elapsedTime
    
    // Reset target color
    targetColor.current.set(originalColor.current)
    
    // Frozen state (peace sign)
    if (isFrozen) {
      const pulse = Math.sin(time * 3 + index * 0.1) * 0.15 + 1
      mesh.scale.setScalar(scale * 0.1 * pulse)
      targetColor.current.set('#ff00ff')
      
      // Lerp color
      currentColor.current.lerp(targetColor.current, 0.1)
      if (materialRef.current) {
        materialRef.current.color.copy(currentColor.current)
      }
      return
    }
    
    mesh.scale.setScalar(scale * 0.1)
    
    let ax = 0, ay = 0, az = 0
    let effectApplied = false
    
    // Process hand interactions
    if (hands && hands.length > 0) {
      for (const hand of hands) {
        const gesture = hand.gesture
        const effect = GESTURE_EFFECTS[gesture] || GESTURE_EFFECTS.unknown
        
        // Convert hand position to world coordinates
        const handX = (1 - hand.palmCenter.x) * 8 - 4
        const handY = -(hand.palmCenter.y * 8 - 4)
        const handZ = hand.palmCenter.z * 2
        
        const dx = handX - mesh.position.x
        const dy = handY - mesh.position.y
        const dz = handZ - mesh.position.z
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz)
        
        if (dist < INTERACTION_RADIUS && dist > 0.01) {
          const nx = dx / dist
          const ny = dy / dist
          const nz = dz / dist
          const force = 1 - (dist / INTERACTION_RADIUS)
          const strength = effect.strength * force
          
          // Set color effect
          if (effect.color) {
            targetColor.current.set(effect.color)
            effectApplied = true
          }
          
          switch (effect.type) {
            case 'repel':
              ax -= nx * strength
              ay -= ny * strength
              az -= nz * strength
              break
              
            case 'attract':
              ax += nx * strength
              ay += ny * strength
              az += nz * strength
              break
              
            case 'explode':
              // Explosive outward burst
              ax -= nx * strength * 2
              ay -= ny * strength * 2
              az -= nz * strength * 2
              break
              
            case 'implode':
              // Strong inward pull
              ax += nx * strength * 1.5
              ay += ny * strength * 1.5
              az += nz * strength * 1.5
              break
              
            case 'split':
              // Split particles to sides
              const side = index % 2 === 0 ? 1 : -1
              ax += side * strength * (1 - Math.abs(nx))
              ay -= ny * strength * 0.5
              break
              
            case 'spiral':
              // Spiral motion around hand
              const angle = time * 2 + index * 0.1
              ax += Math.cos(angle) * strength - nx * strength * 0.3
              ay += Math.sin(angle) * strength
              az -= nz * strength * 0.3
              break
              
            case 'orbit':
              // Circular orbit
              const orbitAngle = time * 1.5 + (index / ORB_COUNT) * Math.PI * 2
              const orbitRadius = 0.1
              ax += Math.cos(orbitAngle) * orbitRadius * strength
              ay += Math.sin(orbitAngle) * orbitRadius * strength
              break
              
            case 'wave':
              // Wave motion
              const waveOffset = Math.sin(time * 3 + index * 0.2) * strength
              ay += waveOffset
              ax -= nx * strength * 0.3
              break
              
            case 'burst':
              // Multi-directional burst
              const burstAngle = (index % 4) * Math.PI * 0.5
              ax -= nx * strength + Math.cos(burstAngle) * strength * 0.5
              ay -= ny * strength + Math.sin(burstAngle) * strength * 0.5
              az -= nz * strength
              break
              
            case 'beam':
              // Directional beam from pointing direction
              const fingerX = (1 - hand.indexTip.x) * 8 - 4
              const fingerY = -(hand.indexTip.y * 8 - 4)
              const beamDirX = fingerX - handX
              const beamDirY = fingerY - handY
              const beamLen = Math.sqrt(beamDirX * beamDirX + beamDirY * beamDirY) || 1
              ax += (beamDirX / beamLen) * strength
              ay += (beamDirY / beamLen) * strength
              break
              
            case 'speedBoost':
              // Everything moves faster
              ax -= nx * strength * 0.5
              ay -= ny * strength * 0.5
              velocity.multiplyScalar(1.02)
              break
              
            case 'slowMotion':
              // Everything slows down
              velocity.multiplyScalar(0.95)
              break
          }
        }
      }
    }
    
    // Return to original position
    ax += (originalPos.current.x - mesh.position.x) * PHYSICS.returnStrength
    ay += (originalPos.current.y - mesh.position.y) * PHYSICS.returnStrength
    az += (originalPos.current.z - mesh.position.z) * PHYSICS.returnStrength
    
    // Ambient floating motion
    ax += Math.sin(time * 0.5 + index) * 0.002 * timeScale
    ay += Math.cos(time * 0.3 + index * 0.5) * 0.002 * timeScale
    
    // Update velocity and position
    velocity.x = (velocity.x + ax * timeScale) * PHYSICS.damping
    velocity.y = (velocity.y + ay * timeScale) * PHYSICS.damping
    velocity.z = (velocity.z + az * timeScale) * PHYSICS.damping
    
    mesh.position.x += velocity.x
    mesh.position.y += velocity.y
    mesh.position.z += velocity.z
    
    // Rotation
    mesh.rotation.x += 0.01 * timeScale
    mesh.rotation.y += 0.005 * timeScale
    
    // Lerp color
    if (!effectApplied) {
      targetColor.current.set(originalColor.current)
    }
    currentColor.current.lerp(targetColor.current, 0.08)
    if (materialRef.current) {
      materialRef.current.color.copy(currentColor.current)
    }
  })
  
  return (
    <mesh ref={meshRef} position={position} scale={scale * 0.1}>
      <icosahedronGeometry args={[1, 1]} />
      <meshBasicMaterial ref={materialRef} color={color} transparent opacity={0.85} />
    </mesh>
  )
}

export default function Particles({ hands, isFrozen }) {
  const handsRef = useRef(hands)
  const frozenRef = useRef(isFrozen)
  const timeScaleRef = useRef(1)
  
  handsRef.current = hands
  frozenRef.current = isFrozen
  
  // Adjust time scale based on gestures
  if (hands && hands.length > 0) {
    const hasSpeedBoost = hands.some(h => h.gesture === 'thumbsUp')
    const hasSlowMo = hands.some(h => h.gesture === 'thumbsDown')
    
    if (hasSpeedBoost) timeScaleRef.current = 2
    else if (hasSlowMo) timeScaleRef.current = 0.3
    else timeScaleRef.current = 1
  } else {
    timeScaleRef.current = 1
  }
  
  const orbs = useMemo(() => {
    const colors = ['#00ffff', '#ff00ff', '#4400ff', '#00ff88', '#ff4488', '#ffaa00', '#00aaff']
    const orbData = []
    
    for (let i = 0; i < ORB_COUNT; i++) {
      const radius = 1.5 + Math.random() * 2
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      
      orbData.push({
        position: [
          radius * Math.sin(phi) * Math.cos(theta),
          radius * Math.sin(phi) * Math.sin(theta),
          radius * Math.cos(phi)
        ],
        color: colors[Math.floor(Math.random() * colors.length)],
        scale: 0.5 + Math.random() * 1.5
      })
    }
    
    return orbData
  }, [])
  
  return (
    <group>
      {orbs.map((orb, i) => (
        <Orb
          key={i}
          index={i}
          position={orb.position}
          color={orb.color}
          scale={orb.scale}
          handsRef={handsRef}
          frozenRef={frozenRef}
          timeScaleRef={timeScaleRef}
        />
      ))}
    </group>
  )
}
