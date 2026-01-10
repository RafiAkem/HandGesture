import { createContext, useContext, useState, useCallback } from 'react'

const SettingsContext = createContext()

// Default gesture configurations
const DEFAULT_GESTURE_CONFIG = {
  peace: { text: 'PEACE', colors: ['#88ccff', '#aaddff', '#66aaff'] },
  open: { text: 'OPEN', colors: ['#ffffff', '#ffffcc', '#ffff88'] },
  fist: { text: 'POWER', colors: ['#ff4444', '#ff6600', '#ffaa00'] },
  pointing: { text: 'POINT', colors: ['#44ff44', '#88ff88', '#aaffaa'] },
  thumbsUp: { text: 'YES!', colors: ['#44ff44', '#88ff44', '#aaff00'] },
  thumbsDown: { text: 'NO', colors: ['#ff4444', '#cc2222', '#aa0000'] },
  rock: { text: 'ROCK!', colors: ['#ff00ff', '#ff44ff', '#ff88ff'] },
  spock: { text: 'LLAP', colors: ['#4488ff', '#44aaff', '#44ccff'] },
  fingerHeart: { text: 'LOVE', colors: ['#ff4488', '#ff6699', '#ff88aa'] },
  ok: { text: 'OK', colors: ['#ffaa00', '#ffcc00', '#ffee00'] },
  pinch: { text: 'PINCH', colors: ['#ff8800', '#ffaa00', '#ffcc00'] },
  three: { text: 'THREE', colors: ['#88ff88', '#aaffaa', '#ccffcc'] },
  four: { text: 'FOUR', colors: ['#8888ff', '#aaaaff', '#ccccff'] },
  gun: { text: 'BANG', colors: ['#ffff00', '#ffaa00', '#ff4400'] },
  call: { text: 'CALL ME', colors: ['#44ffff', '#88ffff', '#aaffff'] }
}

// Color presets for easy selection
export const COLOR_PRESETS = {
  fire: ['#ff4400', '#ff6600', '#ff8800', '#ffaa00'],
  ice: ['#44ccff', '#66ddff', '#88eeff', '#aaffff'],
  nature: ['#22aa22', '#44cc44', '#66ee66', '#88ff88'],
  royal: ['#6622aa', '#8844cc', '#aa66ee', '#cc88ff'],
  sunset: ['#ff4466', '#ff6644', '#ff8822', '#ffaa00'],
  ocean: ['#0044aa', '#2266cc', '#4488ee', '#66aaff'],
  rainbow: ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#0088ff', '#8800ff'],
  gold: ['#ffd700', '#ffcc00', '#ffaa00', '#ff8800'],
  silver: ['#cccccc', '#aaaaaa', '#888888', '#666666'],
  neon: ['#ff00ff', '#00ffff', '#ff00aa', '#00ff88']
}

export function SettingsProvider({ children }) {
  const [fingerText, setFingerText] = useState('Hello')
  const [showDebug, setShowDebug] = useState(false)
  const [gestureConfig, setGestureConfig] = useState(DEFAULT_GESTURE_CONFIG)
  const [particleCount, setParticleCount] = useState(3000)
  const [effectIntensity, setEffectIntensity] = useState(1.0)
  const [freezeTimeEnabled, setFreezeTimeEnabled] = useState(true)
  
  // Update a single gesture's configuration
  const updateGestureConfig = useCallback((gesture, config) => {
    setGestureConfig(prev => ({
      ...prev,
      [gesture]: {
        ...prev[gesture],
        ...config
      }
    }))
  }, [])
  
  // Reset a gesture to default
  const resetGestureConfig = useCallback((gesture) => {
    setGestureConfig(prev => ({
      ...prev,
      [gesture]: DEFAULT_GESTURE_CONFIG[gesture]
    }))
  }, [])
  
  // Reset all gestures to default
  const resetAllGestureConfigs = useCallback(() => {
    setGestureConfig(DEFAULT_GESTURE_CONFIG)
  }, [])
  
  // Apply a color preset to a gesture
  const applyColorPreset = useCallback((gesture, presetName) => {
    const preset = COLOR_PRESETS[presetName]
    if (preset) {
      updateGestureConfig(gesture, { colors: preset })
    }
  }, [updateGestureConfig])
  
  return (
    <SettingsContext.Provider value={{
      fingerText,
      setFingerText,
      showDebug,
      setShowDebug,
      gestureConfig,
      updateGestureConfig,
      resetGestureConfig,
      resetAllGestureConfigs,
      applyColorPreset,
      particleCount,
      setParticleCount,
      effectIntensity,
      setEffectIntensity,
      freezeTimeEnabled,
      setFreezeTimeEnabled,
      COLOR_PRESETS
    }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    // Return a safe default object if used outside provider
    return {
      gestureConfig: DEFAULT_GESTURE_CONFIG,
      fingerText: 'Hello',
      showDebug: false,
      effectIntensity: 1.0,
      freezeTimeEnabled: true
    }
  }
  return context
}
