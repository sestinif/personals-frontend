import { useEffect, useRef, useState } from 'react'
import { eur } from '../lib/expenses'

// Counts a number up to its target when it first appears. After that it changes at once:
// going from month to month, or back from a save, it no longer restarts from zero.
// Starts from the target when motion is reduced or the tab is hidden (requestAnimationFrame
// is paused there), and a timer guarantees it always lands on the exact value.
export function useCountUp(target, ms = 700) {
  const [value, setValue] = useState(target)
  const counted = useRef(false)

  useEffect(() => {
    if (counted.current) { setValue(target); return }
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || document.hidden || !Number.isFinite(target)) { counted.current = true; setValue(target); return }

    let raf
    const start = performance.now()
    const tick = (now) => {
      const t = Math.min(1, (now - start) / ms)
      const eased = 1 - Math.pow(1 - t, 4)
      setValue(target * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
      else counted.current = true
    }
    setValue(0)
    raf = requestAnimationFrame(tick)
    const done = setTimeout(() => { counted.current = true; setValue(target) }, ms + 150)
    return () => { cancelAnimationFrame(raf); clearTimeout(done) }
  }, [target, ms])

  return value
}

// The counted figure, laid out as a hero: currency and cents in grey, set high.
// Only the presentation of eur()'s string changes; if it ever has another shape it is shown whole.
export function HeroEur({ value, className = '' }) {
  const text = eur(useCountUp(value))
  const m = /^(-?)(€)(.*?)(\.\d+)?$/.exec(text)
  if (!m) return <span className={`font-number hero-amount ${className}`}>{text}</span>
  return (
    <span className={`font-number hero-amount ${className}`}>
      {m[1]}<span className="hero-dim hero-cur">{m[2]}</span>{m[3]}{m[4] && <span className="hero-dim hero-dec">{m[4]}</span>}
    </span>
  )
}
