import { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSettings } from '../context/SettingsContext'

const PARTICLE_COUNT = 3000
const PARTICLE_SIZE = 0.15

// Solar system configuration - 3D with tilted orbital planes
const SOLAR_SYSTEM = {
  sun: { particles: 300, radius: 0, color: '#ffaa00', size: 1.5, tilt: 0 },
  mercury: { particles: 80, radius: 1.2, color: '#aaaaaa', size: 0.4, speed: 4.0, tilt: 7 * Math.PI / 180 },
  venus: { particles: 120, radius: 1.8, color: '#ffcc66', size: 0.6, speed: 3.0, tilt: 3.4 * Math.PI / 180 },
  earth: { particles: 150, radius: 2.5, color: '#4488ff', size: 0.7, speed: 2.0, tilt: 0, moon: { particles: 30, orbitRadius: 0.4, color: '#dddddd', speed: 8 } },
  mars: { particles: 100, radius: 3.2, color: '#ff6644', size: 0.5, speed: 1.5, tilt: 1.85 * Math.PI / 180 },
  jupiter: { particles: 400, radius: 4.5, color: '#ffaa88', size: 1.2, speed: 0.8, tilt: 1.3 * Math.PI / 180, moons: [
    { particles: 20, orbitRadius: 0.5, color: '#ffcc88', speed: 6 },
    { particles: 25, orbitRadius: 0.7, color: '#aaaaaa', speed: 4 },
    { particles: 30, orbitRadius: 0.9, color: '#88aacc', speed: 3 }
  ]},
  saturn: { particles: 350, radius: 5.8, color: '#ffdd99', size: 1.0, speed: 0.6, hasRing: true, tilt: 26.7 * Math.PI / 180, moons: [
    { particles: 25, orbitRadius: 0.8, color: '#ffeecc', speed: 5 }
  ]},
  uranus: { particles: 200, radius: 6.8, color: '#88ddff', size: 0.8, speed: 0.4, tilt: 97.8 * Math.PI / 180 },
  neptune: { particles: 200, radius: 7.8, color: '#4466ff', size: 0.8, speed: 0.3, tilt: 28.3 * Math.PI / 180 },
  asteroids: { particles: 400, radiusMin: 3.5, radiusMax: 4.2, color: '#888888', size: 0.3, speed: 1.2 },
  stars: { particles: 700, radiusMin: 10, radiusMax: 15, color: '#ffffff', size: 0.2 }
}

// Gesture effect configurations
const GESTURE_EFFECTS = {
  peace: {
    text: 'PEACE',
    colors: ['#88ccff', '#aaddff', '#66aaff'],
    effect: 'wave', // Gentle wave motion
    trailLength: 0,
    pulseSpeed: 0.5
  },
  open: {
    text: 'OPEN',
    colors: ['#ffffff', '#ffffcc', '#ffff88'],
    effect: 'expand', // Particles breathe/expand
    trailLength: 0,
    pulseSpeed: 1
  },
  fist: {
    text: 'POWER',
    colors: ['#ff4444', '#ff6600', '#ffaa00'],
    effect: 'explosion', // Explosive outward burst
    trailLength: 5,
    pulseSpeed: 2
  },
  pointing: {
    text: 'POINT',
    colors: ['#44ff44', '#88ff88', '#aaffaa'],
    effect: 'trail', // Particles trail behind finger
    trailLength: 15,
    pulseSpeed: 0.8
  },
  thumbsUp: {
    text: 'YES!',
    colors: ['#44ff44', '#88ff44', '#aaff00'],
    effect: 'rise', // Particles float upward
    trailLength: 3,
    pulseSpeed: 1.5
  },
  thumbsDown: {
    text: 'NO',
    colors: ['#ff4444', '#cc2222', '#aa0000'],
    effect: 'fall', // Particles sink downward
    trailLength: 3,
    pulseSpeed: 1.5
  },
  rock: {
    text: 'ROCK!',
    colors: ['#ff00ff', '#ff44ff', '#ff88ff'],
    effect: 'shake', // Vibrating/shaking effect
    trailLength: 0,
    pulseSpeed: 3
  },
  spock: {
    text: 'LLAP',
    colors: ['#4488ff', '#44aaff', '#44ccff'],
    effect: 'split', // V-shaped split
    trailLength: 0,
    pulseSpeed: 0.7
  },
  love: {
    text: 'LOVE',
    colors: ['#ff4488', '#ff6699', '#ff88aa'],
    effect: 'hearts', // Floating hearts formation
    trailLength: 0,
    pulseSpeed: 1
  },
  ok: {
    text: 'OK',
    colors: ['#ffaa00', '#ffcc00', '#ffee00'],
    effect: 'ring', // Ring/circle formation
    trailLength: 0,
    pulseSpeed: 1.2
  },
  pinch: {
    text: 'PINCH',
    colors: ['#ff8800', '#ffaa00', '#ffcc00'],
    effect: 'compress', // Particles squeeze together
    trailLength: 0,
    pulseSpeed: 2
  },
  three: {
    text: 'THREE',
    colors: ['#88ff88', '#aaffaa', '#ccffcc'],
    effect: 'trinity', // Three rotating clusters
    trailLength: 0,
    pulseSpeed: 1
  },
  four: {
    text: 'FOUR',
    colors: ['#8888ff', '#aaaaff', '#ccccff'],
    effect: 'grid', // Grid formation
    trailLength: 0,
    pulseSpeed: 0.8
  },
  gun: {
    text: 'BANG',
    colors: ['#ffff00', '#ffaa00', '#ff4400'],
    effect: 'shoot', // Projectile particles
    trailLength: 20,
    pulseSpeed: 4
  },
  call: {
    text: 'CALL ME',
    colors: ['#44ffff', '#88ffff', '#aaffff'],
    effect: 'spiral', // Spiral outward
    trailLength: 8,
    pulseSpeed: 1.5
  }
}

// Two-hand combo effects
const TWO_HAND_COMBOS = {
  'fist+fist': { effect: 'bigExplosion', colors: ['#ff0000', '#ff4400', '#ff8800', '#ffcc00'] },
  'open+open': { effect: 'portal', colors: ['#ffffff', '#aaccff', '#4488ff'] },
  'peace+peace': { effect: 'doubleWave', colors: ['#88ccff', '#cc88ff'] },
  'pointing+pointing': { effect: 'laser', colors: ['#00ff00', '#44ff44', '#88ff88'] },
  'rock+rock': { effect: 'earthquake', colors: ['#ff00ff', '#8800ff', '#4400ff'] },
  'love+love': { effect: 'heartBurst', colors: ['#ff4488', '#ff0066', '#ff88aa', '#ffaacc'] },
  'thumbsUp+thumbsUp': { effect: 'celebration', colors: ['#ffff00', '#ff8800', '#00ff00', '#ff00ff'] }
}

// Helper to apply orbital tilt
function applyOrbitalTilt(x, y, z, tilt) {
  const cosT = Math.cos(tilt)
  const sinT = Math.sin(tilt)
  return {
    x: x,
    y: y * cosT - z * sinT,
    z: y * sinT + z * cosT
  }
}

// Generate solar system positions with 3D orbital planes
function getSolarSystemPositions(count, time = 0) {
  const positions = []
  let particleIndex = 0
  
  const addPlanet = (config, orbitRadius, angleOffset = 0) => {
    const { particles, color, size, speed = 1, hasRing = false, tilt = 0, moon, moons = [] } = config
    const orbitAngle = time * speed + angleOffset
    
    let centerX = Math.cos(orbitAngle) * orbitRadius
    let centerY = 0
    let centerZ = Math.sin(orbitAngle) * orbitRadius
    
    const tilted = applyOrbitalTilt(centerX, centerY, centerZ, tilt)
    centerX = tilted.x
    centerY = tilted.y
    centerZ = tilted.z
    
    for (let i = 0; i < particles && particleIndex < count; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = Math.random() * size * 0.3
      
      positions.push({
        x: centerX + r * Math.sin(phi) * Math.cos(theta),
        y: centerY + r * Math.sin(phi) * Math.sin(theta) * 0.5,
        z: centerZ + r * Math.cos(phi),
        color,
        size
      })
      particleIndex++
    }
    
    if (hasRing) {
      const ringParticles = 150
      for (let i = 0; i < ringParticles && particleIndex < count; i++) {
        const ringAngle = (i / ringParticles) * Math.PI * 2
        const ringRadius = size * 0.5 + Math.random() * size * 0.4
        let rx = Math.cos(ringAngle) * ringRadius
        let ry = (Math.random() - 0.5) * 0.05
        let rz = Math.sin(ringAngle) * ringRadius
        const ringTilted = applyOrbitalTilt(rx, ry, rz, tilt)
        
        positions.push({
          x: centerX + ringTilted.x,
          y: centerY + ringTilted.y,
          z: centerZ + ringTilted.z,
          color: '#ddcc99',
          size: 0.3
        })
        particleIndex++
      }
    }
    
    if (moon) {
      const moonAngle = time * moon.speed + angleOffset
      const moonX = centerX + Math.cos(moonAngle) * moon.orbitRadius
      const moonY = centerY + Math.sin(moonAngle * 0.7) * moon.orbitRadius * 0.3
      const moonZ = centerZ + Math.sin(moonAngle) * moon.orbitRadius
      
      for (let i = 0; i < moon.particles && particleIndex < count; i++) {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const r = Math.random() * 0.1
        
        positions.push({
          x: moonX + r * Math.sin(phi) * Math.cos(theta),
          y: moonY + r * Math.sin(phi) * Math.sin(theta),
          z: moonZ + r * Math.cos(phi),
          color: moon.color,
          size: 0.4
        })
        particleIndex++
      }
    }
    
    moons.forEach((moonConfig, idx) => {
      const moonAngle = time * moonConfig.speed + angleOffset + (idx * Math.PI * 0.5)
      const moonX = centerX + Math.cos(moonAngle) * moonConfig.orbitRadius
      const moonY = centerY + Math.sin(moonAngle * 0.5 + idx) * moonConfig.orbitRadius * 0.2
      const moonZ = centerZ + Math.sin(moonAngle) * moonConfig.orbitRadius
      
      for (let i = 0; i < moonConfig.particles && particleIndex < count; i++) {
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(2 * Math.random() - 1)
        const r = Math.random() * 0.08
        
        positions.push({
          x: moonX + r * Math.sin(phi) * Math.cos(theta),
          y: moonY + r * Math.sin(phi) * Math.sin(theta),
          z: moonZ + r * Math.cos(phi),
          color: moonConfig.color,
          size: 0.35
        })
        particleIndex++
      }
    })
  }
  
  // Sun with corona
  for (let i = 0; i < SOLAR_SYSTEM.sun.particles && particleIndex < count; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const baseR = Math.random() * 0.6
    const coronaPulse = 0.8 + Math.sin(time * 2 + theta * 3) * 0.2
    const r = baseR * coronaPulse
    
    positions.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      color: Math.random() > 0.7 ? '#ffcc44' : '#ffaa00',
      size: 2.0 + Math.sin(time * 3 + i) * 0.3
    })
    particleIndex++
  }
  
  addPlanet(SOLAR_SYSTEM.mercury, SOLAR_SYSTEM.mercury.radius, 0)
  addPlanet(SOLAR_SYSTEM.venus, SOLAR_SYSTEM.venus.radius, Math.PI * 0.5)
  addPlanet(SOLAR_SYSTEM.earth, SOLAR_SYSTEM.earth.radius, Math.PI)
  addPlanet(SOLAR_SYSTEM.mars, SOLAR_SYSTEM.mars.radius, Math.PI * 1.5)
  addPlanet(SOLAR_SYSTEM.jupiter, SOLAR_SYSTEM.jupiter.radius, Math.PI * 0.3)
  addPlanet(SOLAR_SYSTEM.saturn, SOLAR_SYSTEM.saturn.radius, Math.PI * 0.8)
  addPlanet(SOLAR_SYSTEM.uranus, SOLAR_SYSTEM.uranus.radius, Math.PI * 1.2)
  addPlanet(SOLAR_SYSTEM.neptune, SOLAR_SYSTEM.neptune.radius, Math.PI * 1.7)
  
  // Asteroid belt
  for (let i = 0; i < SOLAR_SYSTEM.asteroids.particles && particleIndex < count; i++) {
    const angle = Math.random() * Math.PI * 2 + time * SOLAR_SYSTEM.asteroids.speed * (0.8 + Math.random() * 0.4)
    const radius = SOLAR_SYSTEM.asteroids.radiusMin + Math.random() * (SOLAR_SYSTEM.asteroids.radiusMax - SOLAR_SYSTEM.asteroids.radiusMin)
    const verticalOffset = (Math.random() - 0.5) * 0.5
    
    positions.push({
      x: Math.cos(angle) * radius,
      y: verticalOffset + Math.sin(angle * 2 + i) * 0.1,
      z: Math.sin(angle) * radius,
      color: Math.random() > 0.8 ? '#999999' : '#777777',
      size: 0.25 + Math.random() * 0.25
    })
    particleIndex++
  }
  
  // Stars
  for (let i = 0; i < SOLAR_SYSTEM.stars.particles && particleIndex < count; i++) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const r = SOLAR_SYSTEM.stars.radiusMin + Math.random() * (SOLAR_SYSTEM.stars.radiusMax - SOLAR_SYSTEM.stars.radiusMin)
    const starColors = ['#ffffff', '#aaccff', '#ffccaa', '#ffaaaa', '#aaffaa']
    const starColor = starColors[Math.floor(Math.random() * starColors.length)]
    
    positions.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      color: starColor,
      size: 0.12 + Math.random() * 0.15
    })
    particleIndex++
  }
  
  while (particleIndex < count) {
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    const r = 12 + Math.random() * 5
    positions.push({
      x: r * Math.sin(phi) * Math.cos(theta),
      y: r * Math.sin(phi) * Math.sin(theta),
      z: r * Math.cos(phi),
      color: '#ffffff',
      size: 0.1
    })
    particleIndex++
  }
  
  return positions
}

// Generate heart shape points
function getHeartPoints(count, scale = 1) {
  const points = []
  for (let i = 0; i < count; i++) {
    const t = (i / count) * Math.PI * 2
    const x = 16 * Math.pow(Math.sin(t), 3)
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
    points.push({
      x: x * scale * 0.02,
      y: y * scale * 0.02 + 0.5,
      z: (Math.random() - 0.5) * 0.3
    })
  }
  return points
}

// Sample points from text
function getTextPoints(text, width = 512, height = 256, density = 3) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, width, height)
  
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  
  const fontSize = text.length > 8 ? 70 : text.length > 5 ? 90 : 120
  ctx.font = `bold ${fontSize}px Arial, sans-serif`
  ctx.fillText(text, width / 2, height / 2)
  
  const imageData = ctx.getImageData(0, 0, width, height)
  const points = []
  
  for (let y = 0; y < height; y += density) {
    for (let x = 0; x < width; x += density) {
      const i = (y * width + x) * 4
      if (imageData.data[i] > 128) {
        points.push({
          x: (x - width / 2) / 40,
          y: -(y - height / 2) / 40,
          z: (Math.random() - 0.5) * 0.3
        })
      }
    }
  }
  
  return points
}

export default function TextParticles({ hands, isFrozen }) {
  const pointsRef = useRef()
  const [currentText, setCurrentText] = useState('')
  const [currentGesture, setCurrentGesture] = useState(null)
  const [mode, setMode] = useState('solar')
  const [twoHandCombo, setTwoHandCombo] = useState(null)
  
  // Use refs for smooth transitions (no re-renders needed)
  const velocitiesRef = useRef(new Float32Array(PARTICLE_COUNT * 3))
  const targetPositionsRef = useRef([])
  const targetColorsRef = useRef([])
  const transitionProgressRef = useRef(1) // 0 = transitioning, 1 = complete
  const orbitTimeRef = useRef(0)
  const effectTimeRef = useRef(0)
  
  // Transition settings
  const TRANSITION_SPEED = 0.03 // How fast to transition (lower = smoother but slower)
  const COLOR_TRANSITION_SPEED = 0.05
  
  // Get settings for customization
  const settings = useSettings()
  const gestureConfig = settings?.gestureConfig || {}
  
  // Detect two-hand combos and get combined info
  const twoHandInfo = useMemo(() => {
    if (!hands || hands.length < 2) return null
    const g1 = hands[0].gesture
    const g2 = hands[1].gesture
    if (g1 === 'unknown' || g2 === 'unknown') return null
    
    // Get text for each hand's gesture (custom or default)
    const text1 = gestureConfig[g1]?.text || GESTURE_EFFECTS[g1]?.text || ''
    const text2 = gestureConfig[g2]?.text || GESTURE_EFFECTS[g2]?.text || ''
    
    // Combine the texts with a space
    const combinedText = `${text1} ${text2}`
    
    // Get colors - merge both gesture colors
    const colors1 = gestureConfig[g1]?.colors || GESTURE_EFFECTS[g1]?.colors || ['#ffffff']
    const colors2 = gestureConfig[g2]?.colors || GESTURE_EFFECTS[g2]?.colors || ['#ffffff']
    const combinedColors = [...colors1, ...colors2]
    
    // Check for special combo effects
    const comboKey = `${g1}+${g2}`
    const reverseKey = `${g2}+${g1}`
    const specialCombo = TWO_HAND_COMBOS[comboKey] || TWO_HAND_COMBOS[reverseKey]
    
    return {
      gestures: [g1, g2],
      text: combinedText,
      colors: specialCombo?.colors || combinedColors,
      effect: specialCombo?.effect || 'combined',
      isSpecialCombo: !!specialCombo
    }
  }, [hands, gestureConfig])
  
  // Get current gesture info (single hand or combined)
  const gestureInfo = useMemo(() => {
    // If two hands detected, use combined text
    if (twoHandInfo) {
      return {
        gesture: 'combined',
        text: twoHandInfo.text,
        colors: twoHandInfo.colors,
        effect: twoHandInfo.effect,
        trailLength: 0,
        pulseSpeed: 1.5,
        isTwoHand: true
      }
    }
    
    // Single hand
    if (!hands || hands.length === 0) return null
    const gesture = hands[0].gesture
    if (gesture === 'unknown') return null
    
    const defaultEffect = GESTURE_EFFECTS[gesture]
    if (!defaultEffect) return null
    
    // Allow customization from settings
    const customText = gestureConfig[gesture]?.text
    const customColors = gestureConfig[gesture]?.colors
    
    return {
      gesture,
      text: customText || defaultEffect.text,
      colors: customColors || defaultEffect.colors,
      effect: defaultEffect.effect,
      trailLength: defaultEffect.trailLength,
      pulseSpeed: defaultEffect.pulseSpeed,
      isTwoHand: false
    }
  }, [hands, gestureConfig, twoHandInfo])
  
  // Update target positions when gesture changes
  useEffect(() => {
    const newText = gestureInfo?.text || ''
    const newGesture = gestureInfo?.gesture || null
    
    if (newText && newText !== currentText) {
      // Generate new text points
      const textPoints = getTextPoints(newText)
      const effectColors = gestureInfo?.colors || ['#ffffff']
      
      // Create new targets
      const newTargets = []
      const newColors = []
      
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (textPoints.length > 0) {
          const point = textPoints[i % textPoints.length]
          const color = effectColors[i % effectColors.length]
          newTargets.push({
            x: point.x + (Math.random() - 0.5) * 0.15,
            y: point.y + (Math.random() - 0.5) * 0.15,
            z: point.z + (Math.random() - 0.5) * 0.4,
            baseX: point.x,
            baseY: point.y,
            baseZ: point.z
          })
          newColors.push(new THREE.Color(color))
        } else {
          newTargets.push({ x: 0, y: 0, z: 0, baseX: 0, baseY: 0, baseZ: 0 })
          newColors.push(new THREE.Color('#ffffff'))
        }
      }
      
      targetPositionsRef.current = newTargets
      targetColorsRef.current = newColors
      transitionProgressRef.current = 0 // Start transition
      setCurrentText(newText)
      setCurrentGesture(newGesture)
      setMode('text')
      effectTimeRef.current = 0
      
    } else if (!newText && currentText) {
      // No gesture - transition to solar system
      const solarPositions = getSolarSystemPositions(PARTICLE_COUNT, orbitTimeRef.current)
      targetPositionsRef.current = solarPositions.map(p => ({
        x: p.x, y: p.y, z: p.z,
        baseX: p.x, baseY: p.y, baseZ: p.z
      }))
      targetColorsRef.current = solarPositions.map(p => new THREE.Color(p.color))
      transitionProgressRef.current = 0 // Start transition
      setCurrentText('')
      setCurrentGesture(null)
      setMode('solar')
      
    } else if (!newText && !currentText && targetPositionsRef.current.length === 0) {
      // Initial state - show solar system
      const solarPositions = getSolarSystemPositions(PARTICLE_COUNT, 0)
      targetPositionsRef.current = solarPositions.map(p => ({
        x: p.x, y: p.y, z: p.z,
        baseX: p.x, baseY: p.y, baseZ: p.z
      }))
      targetColorsRef.current = solarPositions.map(p => new THREE.Color(p.color))
      setMode('solar')
    }
  }, [gestureInfo, currentText])
  
  // Update two-hand combo state
  useEffect(() => {
    setTwoHandCombo(twoHandInfo)
  }, [twoHandInfo])
  
  // Initialize particles
  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3)
    const colors = new Float32Array(PARTICLE_COUNT * 3)
    
    const solarPositions = getSolarSystemPositions(PARTICLE_COUNT, 0)
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      const pos = solarPositions[i]
      
      positions[i3] = pos.x
      positions[i3 + 1] = pos.y
      positions[i3 + 2] = pos.z
      
      const color = new THREE.Color(pos.color)
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
    }
    
    return { positions, colors }
  }, [])
  
  // Shader material
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        size: { value: PARTICLE_SIZE * 150 },
        effectIntensity: { value: 1.0 }
      },
      vertexShader: `
        attribute vec3 color;
        varying vec3 vColor;
        uniform float time;
        uniform float effectIntensity;
        
        void main() {
          vColor = color;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = ${PARTICLE_SIZE * 150.0} * (1.0 / -mvPosition.z) * effectIntensity;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        uniform float time;
        
        void main() {
          vec2 center = gl_PointCoord - vec2(0.5);
          float dist = length(center);
          if (dist > 0.5) discard;
          
          float alpha = smoothstep(0.5, 0.0, dist);
          float glow = 1.0 - dist * 1.5;
          float pulse = 0.9 + sin(time * 3.0) * 0.1;
          vec3 finalColor = vColor * (1.0 + glow * 0.8) * pulse;
          
          gl_FragColor = vec4(finalColor, alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  }, [])
  
  // Apply gesture-specific effects
  const applyGestureEffect = (effect, time, i, position, target, velocity) => {
    const i3 = i * 3
    let offsetX = 0, offsetY = 0, offsetZ = 0
    
    switch (effect) {
      case 'wave':
        offsetY = Math.sin(time * 2 + i * 0.05) * 0.1
        offsetX = Math.cos(time * 1.5 + i * 0.03) * 0.05
        break
        
      case 'expand':
        const breathe = 1 + Math.sin(time * 2) * 0.15
        offsetX = (target.baseX || 0) * (breathe - 1)
        offsetY = (target.baseY || 0) * (breathe - 1)
        break
        
      case 'explosion':
        const explodePhase = Math.min(time * 0.5, 1)
        const explodeDir = new THREE.Vector3(target.baseX || 0, target.baseY || 0, target.baseZ || 0).normalize()
        const explodePulse = Math.sin(time * 4) * 0.3 * (1 - explodePhase)
        offsetX = explodeDir.x * explodePulse
        offsetY = explodeDir.y * explodePulse
        offsetZ = explodeDir.z * explodePulse
        break
        
      case 'trail':
        // Trail effect handled separately in animation loop
        break
        
      case 'rise':
        offsetY = Math.sin(time * 3 + i * 0.1) * 0.05 + time * 0.02
        break
        
      case 'fall':
        offsetY = -Math.abs(Math.sin(time * 2 + i * 0.1)) * 0.1
        break
        
      case 'shake':
        offsetX = Math.sin(time * 20 + i) * 0.05
        offsetY = Math.cos(time * 20 + i * 1.3) * 0.05
        offsetZ = Math.sin(time * 20 + i * 0.7) * 0.03
        break
        
      case 'split':
        const splitDir = i % 2 === 0 ? 1 : -1
        offsetX = Math.sin(time) * 0.1 * splitDir
        break
        
      case 'hearts':
        const heartPhase = time + (i / PARTICLE_COUNT) * Math.PI * 2
        offsetY = Math.sin(heartPhase) * 0.1
        offsetX = Math.sin(heartPhase * 0.5) * 0.05
        break
        
      case 'ring':
        const ringAngle = time + (i / PARTICLE_COUNT) * Math.PI * 2
        offsetX = Math.cos(ringAngle) * 0.1
        offsetZ = Math.sin(ringAngle) * 0.1
        break
        
      case 'compress':
        const compressPhase = Math.sin(time * 3) * 0.5 + 0.5
        offsetX = -(target.baseX || 0) * compressPhase * 0.3
        offsetY = -(target.baseY || 0) * compressPhase * 0.3
        break
        
      case 'trinity':
        const cluster = i % 3
        const clusterAngle = time + cluster * (Math.PI * 2 / 3)
        offsetX = Math.cos(clusterAngle) * 0.3
        offsetZ = Math.sin(clusterAngle) * 0.3
        break
        
      case 'grid':
        const gridPulse = Math.sin(time * 2 + Math.floor(i / 10) * 0.5) * 0.05
        offsetY = gridPulse
        break
        
      case 'shoot':
        if (i < PARTICLE_COUNT * 0.1) {
          const shootPhase = (time * 2 + i * 0.01) % 3
          offsetX = shootPhase * 2
          offsetZ = Math.sin(i) * shootPhase * 0.5
        }
        break
        
      case 'spiral':
        const spiralAngle = time * 2 + i * 0.02
        const spiralRadius = 0.1 + (i / PARTICLE_COUNT) * 0.3
        offsetX = Math.cos(spiralAngle) * spiralRadius
        offsetZ = Math.sin(spiralAngle) * spiralRadius
        offsetY = Math.sin(time + i * 0.01) * 0.1
        break
        
      case 'combined':
        // Default effect for two-hand text combination - gentle wave + pulse
        offsetY = Math.sin(time * 1.5 + i * 0.03) * 0.08
        offsetX = Math.cos(time * 1.2 + i * 0.02) * 0.04
        const combinedPulse = 1 + Math.sin(time * 2) * 0.1
        offsetX += (target.baseX || 0) * (combinedPulse - 1) * 0.5
        offsetY += (target.baseY || 0) * (combinedPulse - 1) * 0.5
        break
    }
    
    return { offsetX, offsetY, offsetZ }
  }
  
  // Apply two-hand combo effects
  const applyComboEffect = (combo, time, i, positions, velocities) => {
    const i3 = i * 3
    
    switch (combo.effect) {
      case 'bigExplosion':
        const explodeForce = Math.sin(time * 4) * 0.02
        const dirX = positions[i3] 
        const dirY = positions[i3 + 1]
        const dirZ = positions[i3 + 2]
        const len = Math.sqrt(dirX * dirX + dirY * dirY + dirZ * dirZ) || 1
        velocities[i3] += (dirX / len) * explodeForce
        velocities[i3 + 1] += (dirY / len) * explodeForce
        velocities[i3 + 2] += (dirZ / len) * explodeForce
        break
        
      case 'portal':
        const portalAngle = time * 3 + i * 0.01
        const portalDist = Math.sqrt(positions[i3] * positions[i3] + positions[i3 + 2] * positions[i3 + 2])
        velocities[i3] += Math.cos(portalAngle) * 0.002 * portalDist
        velocities[i3 + 2] += Math.sin(portalAngle) * 0.002 * portalDist
        break
        
      case 'doubleWave':
        velocities[i3 + 1] += Math.sin(time * 3 + positions[i3] * 2) * 0.005
        break
        
      case 'laser':
        if (i < PARTICLE_COUNT * 0.2) {
          velocities[i3] += 0.02
        }
        break
        
      case 'earthquake':
        velocities[i3] += (Math.random() - 0.5) * 0.02
        velocities[i3 + 1] += (Math.random() - 0.5) * 0.01
        velocities[i3 + 2] += (Math.random() - 0.5) * 0.02
        break
        
      case 'heartBurst':
        const heartDir = new THREE.Vector3(positions[i3], positions[i3 + 1], positions[i3 + 2]).normalize()
        const burstPulse = Math.sin(time * 5) * 0.01
        velocities[i3] += heartDir.x * burstPulse
        velocities[i3 + 1] += heartDir.y * burstPulse + 0.003
        velocities[i3 + 2] += heartDir.z * burstPulse
        break
        
      case 'celebration':
        velocities[i3 + 1] += 0.005 + Math.random() * 0.01
        velocities[i3] += (Math.random() - 0.5) * 0.005
        velocities[i3 + 2] += (Math.random() - 0.5) * 0.005
        break
    }
  }
  
  // Animation
  useFrame((state, delta) => {
    if (!pointsRef.current) return
    
    const posArray = pointsRef.current.geometry.attributes.position.array
    const colorArray = pointsRef.current.geometry.attributes.color.array
    const velocities = velocitiesRef.current
    const targetPositions = targetPositionsRef.current
    const targetColors = targetColorsRef.current
    const time = state.clock.elapsedTime
    
    shaderMaterial.uniforms.time.value = time
    
    // Update effect time
    if (!isFrozen) {
      effectTimeRef.current += delta
    }
    
    // Smoothly increment transition progress
    if (transitionProgressRef.current < 1) {
      transitionProgressRef.current = Math.min(1, transitionProgressRef.current + TRANSITION_SPEED)
    }
    
    // Update orbit time for solar system
    if (mode === 'solar' && !isFrozen) {
      orbitTimeRef.current += delta * 0.5
      
      const newSolarPositions = getSolarSystemPositions(PARTICLE_COUNT, orbitTimeRef.current)
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        if (targetPositions[i]) {
          targetPositions[i].x = newSolarPositions[i].x
          targetPositions[i].y = newSolarPositions[i].y
          targetPositions[i].z = newSolarPositions[i].z
          targetPositions[i].baseX = newSolarPositions[i].x
          targetPositions[i].baseY = newSolarPositions[i].y
          targetPositions[i].baseZ = newSolarPositions[i].z
          
          if (newSolarPositions[i].color && targetColors[i]) {
            targetColors[i].set(newSolarPositions[i].color)
          }
        }
      }
    }
    
    // Apply two-hand combo effects (only for special combos with predefined effects)
    if (twoHandCombo && twoHandCombo.isSpecialCombo && !isFrozen) {
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        applyComboEffect(twoHandCombo, time, i, posArray, velocities)
      }
    }
    
    // Physics and effects
    const hasGesture = currentGesture !== null
    const isTwoHand = gestureInfo?.isTwoHand || false
    
    // Smooth lerp factor - frame-rate independent using exponential decay
    // Higher values = faster movement, lower = smoother/slower
    const transitionFactor = transitionProgressRef.current
    const baseLerpSpeed = 0.08
    const settledLerpSpeed = hasGesture ? 0.12 : 0.10
    const lerpSpeed = baseLerpSpeed + (settledLerpSpeed - baseLerpSpeed) * transitionFactor
    
    // Frame-rate independent lerp factor (critically damped - no overshoot)
    const smoothLerp = 1 - Math.pow(1 - lerpSpeed, delta * 60)
    
    // Get effect - for two-hand combos, use special effect or 'combined', for single hand use gesture effect
    let currentEffect = null
    if (hasGesture && !isTwoHand) {
      currentEffect = GESTURE_EFFECTS[currentGesture]?.effect
    } else if (isTwoHand && twoHandCombo?.isSpecialCombo) {
      currentEffect = twoHandCombo.effect
    } else if (isTwoHand) {
      currentEffect = 'combined' // Default combined effect for non-special combos
    }
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3
      
      if (targetPositions[i]) {
        let targetX = targetPositions[i].x
        let targetY = targetPositions[i].y
        let targetZ = targetPositions[i].z
        
        // Apply gesture-specific effect offsets (only when transition is mostly complete)
        if (currentEffect && !isFrozen && transitionFactor > 0.5) {
          const effectStrength = (transitionFactor - 0.5) * 2 // 0 to 1 during second half of transition
          const offsets = applyGestureEffect(currentEffect, effectTimeRef.current, i, posArray, targetPositions[i], velocities)
          targetX += offsets.offsetX * effectStrength
          targetY += offsets.offsetY * effectStrength
          targetZ += offsets.offsetZ * effectStrength
        }
        
        // Direct lerping - no velocity, no bounce/overshoot
        if (!isFrozen) {
          posArray[i3] = THREE.MathUtils.lerp(posArray[i3], targetX, smoothLerp)
          posArray[i3 + 1] = THREE.MathUtils.lerp(posArray[i3 + 1], targetY, smoothLerp)
          posArray[i3 + 2] = THREE.MathUtils.lerp(posArray[i3 + 2], targetZ, smoothLerp)
        }
        
        // Smooth color transitions
        if (targetColors[i]) {
          const colorLerpSpeed = COLOR_TRANSITION_SPEED
          colorArray[i3] = THREE.MathUtils.lerp(colorArray[i3], targetColors[i].r, colorLerpSpeed)
          colorArray[i3 + 1] = THREE.MathUtils.lerp(colorArray[i3 + 1], targetColors[i].g, colorLerpSpeed)
          colorArray[i3 + 2] = THREE.MathUtils.lerp(colorArray[i3 + 2], targetColors[i].b, colorLerpSpeed)
        }
      }
    }
    
    pointsRef.current.geometry.attributes.position.needsUpdate = true
    pointsRef.current.geometry.attributes.color.needsUpdate = true
    
    // Camera/rotation effects - smooth rotation
    if (hasGesture && !isFrozen) {
      const targetRotY = Math.sin(time * 0.3) * 0.1
      pointsRef.current.rotation.y = THREE.MathUtils.lerp(pointsRef.current.rotation.y, targetRotY, 0.05)
      
      // Extra rotation for combos
      if (twoHandCombo) {
        const targetRotX = Math.sin(time * 0.2) * 0.05
        pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, targetRotX, 0.05)
      } else {
        pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, 0, 0.05)
      }
    } else {
      pointsRef.current.rotation.y = THREE.MathUtils.lerp(pointsRef.current.rotation.y, 0, 0.05)
      pointsRef.current.rotation.x = THREE.MathUtils.lerp(pointsRef.current.rotation.x, 0, 0.05)
    }
  })
  
  return (
    <points ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={PARTICLE_COUNT}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={PARTICLE_COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
    </points>
  )
}
