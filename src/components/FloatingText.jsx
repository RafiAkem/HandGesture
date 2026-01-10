import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'

export default function FloatingText({ hands, text }) {
  const textRefs = useRef([])
  const targetPositions = useRef([new THREE.Vector3(), new THREE.Vector3()])
  
  useFrame(() => {
    if (!hands || hands.length === 0) return
    
    hands.forEach((hand, index) => {
      if (index >= 2) return // Max 2 hands
      
      const textRef = textRefs.current[index]
      if (!textRef) return
      
      // Only show text when pointing (index finger up only)
      const shouldShow = hand.gesture === 'pointing' || hand.fingersUp?.index
      
      if (shouldShow) {
        // Convert index finger tip to world coordinates
        const targetX = (1 - hand.indexTip.x) * 8 - 4
        const targetY = -(hand.indexTip.y * 8 - 4) + 0.5 // Offset above finger
        const targetZ = hand.indexTip.z * 2
        
        // Smooth lerp to target position
        targetPositions.current[index].set(targetX, targetY, targetZ)
        textRef.position.lerp(targetPositions.current[index], 0.15)
        
        // Fade in
        textRef.material.opacity = THREE.MathUtils.lerp(
          textRef.material.opacity,
          1,
          0.1
        )
        textRef.visible = true
      } else {
        // Fade out
        textRef.material.opacity = THREE.MathUtils.lerp(
          textRef.material.opacity,
          0,
          0.1
        )
        if (textRef.material.opacity < 0.01) {
          textRef.visible = false
        }
      }
    })
    
    // Hide unused text refs
    for (let i = hands.length; i < 2; i++) {
      const textRef = textRefs.current[i]
      if (textRef) {
        textRef.visible = false
      }
    }
  })
  
  return (
    <group>
      {[0, 1].map((index) => (
        <Text
          key={index}
          ref={(el) => (textRefs.current[index] = el)}
          position={[0, 0, 0]}
          fontSize={0.4}
          color="#00ffff"
          anchorX="center"
          anchorY="bottom"
          visible={false}
          material-transparent={true}
          material-opacity={0}
        >
          {text}
        </Text>
      ))}
    </group>
  )
}
