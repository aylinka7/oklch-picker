import React, { useState, useEffect, useCallback, useRef } from 'react'
import OklchSlider from './OklchSlider'
import ColorInput from './ColorInput'
import HelpModal from './HelpModal'
import {
  stateToOklch, isInSrgbGamut, oklchToRgb255,
  formatOklchString, formatRgbString, formatHexString, formatHslString,
  stateToHash, hashToState,
} from './colorUtils'
import styles from './App.module.css'

const DEFAULT_STATE = { l: 0.65, c: 0.21, h: 180, a: 1 }

function readStateFromUrl() {
  return hashToState(window.location.hash) ?? DEFAULT_STATE
}

export default function App() {
  const [state, setState]               = useState(readStateFromUrl)
  const [activePreview, setActivePreview] = useState('widegamut')
  const [showHelp, setShowHelp]         = useState(false)
  const [shareCopied, setShareCopied]   = useState(false)
  const skipHash = useRef(false)

  const oklchColor  = stateToOklch(state)
  const inGamut     = isInSrgbGamut(oklchColor)
  const rgb255      = oklchToRgb255(oklchColor)
  const oklchStr    = formatOklchString(state)
  const rgbStr      = formatRgbString(rgb255, state.a)
  const hexStr      = formatHexString(rgb255)
  const hslStr      = formatHslString(oklchColor, state.a)

  const srgbBg      = rgb255
    ? `rgba(${rgb255.r},${rgb255.g},${rgb255.b},${state.a})`
    : 'transparent'
  const wideGamutBg = oklchStr
  const previewBg   = activePreview === 'srgb' ? srgbBg : wideGamutBg

  useEffect(() => { if (inGamut) setActivePreview('widegamut') }, [inGamut])

  useEffect(() => {
    if (skipHash.current) { skipHash.current = false; return }
    const hash = '#' + stateToHash(state)
    if (window.location.hash !== hash) window.history.replaceState(null, '', hash)
  }, [state])

  useEffect(() => {
    function onHash() {
      const s = hashToState(window.location.hash)
      if (s) { skipHash.current = true; setState(s) }
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const handleSlider = useCallback((ch, v) => setState(prev => ({ ...prev, [ch]: v })), [])
  const handleParsed = useCallback(s => setState(s), [])

  function copyShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 1800)
    })
  }

  return (
    <div className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <span className={styles.headerTitle}>OKLCH</span>
        <span className={styles.headerSub}>Color Picker</span>
        <div className={styles.headerSpacer} />
        <button
          className={styles.helpBtn}
          onClick={() => setShowHelp(true)}
          aria-label="Open help and instructions"
        >
          <span className={styles.helpBtnIcon}>?</span>
          <span className={styles.helpBtnLabel}>How it works</span>
        </button>
      </header>

      {/* ── Help modal ── */}
      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

      {/* ── Preview section (sticky on mobile) ── */}
      <div className={styles.previewSection}>
        <div className={styles.previewTabs}>
          <button
            className={`${styles.tab} ${activePreview === 'widegamut' ? styles.tabActive : ''}`}
            onClick={() => setActivePreview('widegamut')}
          >
            P3 / Wide gamut
          </button>
          <button
            className={`${styles.tab} ${activePreview === 'srgb' ? styles.tabActive : ''} ${!inGamut && activePreview !== 'srgb' ? styles.tabWarn : ''}`}
            onClick={() => setActivePreview('srgb')}
          >
            sRGB fallback
            {!inGamut && <span className={styles.warnDot} aria-hidden="true" />}
          </button>
        </div>

        <div className={styles.previewWrap}>
          <div className={styles.checker} />
          <div className={styles.previewFill} style={{ background: previewBg }} />

          {!inGamut && activePreview === 'widegamut' && (
            <div className={styles.gamutNotice}>
              <span className={styles.gamutNoticeIcon}>◈</span>
              <span>
                Out of sRGB —{' '}
                <button className={styles.inlineBtn} onClick={() => setActivePreview('srgb')}>
                  see sRGB fallback
                </button>
              </span>
            </div>
          )}
          {!inGamut && activePreview === 'srgb' && (
            <div className={styles.clampedBadge}>Clamped · hue may shift</div>
          )}
          {inGamut && (
            <div className={styles.inGamutBadge}>✓ In sRGB gamut</div>
          )}
        </div>
      </div>

      {/* ── Main content ── */}
      <div className={styles.content}>
        <div className={styles.leftPanel}>
          <div className={styles.panelTitle}>Color formats</div>
          <ColorInput label="oklch"    value={oklchStr} onParsed={handleParsed} />
          <ColorInput label="hex"      value={hexStr}   onParsed={handleParsed} />
          <ColorInput label="rgb/rgba" value={rgbStr}   onParsed={handleParsed} />
          <ColorInput label="hsl"      value={hslStr}   onParsed={handleParsed} />
        </div>

        <div className={styles.rightPanel}>
          <div className={styles.panelTitle}>Channels</div>
          {['l','c','h','a'].map(ch => (
            <OklchSlider key={ch} channel={ch} state={state} onChange={handleSlider} />
          ))}
        </div>
      </div>

      {/* ── Share row ── */}
      <div className={styles.shareRow}>
        <span className={styles.shareUrl}>
          <span className={styles.shareHost}>{window.location.host}</span>
          <span className={styles.shareHash}>#{stateToHash(state)}</span>
        </span>
        <button className={styles.shareBtn} onClick={copyShare}>
          {shareCopied ? '✓ Copied!' : 'Copy link'}
        </button>
      </div>
    </div>
  )
}
