import React, { useState, useEffect, useRef } from 'react'
import { parseCssColor } from './colorUtils'
import styles from './ColorInput.module.css'

const CopyIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
)
const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

export default function ColorInput({ label, value, onParsed }) {
  const [local, setLocal] = useState(value)
  const [invalid, setInvalid] = useState(false)
  const [copied, setCopied] = useState(false)
  const focused = useRef(false)

  useEffect(() => {
    if (!focused.current) setLocal(value)
  }, [value])

  function handleChange(e) {
    const str = e.target.value
    setLocal(str)
    const parsed = parseCssColor(str)
    if (parsed) { setInvalid(false); onParsed(parsed) }
    else setInvalid(str.length > 3)
  }

  function handleBlur() {
    focused.current = false
    setInvalid(false)
    setLocal(value)
  }

  function copy() {
    navigator.clipboard.writeText(value).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }

  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <span className={styles.label}>{label}</span>
        <button className={`${styles.copyBtn} ${copied ? styles.success : ''}`} onClick={copy} title={`Copy ${label}`}>
          {copied ? <CheckIcon /> : <CopyIcon />}
        </button>
      </div>
      <input
        className={`${styles.input} ${invalid ? styles.invalid : ''}`}
        value={local}
        onChange={handleChange}
        onFocus={() => { focused.current = true }}
        onBlur={handleBlur}
        onKeyDown={e => { if (e.key === 'Escape') { setLocal(value); setInvalid(false); e.target.blur() } }}
        spellCheck={false}
        aria-label={label}
      />
    </div>
  )
}
