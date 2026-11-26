import { useEffect, useRef, useState } from 'react'

/**
 * Counts the shown number from `start` (default: no animation) up to `target`,
 * and animates again whenever `target` changes.
 */
export function useCountUp(target: number, { start = target, duration = 700, delay = 0 } = {}) {
  const [shown, setShown] = useState(start)
  const from = useRef(start)
  useEffect(() => {
    const begin = from.current
    if (begin === target) return
    const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : duration
    let raf = 0
    let t0 = 0
    const tick = (now: number) => {
      if (!t0) t0 = now
      const k = ms ? Math.min(1, (now - t0) / ms) : 1
      const v = Math.round(begin + (target - begin) * (1 - (1 - k) ** 3))
      from.current = v
      setShown(v)
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    const wait = window.setTimeout(() => (raf = requestAnimationFrame(tick)), ms ? delay : 0)
    return () => {
      window.clearTimeout(wait)
      cancelAnimationFrame(raf)
    }
  }, [target, duration, delay])
  return shown
}
