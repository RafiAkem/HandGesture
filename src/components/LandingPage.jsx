import { useState, useEffect, useRef } from 'react'

const FEATURES = [
  {
    number: '01',
    title: 'Real-time Tracking',
    desc: 'MediaPipe-powered hand detection with sub-100ms latency. GPU-accelerated for smooth 60fps performance.'
  },
  {
    number: '02', 
    title: '15 Gesture Library',
    desc: 'From peace signs to rock hands. Each gesture triggers unique particle formations and effects.'
  },
  {
    number: '03',
    title: 'Dual Hand Combos',
    desc: 'Combine gestures from both hands. Unlock special effects and text combinations.'
  },
  {
    number: '04',
    title: 'Full Customization',
    desc: 'Change text, colors, and effects for each gesture. Make it yours.'
  }
]

const GESTURES_PREVIEW = [
  { name: 'Peace', symbol: 'V' },
  { name: 'Fist', symbol: 'O' },
  { name: 'Open', symbol: 'W' },
  { name: 'Point', symbol: '/' },
  { name: 'Rock', symbol: 'X' },
  { name: 'Love', symbol: 'L' },
]

export default function LandingPage({ onEnter }) {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)
  const [loadProgress, setLoadProgress] = useState(0)
  const [isReady, setIsReady] = useState(false)
  const heroRef = useRef(null)

  useEffect(() => {
    // Simulate loading for dramatic effect
    const duration = 1500
    const interval = 20
    let elapsed = 0
    
    const timer = setInterval(() => {
      elapsed += interval
      const progress = Math.min(100, (elapsed / duration) * 100)
      setLoadProgress(progress)
      
      if (progress >= 100) {
        clearInterval(timer)
        setTimeout(() => setIsReady(true), 200)
      }
    }, interval)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect()
        setMousePos({
          x: (e.clientX - rect.left) / rect.width,
          y: (e.clientY - rect.top) / rect.height
        })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <div className="landing">
      {/* Grain overlay */}
      <div className="landing-grain" />
      
      {/* Navigation */}
      <nav className="landing-nav">
        <div className="nav-logo">
          <span className="logo-bracket">[</span>
          <span className="logo-text">GP</span>
          <span className="logo-bracket">]</span>
        </div>
        <div className="nav-links">
          <a href="#features" className="nav-link">Features</a>
          <a href="#gestures" className="nav-link">Gestures</a>
          <a href="https://github.com" className="nav-link nav-link--muted" target="_blank" rel="noopener noreferrer">Source</a>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero" ref={heroRef}>
        <div className="hero-content">
          {/* Left column - Main headline */}
          <div className="hero-left">
            <div className="hero-label">
              <span className="label-line" />
              <span>Interactive Experience</span>
            </div>
            
            <h1 className="hero-title">
              <span className="title-line title-line--1">Gesture</span>
              <span className="title-line title-line--2">
                <span className="title-outline">Particle</span>
              </span>
              <span className="title-line title-line--3">System</span>
            </h1>

            <p className="hero-desc">
              Control 3000 particles with your hands. 
              No devices. No controllers. Just gestures.
            </p>
          </div>

          {/* Right column - Visual element */}
          <div className="hero-right">
            <div 
              className="hero-visual"
              style={{
                '--mouse-x': mousePos.x,
                '--mouse-y': mousePos.y
              }}
            >
              <div className="visual-ring visual-ring--1" />
              <div className="visual-ring visual-ring--2" />
              <div className="visual-ring visual-ring--3" />
              <div className="visual-core">
                <span className="core-text">3K</span>
                <span className="core-label">particles</span>
              </div>
            </div>
            
            <div className="hero-stats">
              <div className="stat">
                <span className="stat-value">15</span>
                <span className="stat-label">Gestures</span>
              </div>
              <div className="stat">
                <span className="stat-value">60</span>
                <span className="stat-label">FPS</span>
              </div>
              <div className="stat">
                <span className="stat-value">&lt;100</span>
                <span className="stat-label">ms latency</span>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="hero-cta">
          <button 
            className={`cta-button ${isReady ? 'ready' : ''}`}
            onClick={onEnter}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            disabled={!isReady}
          >
            <span className="cta-bg" />
            <span className="cta-text">
              {isReady ? 'Launch Experience' : `Loading ${Math.round(loadProgress)}%`}
            </span>
            <span className="cta-arrow">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
          </button>
          <p className="cta-hint">Requires camera access</p>
        </div>

        {/* Scroll indicator */}
        <div className="scroll-indicator">
          <div className="scroll-line" />
          <span>Scroll</span>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features" id="features">
        <div className="features-header">
          <span className="section-number">001</span>
          <h2 className="section-title">Capabilities</h2>
        </div>

        <div className="features-grid">
          {FEATURES.map((feature, i) => (
            <article className="feature-card" key={i}>
              <span className="feature-number">{feature.number}</span>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-desc">{feature.desc}</p>
              <div className="feature-line" />
            </article>
          ))}
        </div>
      </section>

      {/* Gestures Preview */}
      <section className="landing-gestures" id="gestures">
        <div className="gestures-header">
          <span className="section-number">002</span>
          <h2 className="section-title">Gesture Library</h2>
        </div>

        <div className="gestures-showcase">
          {GESTURES_PREVIEW.map((gesture, i) => (
            <div className="gesture-item" key={i}>
              <span className="gesture-symbol">{gesture.symbol}</span>
              <span className="gesture-name">{gesture.name}</span>
            </div>
          ))}
          <div className="gesture-item gesture-item--more">
            <span className="gesture-symbol">+9</span>
            <span className="gesture-name">More</span>
          </div>
        </div>

        <p className="gestures-note">
          Each gesture transforms particles into unique formations. 
          Combine both hands for special effects.
        </p>
      </section>

      {/* Tech Stack */}
      <section className="landing-tech">
        <div className="tech-label">Built with</div>
        <div className="tech-stack">
          <span className="tech-item">React</span>
          <span className="tech-separator">/</span>
          <span className="tech-item">Three.js</span>
          <span className="tech-separator">/</span>
          <span className="tech-item">MediaPipe</span>
          <span className="tech-separator">/</span>
          <span className="tech-item">WebGL</span>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="landing-footer">
        <div className="footer-content">
          <h2 className="footer-title">Ready?</h2>
          <button className="footer-cta" onClick={onEnter} disabled={!isReady}>
            <span>Start</span>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
        <div className="footer-bottom">
          <span className="footer-year">2025</span>
          <span className="footer-divider">/</span>
          <span className="footer-credit">Gesture Particles</span>
          <span className="footer-divider">/</span>
          <span className="footer-author">by <strong>RafiAkem</strong></span>
        </div>
      </section>
    </div>
  )
}
