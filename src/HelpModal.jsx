import React from 'react'
import styles from './HelpModal.module.css'

const sections = [
  {
    emoji: '🎨',
    title: 'What is this?',
    body: 'This is an OKLCH color picker — a tool for choosing and converting colors used in web design and CSS. You pick a color by moving sliders, then copy the result in any format you need (hex, rgb, oklch, hsl).',
  },
  {
    emoji: '🔤',
    title: 'What does OKLCH mean?',
    body: (
      <>
        It stands for <strong>L</strong>ightness, <strong>C</strong>hroma, <strong>H</strong>ue — three things that describe a color the way humans actually perceive it:
        <ul>
          <li><strong>Lightness (L)</strong> — how bright the color is. 0 = pure black, 1 = pure white.</li>
          <li><strong>Chroma (C)</strong> — how vivid or saturated. 0 = grey, higher = more colorful.</li>
          <li><strong>Hue (H)</strong> — which color on the rainbow. 0° = red → 120° = green → 240° = blue → 360° = red again.</li>
          <li><strong>Alpha (A)</strong> — transparency. 1 = fully opaque, 0 = invisible.</li>
        </ul>
        The "OK" part means it's perceptually uniform — if you set two colors to the same L value, they'll look equally bright to your eye. That's not true with older formats like RGB or HSL.
      </>
    ),
  },
  {
    emoji: '📺',
    title: 'What is a "gamut" and why does the warning appear?',
    body: (
      <>
        A <strong>gamut</strong> is the range of colors a screen can actually display. Regular monitors use the <strong>sRGB</strong> gamut — about 35% of all colors a human eye can see. Newer Apple and Samsung screens support <strong>Display P3</strong>, which is ~45%.
        <br /><br />
        OKLCH can describe colors <em>outside</em> sRGB — colors that exist in real life but that a normal monitor can't reproduce. When you pick such a color, a warning appears. The sRGB preview shows what it looks like when the browser clamps the values to fit — the hue may shift slightly.
        <br /><br />
        If you're coding for the web and only need to support regular screens, stick to colors where the warning is not showing.
      </>
    ),
  },
  {
    emoji: '💡',
    title: 'Why use OKLCH instead of hex or rgb?',
    body: (
      <>
        <strong>Hex and RGB</strong> describe colors in terms of screen hardware, not human perception. If you want to create a palette of 5 colors with the same perceived brightness, it's very hard to do in RGB.
        <br /><br />
        With OKLCH, you just <strong>fix L and vary H</strong> — and all colors will look equally bright. This is why OKLCH is becoming popular for design systems and CSS custom properties.
        <br /><br />
        Modern browsers support <code>oklch()</code> directly in CSS — you don't need to convert to hex anymore.
      </>
    ),
  },
  {
    emoji: '⌨️',
    title: 'How to use this tool',
    body: (
      <ol>
        <li>Move the sliders to pick a color — the big preview updates live.</li>
        <li>Or paste any color (hex, rgb, hsl, oklch) into any text field — the sliders will update automatically.</li>
        <li>Click the copy icon next to a format to copy it to clipboard.</li>
        <li>Use the <strong>P3 / Wide gamut</strong> tab to see how your color looks on a wide-gamut screen, and <strong>sRGB fallback</strong> to see what regular monitors display.</li>
        <li>The URL updates automatically — share it with anyone to show them the exact color.</li>
      </ol>
    ),
  },
]

export default function HelpModal({ onClose }) {
  // Close on Escape
  React.useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className={styles.backdrop} onClick={onClose} role="dialog" aria-modal="true" aria-label="Help">
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>How to use OKLCH Color Picker</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close help">✕</button>
        </div>
        <div className={styles.body}>
          {sections.map((s, i) => (
            <section key={i} className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={styles.sectionEmoji}>{s.emoji}</span>
                {s.title}
              </h3>
              <div className={styles.sectionBody}>{s.body}</div>
            </section>
          ))}
        </div>
        <div className={styles.modalFooter}>
          <button className={styles.footerBtn} onClick={onClose}>Got it, close</button>
        </div>
      </div>
    </div>
  )
}
