import React, { useState, useRef, useMemo } from 'react'
import { buildSliderGradient, OKLCH_LIMITS } from './colorUtils'
import styles from './OklchSlider.module.css'

const FULL_LABELS = { l: 'Lightness', c: 'Chroma', h: 'Hue', a: 'Alpha' }
const KEYS = { l: 'L', c: 'C', h: 'H', a: 'A' }

// How many decimal places to show/accept in the number input
const DECIMALS = { l: 3, c: 3, h: 1, a: 2 }

export default function OklchSlider({ channel, state, onChange }) {
  const limits = OKLCH_LIMITS[channel]

  // useMemo: only recalculate gradient when the relevant state values change
  const gradient = useMemo(
    () => buildSliderGradient(channel, state),
    // gradient for L/C/H tracks depends on all 4 channels (other channels set context)
    // gradient for A track also depends on all channels (color changes affect alpha preview)
    [channel, state.l, state.c, state.h, state.a]
  )

  // Local state for the number input — lets user type freely without clamping mid-edit
  const [numLocal, setNumLocal] = useState(null) // null = not editing
  const numFocused = useRef(false)

  function handleNumFocus() {
    numFocused.current = true
    setNumLocal(state[channel].toFixed(DECIMALS[channel]))
  }

  function handleNumChange(e) {
    setNumLocal(e.target.value)
    const parsed = parseFloat(e.target.value)
    if (!isNaN(parsed)) {
      const clamped = Math.max(limits.min, Math.min(limits.max, parsed))
      onChange(channel, clamped)
    }
  }

  function handleNumBlur() {
    numFocused.current = false
    setNumLocal(null)
    // Re-clamp on blur in case user typed out-of-range
    const parsed = parseFloat(numLocal)
    if (!isNaN(parsed)) {
      onChange(channel, Math.max(limits.min, Math.min(limits.max, parsed)))
    }
  }

  function handleNumKeyDown(e) {
    if (e.key === 'Enter') e.target.blur()
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      onChange(channel, Math.min(limits.max, parseFloat((state[channel] + limits.step).toFixed(DECIMALS[channel] + 1))))
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      onChange(channel, Math.max(limits.min, parseFloat((state[channel] - limits.step).toFixed(DECIMALS[channel] + 1))))
    }
  }

  const displayVal = numLocal !== null
    ? numLocal
    : state[channel].toFixed(DECIMALS[channel])

  return (
    <div className={styles.row}>
      <span className={styles.label}>{FULL_LABELS[channel]}</span>
      <div className={styles.trackWrap}>
        {channel === 'a' && <div className={styles.checker} />}
        <div className={styles.trackBg} style={{ background: gradient }} />
        <input
          type="range"
          className={styles.slider}
          min={limits.min}
          max={limits.max}
          step={limits.step}
          value={state[channel]}
          onChange={e => onChange(channel, parseFloat(e.target.value))}
          aria-label={FULL_LABELS[channel]}
        />
      </div>
      <div className={styles.numWrap}>
        <span className={styles.key}>{KEYS[channel]}</span>
        <input
          type="number"
          className={styles.numInput}
          value={displayVal}
          min={limits.min}
          max={limits.max}
          step={limits.step}
          onFocus={handleNumFocus}
          onChange={handleNumChange}
          onBlur={handleNumBlur}
          onKeyDown={handleNumKeyDown}
          aria-label={`${FULL_LABELS[channel]} value`}
        />
      </div>
    </div>
  )
}
