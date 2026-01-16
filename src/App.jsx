import { useState } from 'react'
import { useHandTracking } from './hooks/useHandTracking'
import { SettingsProvider, useSettings } from './context/SettingsContext'
import Scene from './components/Scene'
import UI from './components/UI'
import LandingPage from './components/LandingPage'
import './index.css'
import './styles/landing.css'

function AppContent() {
  const [showLanding, setShowLanding] = useState(true)
  const { hands, isLoading, error, isFrozen: rawIsFrozen, currentGestures, videoRef } = useHandTracking()
  const { fingerText, freezeTimeEnabled } = useSettings()
  
  // Only freeze if the setting is enabled
  const isFrozen = freezeTimeEnabled && rawIsFrozen

  const handleEnterApp = () => {
    setShowLanding(false)
  }

  if (showLanding) {
    return <LandingPage onEnter={handleEnterApp} />
  }

  return (
    <div className="app">
      {/* 3D Scene */}
      <Scene hands={hands} isFrozen={isFrozen} fingerText={fingerText} />
      
      {/* UI Overlay */}
      <div className="overlay">
        {/* Header - minimal, editorial style */}
        <header className="exp-header">
          <div className="exp-logo">
            <span className="logo-bracket">[</span>
            <span className="logo-text">GP</span>
            <span className="logo-bracket">]</span>
          </div>
          <div className="exp-title">
            <span className="title-main">Gesture</span>
            <span className="title-accent">Particles</span>
          </div>
        </header>
        
        {/* Status indicator - top right */}
        <div className="exp-status">
          <div className={`status-line ${hands.length > 0 ? 'active' : ''}`} />
          <span className="status-label">
            {hands.length > 0 ? `${hands.length} tracking` : 'waiting'}
          </span>
        </div>
        
        {/* Loading State */}
        {isLoading && (
          <div className="exp-loading">
            <div className="loading-content">
              <div className="loading-bar">
                <div className="loading-progress" />
              </div>
              <span className="loading-text">Initializing hand tracking</span>
              <span className="loading-hint">Allow camera access when prompted</span>
            </div>
          </div>
        )}
        
        {/* Error State */}
        {error && (
          <div className="exp-error">
            <div className="error-content">
              <span className="error-code">[ERR]</span>
              <h3 className="error-title">Camera Access Failed</h3>
              <p className="error-msg">{error}</p>
              <button className="error-retry" onClick={() => window.location.reload()}>
                Retry
              </button>
            </div>
          </div>
        )}
        
        {/* Freeze Effect Overlay */}
        {isFrozen && (
          <div className="exp-freeze">
            <div className="freeze-content">
              <span className="freeze-icon">//</span>
              <span className="freeze-label">FROZEN</span>
            </div>
          </div>
        )}
        
        {/* Bottom Bar */}
        {!isLoading && !error && (
          <div className="exp-bottom">
            {hands.length === 0 ? (
              <div className="bottom-hint">
                <span className="hint-arrow">&rarr;</span>
                <span className="hint-text">Position hands in frame to begin</span>
              </div>
            ) : (
              <div className="bottom-active">
                <span className="active-dot" />
                <span className="active-text">Tracking active</span>
              </div>
            )}
            
            <div className="bottom-credit">
              <span>by</span>
              <strong>RafiAkem</strong>
            </div>
          </div>
        )}
      </div>
      
      {/* Settings UI */}
      <UI
        hands={hands}
        isFrozen={isFrozen}
        currentGestures={currentGestures}
        videoRef={videoRef}
      />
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
