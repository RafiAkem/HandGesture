import { useHandTracking } from './hooks/useHandTracking'
import { SettingsProvider, useSettings } from './context/SettingsContext'
import Scene from './components/Scene'
import UI from './components/UI'
import './index.css'

function AppContent() {
  const { hands, isLoading, error, isFrozen: rawIsFrozen, currentGestures } = useHandTracking()
  const { fingerText, freezeTimeEnabled } = useSettings()
  
  // Only freeze if the setting is enabled
  const isFrozen = freezeTimeEnabled && rawIsFrozen

  return (
    <div className="app">
      {/* 3D Scene */}
      <Scene hands={hands} isFrozen={isFrozen} fingerText={fingerText} />
      
      {/* UI Overlay */}
      <div className="overlay">
        {/* Title */}
        <header className="header">
          <h1 className="title">
            <span className="title-icon">✨</span>
            Gesture Particles
          </h1>
          <p className="subtitle">Control particles with your hands</p>
        </header>
        
        {/* Status Messages */}
        {isLoading && (
          <div className="status-card loading">
            <div className="loader">
              <div className="loader-ring"></div>
              <div className="loader-ring"></div>
              <div className="loader-ring"></div>
            </div>
            <h3>Initializing</h3>
            <p>Setting up hand tracking...</p>
            <p className="status-hint">Allow camera access when prompted</p>
          </div>
        )}
        
        {error && (
          <div className="status-card error">
            <span className="error-icon">⚠️</span>
            <h3>Camera Error</h3>
            <p>{error}</p>
            <button className="retry-btn" onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}
        
        {/* Freeze Effect Overlay */}
        {isFrozen && (
          <div className="freeze-overlay">
            <div className="freeze-badge">
              <span className="freeze-icon">❄️</span>
              <span className="freeze-text">TIME FROZEN</span>
            </div>
          </div>
        )}
        
        {/* Bottom Bar */}
        {!isLoading && !error && (
          <div className="bottom-bar">
            <div className="tracking-status">
              <div className={`tracking-indicator ${hands.length > 0 ? 'active' : ''}`}>
                <span className="tracking-dot"></span>
                <span className="tracking-text">
                  {hands.length > 0 
                    ? `${hands.length} hand${hands.length > 1 ? 's' : ''} tracked` 
                    : 'Show your hands'}
                </span>
              </div>
            </div>
            
            {hands.length === 0 && (
              <div className="hint-bar">
                <span>👋</span> Position your hands in front of the camera
              </div>
            )}
          </div>
        )}
      </div>
      
      {/* Settings UI */}
      <UI hands={hands} isFrozen={isFrozen} currentGestures={currentGestures} />
    </div>
  )
}

function App() {
  return (
    <SettingsProvider>
      <AppContent />
    </SettingsProvider>
  )
}

export default App
