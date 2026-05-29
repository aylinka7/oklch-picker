import { oklch, rgb, hsl, displayable, parse } from 'culori'

export const OKLCH_LIMITS = {
  l: { min: 0, max: 1,   step: 0.001, decimals: 3 },
  c: { min: 0, max: 0.4, step: 0.001, decimals: 3 },
  h: { min: 0, max: 360, step: 0.1,   decimals: 1 },
  a: { min: 0, max: 1,   step: 0.001, decimals: 2 },
}

export function stateToOklch({ l, c, h, a }) {
  return { mode: 'oklch', l, c, h, alpha: a }
}

export function isInSrgbGamut(color) {
  try { return displayable(color) } catch { return false }
}

export function oklchToRgb255(color) {
  try {
    const s = rgb(color)
    if (!s) return null
    const clamp = v => Math.max(0, Math.min(1, v ?? 0))
    return {
      r: Math.round(clamp(s.r) * 255),
      g: Math.round(clamp(s.g) * 255),
      b: Math.round(clamp(s.b) * 255),
    }
  } catch { return null }
}

export function formatOklchString({ l, c, h, a }) {
  const L = l.toFixed(3), C = c.toFixed(3), H = h.toFixed(1)
  return a < 1 ? `oklch(${L} ${C} ${H} / ${a.toFixed(2)})` : `oklch(${L} ${C} ${H})`
}

export function formatRgbString(rgb255, a) {
  if (!rgb255) return '—'
  return a < 1
    ? `rgba(${rgb255.r}, ${rgb255.g}, ${rgb255.b}, ${a.toFixed(2)})`
    : `rgb(${rgb255.r}, ${rgb255.g}, ${rgb255.b})`
}

export function formatHexString(rgb255) {
  if (!rgb255) return '—'
  return '#' + [rgb255.r, rgb255.g, rgb255.b].map(v => v.toString(16).padStart(2, '0')).join('')
}

/** Use culori's hsl() — no manual math */
export function formatHslString(oklchColor, a) {
  try {
    const h = hsl(oklchColor)
    if (!h) return '—'
    const hh = isNaN(h.h) ? 0 : h.h
    const s = (h.s * 100).toFixed(2)
    const l = (h.l * 100).toFixed(2)
    return a < 1
      ? `hsla(${hh.toFixed(2)}, ${s}%, ${l}%, ${a.toFixed(2)})`
      : `hsl(${hh.toFixed(2)}, ${s}%, ${l}%)`
  } catch { return '—' }
}

export function parseCssColor(str) {
  if (!str || str.trim().length < 3) return null
  try {
    const parsed = parse(str.trim())
    if (!parsed) return null
    const asOklch = oklch(parsed)
    if (!asOklch || asOklch.l == null) return null
    return {
      l: Math.max(0, Math.min(1, asOklch.l)),
      c: Math.max(0, Math.min(0.4, asOklch.c ?? 0)),
      h: ((asOklch.h ?? 0) % 360 + 360) % 360,
      a: Math.max(0, Math.min(1, asOklch.alpha ?? 1)),
    }
  } catch { return null }
}

export function buildSliderGradient(channel, state, steps = 9) {
  const limits = OKLCH_LIMITS[channel]
  const stops = []
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const value = limits.min + t * (limits.max - limits.min)
    const c = stateToOklch({ ...state, [channel]: value })
    const s = rgb(c)
    const clamp = v => Math.max(0, Math.min(1, v ?? 0))
    const rr = Math.round(clamp(s?.r ?? 0) * 255)
    const gg = Math.round(clamp(s?.g ?? 0) * 255)
    const bb = Math.round(clamp(s?.b ?? 0) * 255)
    const aa = channel === 'a' ? value : state.a
    stops.push(`rgba(${rr},${gg},${bb},${aa}) ${(t * 100).toFixed(1)}%`)
  }
  return `linear-gradient(to right, ${stops.join(', ')})`
}

export function stateToHash({ l, c, h, a }) {
  return `${l.toFixed(3)},${c.toFixed(3)},${h.toFixed(1)},${a.toFixed(3)}`
}

export function hashToState(hash) {
  const raw = hash.replace('#', '').trim()
  if (!raw) return null
  const parts = raw.split(',').map(Number)
  if (parts.length < 3 || parts.some(isNaN)) return null
  return {
    l: Math.max(0, Math.min(1, parts[0])),
    c: Math.max(0, Math.min(0.4, parts[1])),
    h: ((parts[2] % 360) + 360) % 360,
    a: parts[3] != null ? Math.max(0, Math.min(1, parts[3])) : 1,
  }
}
