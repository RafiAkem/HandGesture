import { useState, useEffect, useRef, useCallback } from 'react'
import { HandLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

const MODEL_ASSET_PATH = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

// Helper to check if a finger is extended
function isFingerExtended(landmarks, fingerTipIdx, fingerPipIdx, wrist) {
  const tip = landmarks[fingerTipIdx]
  const pip = landmarks[fingerPipIdx]
  
  // Finger is extended if tip is further from wrist than pip
  const tipDist = Math.sqrt(
    Math.pow(tip.x - wrist.x, 2) + 
    Math.pow(tip.y - wrist.y, 2)
  )
  const pipDist = Math.sqrt(
    Math.pow(pip.x - wrist.x, 2) + 
    Math.pow(pip.y - wrist.y, 2)
  )
  
  return tipDist > pipDist
}

// Calculate distance between two landmarks
function landmarkDistance(l1, l2) {
  return Math.sqrt(
    Math.pow(l1.x - l2.x, 2) + 
    Math.pow(l1.y - l2.y, 2) +
    Math.pow(l1.z - l2.z, 2)
  )
}

// Detect which fingers are up
function detectFingersUp(landmarks) {
  const wrist = landmarks[0]
  
  // Thumb - special case (check x distance for right hand approximation)
  const thumbTip = landmarks[4]
  const thumbIp = landmarks[3]
  const thumbUp = Math.abs(thumbTip.x - wrist.x) > Math.abs(thumbIp.x - wrist.x)
  
  // Other fingers: tip index, pip index
  const indexUp = isFingerExtended(landmarks, 8, 6, wrist)
  const middleUp = isFingerExtended(landmarks, 12, 10, wrist)
  const ringUp = isFingerExtended(landmarks, 16, 14, wrist)
  const pinkyUp = isFingerExtended(landmarks, 20, 18, wrist)
  
  return {
    thumb: thumbUp,
    index: indexUp,
    middle: middleUp,
    ring: ringUp,
    pinky: pinkyUp,
    count: [thumbUp, indexUp, middleUp, ringUp, pinkyUp].filter(Boolean).length
  }
}

// Gesture definitions with emoji and description
export const GESTURES = {
  peace: { emoji: '✌️', name: 'Peace', description: 'Freeze particles' },
  open: { emoji: '✋', name: 'Open Palm', description: 'Repel particles' },
  fist: { emoji: '✊', name: 'Fist', description: 'Attract particles' },
  pointing: { emoji: '👆', name: 'Point', description: 'Show text' },
  thumbsUp: { emoji: '👍', name: 'Thumbs Up', description: 'Speed boost' },
  thumbsDown: { emoji: '👎', name: 'Thumbs Down', description: 'Slow motion' },
  rock: { emoji: '🤘', name: 'Rock', description: 'Explosive burst' },
  spock: { emoji: '🖖', name: 'Spock', description: 'Split particles' },
  fingerHeart: { emoji: '🫰', name: 'Finger Heart', description: 'Heart pattern' },
  ok: { emoji: '👌', name: 'OK', description: 'Circular motion' },
  pinch: { emoji: '🤏', name: 'Pinch', description: 'Shrink area' },
  three: { emoji: '3️⃣', name: 'Three', description: 'Triple effect' },
  four: { emoji: '4️⃣', name: 'Four', description: 'Quad burst' },
  gun: { emoji: '👉', name: 'Gun', description: 'Directional beam' },
  call: { emoji: '🤙', name: 'Call Me', description: 'Wave effect' },
  unknown: { emoji: '?', name: 'Unknown', description: 'No effect' }
}

// Detect specific gestures
function detectGesture(fingersUp, landmarks) {
  const { thumb, index, middle, ring, pinky, count } = fingersUp
  
  // Calculate pinch distance (thumb tip to index tip)
  const thumbTip = landmarks[4]
  const indexTip = landmarks[8]
  const pinchDist = landmarkDistance(thumbTip, indexTip)
  const isPinching = pinchDist < 0.05
  
  // Finger Heart (🫰): thumb tip crosses over/near index finger tip
  // with middle, ring, pinky curled down
  const fingerHeartDist = landmarkDistance(thumbTip, indexTip)
  const thumbIndexCrossing = fingerHeartDist < 0.07 && !middle && !ring && !pinky
  if (thumbIndexCrossing) {
    // Check if thumb is crossing over index (thumb tip near index tip area)
    const indexMcp = landmarks[5] // index finger base
    const thumbToIndexBase = landmarkDistance(thumbTip, indexMcp)
    // Thumb should be closer to index tip than to index base for finger heart
    if (fingerHeartDist < thumbToIndexBase * 0.6) {
      return 'fingerHeart'
    }
  }
  
  // OK sign: thumb and index touching, others up or relaxed
  if (isPinching && middle && ring && pinky) {
    return 'ok'
  }
  
  // Pinch: thumb and index close, others down
  if (isPinching && !middle && !ring && !pinky) {
    return 'pinch'
  }
  
  // Rock sign: index and pinky up, middle and ring down
  if (index && !middle && !ring && pinky) {
    return 'rock'
  }
  
  // Spock: index+middle up, ring+pinky up, with gap between middle and ring
  if (index && middle && ring && pinky) {
    const middleTip = landmarks[12]
    const ringTip = landmarks[16]
    const fingerGap = landmarkDistance(middleTip, ringTip)
    if (fingerGap > 0.08) {
      return 'spock'
    }
  }
  
  // Call me: thumb and pinky up, others down
  if (thumb && !index && !middle && !ring && pinky) {
    return 'call'
  }
  
  // Gun: thumb up, index pointing, others down
  if (thumb && index && !middle && !ring && !pinky) {
    return 'gun'
  }
  
  // Peace sign: index and middle up, others down
  if (index && middle && !ring && !pinky && !thumb) {
    return 'peace'
  }
  
  // Three: index, middle, ring up
  if (index && middle && ring && !pinky) {
    return 'three'
  }
  
  // Four: all fingers except thumb
  if (index && middle && ring && pinky && !thumb) {
    return 'four'
  }
  
  // Open palm: all fingers up
  if (thumb && index && middle && ring && pinky) {
    return 'open'
  }
  
  // Fist: no fingers up
  if (!index && !middle && !ring && !pinky && !thumb) {
    return 'fist'
  }
  
  // Pointing: only index up
  if (index && !middle && !ring && !pinky && !thumb) {
    return 'pointing'
  }
  
  // Thumbs up: only thumb up
  if (thumb && !index && !middle && !ring && !pinky) {
    // Check if thumb is pointing up (y position)
    const thumbTip = landmarks[4]
    const wrist = landmarks[0]
    if (thumbTip.y < wrist.y) {
      return 'thumbsUp'
    } else {
      return 'thumbsDown'
    }
  }
  
  return 'unknown'
}

export function useHandTracking() {
  const [hands, setHands] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isFrozen, setIsFrozen] = useState(false)
  const [currentGestures, setCurrentGestures] = useState([])
  
  const handLandmarkerRef = useRef(null)
  const videoRef = useRef(null)
  const animationFrameRef = useRef(null)
  const lastVideoTimeRef = useRef(-1)

  // Initialize MediaPipe HandLandmarker
  const initializeHandLandmarker = useCallback(async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm'
      )
      
      handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_ASSET_PATH,
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 2,
        minHandDetectionConfidence: 0.5,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      })
      
      return true
    } catch (err) {
      console.error('Failed to initialize HandLandmarker:', err)
      setError('Failed to initialize hand tracking')
      return false
    }
  }, [])

  // Initialize webcam
  const initializeWebcam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      })
      
      const video = document.createElement('video')
      video.srcObject = stream
      video.autoplay = true
      video.playsInline = true
      
      await new Promise((resolve) => {
        video.onloadedmetadata = () => {
          video.play()
          resolve()
        }
      })
      
      videoRef.current = video
      return true
    } catch (err) {
      console.error('Failed to access webcam:', err)
      setError('Failed to access camera. Please allow camera permissions.')
      return false
    }
  }, [])

  // Detection loop
  const detectHands = useCallback(() => {
    if (!handLandmarkerRef.current || !videoRef.current) {
      animationFrameRef.current = requestAnimationFrame(detectHands)
      return
    }

    const video = videoRef.current
    
    if (video.currentTime !== lastVideoTimeRef.current && video.readyState >= 2) {
      lastVideoTimeRef.current = video.currentTime
      
      try {
        const results = handLandmarkerRef.current.detectForVideo(video, performance.now())
        
        if (results.landmarks && results.landmarks.length > 0) {
          let leftHandPeace = false
          const gestures = []
          
          const processedHands = results.landmarks.map((landmarks, index) => {
            const wrist = landmarks[0]
            const middleBase = landmarks[9]
            
            const palmCenter = {
              x: (wrist.x + middleBase.x) / 2,
              y: (wrist.y + middleBase.y) / 2,
              z: (wrist.z + middleBase.z) / 2
            }
            
            const indexTip = landmarks[8]
            const middleTip = landmarks[12]
            const handSize = Math.sqrt(
              Math.pow(middleTip.x - wrist.x, 2) +
              Math.pow(middleTip.y - wrist.y, 2) +
              Math.pow(middleTip.z - wrist.z, 2)
            )

            const fingersUp = detectFingersUp(landmarks)
            const gesture = detectGesture(fingersUp, landmarks)
            const handedness = results.handedness?.[index]?.[0]?.categoryName || 'Unknown'
            
            gestures.push(gesture)
            
            // Only freeze when LEFT hand shows peace sign
            if (gesture === 'peace' && handedness === 'Left') {
              leftHandPeace = true
            }
            
            const isClosed = gesture === 'fist'
            
            return {
              index,
              landmarks,
              palmCenter,
              indexTip: { x: indexTip.x, y: indexTip.y, z: indexTip.z },
              thumbTip: { x: landmarks[4].x, y: landmarks[4].y, z: landmarks[4].z },
              handSize,
              isClosed,
              fingersUp,
              gesture,
              gestureInfo: GESTURES[gesture],
              handedness
            }
          })
          
          setHands(processedHands)
          setIsFrozen(leftHandPeace)
          setCurrentGestures(gestures)
        } else {
          setHands([])
          setIsFrozen(false)
          setCurrentGestures([])
        }
      } catch (err) {
        console.error('Detection error:', err)
      }
    }
    
    animationFrameRef.current = requestAnimationFrame(detectHands)
  }, [])

  useEffect(() => {
    let mounted = true
    
    const initialize = async () => {
      setIsLoading(true)
      
      const landmarkerReady = await initializeHandLandmarker()
      if (!mounted) return
      
      if (landmarkerReady) {
        const webcamReady = await initializeWebcam()
        if (!mounted) return
        
        if (webcamReady) {
          setIsLoading(false)
          detectHands()
        }
      }
      
      setIsLoading(false)
    }
    
    initialize()
    
    return () => {
      mounted = false
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      
      if (videoRef.current?.srcObject) {
        const tracks = videoRef.current.srcObject.getTracks()
        tracks.forEach(track => track.stop())
      }
      
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close()
      }
    }
  }, [initializeHandLandmarker, initializeWebcam, detectHands])

  return {
    hands,
    isLoading,
    error,
    isFrozen,
    currentGestures,
    videoRef,
    GESTURES
  }
}
