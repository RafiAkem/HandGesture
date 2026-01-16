import { useState, useRef, useEffect } from 'react'
import { useSettings, COLOR_PRESETS } from '../context/SettingsContext'
import { GESTURES } from '../hooks/useHandTracking'

export default function UI({ hands, isFrozen, currentGestures, videoRef }) {
  const { 
    fingerText, 
    setFingerText, 
    showDebug, 
    setShowDebug,
    gestureConfig,
    updateGestureConfig,
    resetGestureConfig,
    resetAllGestureConfigs,
    applyColorPreset,
    effectIntensity,
    setEffectIntensity,
    freezeTimeEnabled,
    setFreezeTimeEnabled
  } = useSettings()
  
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('gestures')
  const [editingGesture, setEditingGesture] = useState(null)
  const [showCamera, setShowCamera] = useState(true)
  const cameraContainerRef = useRef(null)

  useEffect(() => {
    if (showCamera && videoRef?.current && cameraContainerRef.current) {
      const video = videoRef.current
      // Only append if not already appended
      if (!cameraContainerRef.current.contains(video)) {
        cameraContainerRef.current.appendChild(video)
        video.style.width = '100%'
        video.style.height = '100%'
        video.style.objectFit = 'cover'
        video.style.transform = 'scaleX(-1)' // Mirror effect
      }
    }
  }, [showCamera, videoRef, isOpen]) // Re-check when panel toggles to ensure persistence
  
  const gestureList = Object.entries(GESTURES).filter(([key]) => key !== 'unknown')
  
  // Detect two-hand combo and get combined text
  const twoHandComboInfo = hands?.length >= 2 && 
    hands[0].gesture !== 'unknown' && 
    hands[1].gesture !== 'unknown'
    ? {
        gestures: `${hands[0].gesture} + ${hands[1].gesture}`,
        text1: gestureConfig[hands[0].gesture]?.text || hands[0].gestureInfo?.name || hands[0].gesture,
        text2: gestureConfig[hands[1].gesture]?.text || hands[1].gestureInfo?.name || hands[1].gesture,
        get combinedText() { return `${this.text1} ${this.text2}` }
      }
    : null
  
  return (
    <>
      {/* Settings Toggle Button */}
      <button 
        className="settings-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle settings"
        aria-expanded={isOpen}
      >
        <span className="toggle-icon">{isOpen ? 'x' : '='}</span>
      </button>
      
      {/* Settings Panel */}
      <div className={`settings-panel ${isOpen ? 'open' : ''}`}>
        <div className="panel-header">
          <h2>Control Panel</h2>
          <div className="status-indicator">
            <span className={`status-dot ${hands?.length > 0 ? 'active' : ''}`}></span>
            <span>{hands?.length > 0 ? 'Tracking' : 'Waiting'}</span>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'gestures' ? 'active' : ''}`}
            onClick={() => setActiveTab('gestures')}
          >
            Gestures
          </button>
          <button 
            className={`tab ${activeTab === 'customize' ? 'active' : ''}`}
            onClick={() => setActiveTab('customize')}
          >
            Customize
          </button>
          <button 
            className={`tab ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            Settings
          </button>
        </div>
        
        {/* Gestures Tab */}
        {activeTab === 'gestures' && (
          <div className="tab-content">
            <div className="gestures-grid">
              {gestureList.map(([key, gesture]) => (
                <div 
                  key={key} 
                  className={`gesture-card ${currentGestures?.includes(key) ? 'active' : ''}`}
                >
                  <span className="gesture-emoji">{gesture.emoji}</span>
                  <span className="gesture-name">{gesture.name}</span>
                  <span className="gesture-desc">{gesture.description}</span>
                </div>
              ))}
            </div>
            
            {/* Two-hand combos info */}
            <div className="info-card" style={{ marginTop: '1rem' }}>
              <h4>Two-Hand Combos</h4>
              <ul className="combo-list">
                <li><span className="combo-gesture">Fist + Fist</span> Big Explosion</li>
                <li><span className="combo-gesture">Open + Open</span> Portal Effect</li>
                <li><span className="combo-gesture">Peace + Peace</span> Double Wave</li>
                <li><span className="combo-gesture">Rock + Rock</span> Earthquake</li>
                <li><span className="combo-gesture">Heart + Heart</span> Heart Burst</li>
                <li><span className="combo-gesture">Thumbs Up x2</span> Celebration</li>
              </ul>
            </div>
          </div>
        )}
        
        {/* Customize Tab */}
        {activeTab === 'customize' && (
          <div className="tab-content">
            {editingGesture ? (
              <div className="gesture-editor">
                <div className="editor-header">
                  <button className="back-btn" onClick={() => setEditingGesture(null)}>
                    &larr; Back
                  </button>
                  <h3>
                    {GESTURES[editingGesture]?.emoji} {GESTURES[editingGesture]?.name}
                  </h3>
                </div>
                
                <div className="setting-group">
                  <label htmlFor="gesture-text">Display Text</label>
                  <input
                    id="gesture-text"
                    type="text"
                    value={gestureConfig[editingGesture]?.text || ''}
                    onChange={(e) => updateGestureConfig(editingGesture, { text: e.target.value })}
                    placeholder="Enter text..."
                    maxLength={15}
                  />
                </div>
                
                <div className="setting-group">
                  <label>Color Presets</label>
                  <div className="color-presets">
                    {Object.entries(COLOR_PRESETS).map(([name, colors]) => (
                      <button
                        key={name}
                        className="preset-btn"
                        onClick={() => applyColorPreset(editingGesture, name)}
                        title={name}
                        style={{
                          background: `linear-gradient(135deg, ${colors.join(', ')})`
                        }}
                      >
                        <span className="preset-name">{name}</span>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="setting-group">
                  <label>Current Colors</label>
                  <div className="color-preview">
                    {gestureConfig[editingGesture]?.colors?.map((color, idx) => (
                      <div 
                        key={idx} 
                        className="color-swatch"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
                
                <div className="editor-actions">
                  <button 
                    className="reset-btn"
                    onClick={() => resetGestureConfig(editingGesture)}
                  >
                    Reset to Default
                  </button>
                </div>
              </div>
            ) : (
              <>
                <p className="customize-hint">Tap a gesture to customize its text and colors</p>
                <div className="customize-grid">
                  {gestureList.map(([key, gesture]) => (
                    <button
                      key={key}
                      className="customize-card"
                      onClick={() => setEditingGesture(key)}
                    >
                      <span className="gesture-emoji">{gesture.emoji}</span>
                      <span className="gesture-text">{gestureConfig[key]?.text || key}</span>
                      <div className="gesture-colors">
                        {gestureConfig[key]?.colors?.slice(0, 3).map((c, i) => (
                          <span key={i} className="color-dot" style={{ backgroundColor: c }} />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
                <button 
                  className="reset-all-btn"
                  onClick={resetAllGestureConfigs}
                >
                  Reset All to Defaults
                </button>
              </>
            )}
          </div>
        )}
        
        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="tab-content">
            <div className="setting-group">
              <label htmlFor="fingerText">
                <span className="label-icon-text">[T]</span>
                Finger Text
              </label>
              <input
                id="fingerText"
                type="text"
                value={fingerText}
                onChange={(e) => setFingerText(e.target.value)}
                placeholder="Enter text to display..."
                maxLength={20}
              />
              <span className="input-hint">Point with index finger to show</span>
            </div>
            
            <div className="setting-group">
              <label htmlFor="effect-intensity">
                <span className="label-icon-text">[*]</span>
                Effect Intensity
              </label>
              <input
                id="effect-intensity"
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={effectIntensity}
                onChange={(e) => setEffectIntensity(parseFloat(e.target.value))}
              />
              <span className="input-hint">{(effectIntensity * 100).toFixed(0)}%</span>
            </div>
            
            <div className="setting-group">
              <label className="toggle-label">
                <span className="label-icon-text">[F]</span>
                Freeze Time (Left Peace)
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={freezeTimeEnabled}
                    onChange={(e) => setFreezeTimeEnabled(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </label>
            </div>
            
            <div className="setting-group">
              <label className="toggle-label">
                <span className="label-icon-text">[D]</span>
                Debug Mode
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={showDebug}
                    onChange={(e) => setShowDebug(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </label>
            </div>

            <div className="setting-group">
              <label className="toggle-label">
                <span className="label-icon-text">[C]</span>
                Camera Feed
                <div className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={showCamera}
                    onChange={(e) => setShowCamera(e.target.checked)}
                  />
                  <span className="toggle-slider"></span>
                </div>
              </label>
            </div>
            
            <div className="info-card">
              <h4>Quick Tips</h4>
              <ul>
                <li>Use both hands for special combo effects</li>
                <li>Hold gestures steady for best detection</li>
                <li>Good lighting improves tracking</li>
                {freezeTimeEnabled && <li>Left hand peace sign freezes time</li>}
              </ul>
            </div>
          </div>
        )}
      </div>
      
      {/* Current Gesture Display */}
      {hands?.length > 0 && (
        <div className="gesture-display">
          {hands.map((hand, i) => (
            <div key={i} className="current-gesture">
              <span className="gesture-hand">{hand.handedness}</span>
              <span className="gesture-big-emoji">{hand.gestureInfo?.emoji}</span>
              <span className="gesture-action">
                {gestureConfig[hand.gesture]?.text || hand.gestureInfo?.name}
              </span>
            </div>
          ))}
          
          {/* Two-hand combo indicator */}
          {twoHandComboInfo && (
            <div className="combo-indicator">
              <span className="combo-label">COMBINED TEXT</span>
              <span className="combo-name">{twoHandComboInfo.combinedText}</span>
            </div>
          )}
        </div>
      )}
      
      {/* Debug Panel */}
      {showDebug && (
        <div className="debug-panel">
          <div className="debug-header">
            <span className="debug-icon-text">[#]</span>
            Debug Info
          </div>
          <div className="debug-content">
            <div className="debug-row">
              <span>Hands</span>
              <span className="debug-value">{hands?.length || 0}</span>
            </div>
            <div className="debug-row">
              <span>Frozen</span>
              <span className={`debug-value ${isFrozen ? 'highlight' : ''}`}>
                {isFrozen ? 'Yes' : 'No'}
              </span>
            </div>
            <div className="debug-row">
              <span>Combo</span>
              <span className="debug-value">{twoHandComboInfo?.gestures || 'None'}</span>
            </div>
            {twoHandComboInfo && (
              <div className="debug-row">
                <span>Text</span>
                <span className="debug-value" style={{ fontSize: '0.65rem' }}>
                  {twoHandComboInfo.combinedText}
                </span>
              </div>
            )}
            {hands?.map((hand, i) => (
              <div key={i} className="debug-hand">
                <div className="debug-hand-title">
                  {hand.handedness} Hand
                </div>
                <div className="debug-row">
                  <span>Gesture</span>
                  <span className="debug-value">{hand.gesture}</span>
                </div>
                <div className="debug-row">
                  <span>Fingers</span>
                  <span className="debug-value">{hand.fingersUp?.count || 0}/5</span>
                </div>
                <div className="debug-fingers">
                  {['thumb', 'index', 'middle', 'ring', 'pinky'].map(f => (
                    <span 
                      key={f} 
                      className={`finger-dot ${hand.fingersUp?.[f] ? 'up' : ''}`}
                      title={f}
                    ></span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Camera Preview */}
      <div
        ref={cameraContainerRef}
        className={`camera-preview ${showCamera ? 'visible' : ''}`}
        style={{
          position: 'fixed',
          bottom: '24px',
          left: '24px',
          width: '240px',
          aspectRatio: '16/9',
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid var(--exp-accent)',
          borderRadius: '4px',
          overflow: 'hidden',
          zIndex: 40,
          opacity: showCamera ? 1 : 0,
          pointerEvents: 'none',
          transition: 'opacity 0.3s ease'
        }}
      />
    </>
  )
}
