import { useEffect, useRef, useState } from 'react'

/**
 * Sprout's own overlay scrollbar: a thin thumb on the right edge of the app that fades in
 * while you scroll and fades out shortly after you stop (it stays while you hover or drag it).
 * Only on pages taller than the screen. The thumb can be dragged.
 * The app scrolls inside the phone frame on desktop, and the page itself on phones.
 */
export default function ScrollBar({ device }: { device: React.RefObject<HTMLDivElement | null> }) {
  const [geo, setGeo] = useState<{ top: number; left: number; height: number; thumb: number; at: number } | null>(null)
  const drag = useRef<{ y: number; start: number } | null>(null)
  const [shown, setShown] = useState(false)
  const [held, setHeld] = useState(false) // hovered or being dragged
  const hide = useRef<number | undefined>(undefined)

  const scroller = () => {
    const d = device.current
    if (d && getComputedStyle(d).overflowY === 'auto') return d
    return document.scrollingElement as HTMLElement
  }

  useEffect(() => {
    let raf = 0
    const measure = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const d = device.current
        const s = scroller()
        if (!d || !s) return
        const view = s === d ? d.clientHeight : window.innerHeight
        if (s.scrollHeight <= view + 2) return setGeo(null)
        // Keep the bar inside the content: below the pinned top bar and above the tab bar,
        // with some room at both ends (the phone frame has rounded corners on desktop).
        const r = d.getBoundingClientRect()
        const head = d.querySelector('.home__top')?.getBoundingClientRect()
        const tabs = d.querySelector('.tabbar')?.getBoundingClientRect()
        const top = Math.max(Math.max(r.top, 0) + 32, head ? head.bottom + 10 : 0)
        const bottom = tabs ? tabs.top - 12 : Math.min(r.bottom, window.innerHeight) - 32
        const height = Math.max(60, bottom - top)
        // A short, minimal thumb: shows where you are without taking up the whole edge.
        const thumb = Math.min(height * 0.35, Math.max(28, (view / s.scrollHeight) * height))
        const at = (s.scrollTop / (s.scrollHeight - view)) * (height - thumb)
        setGeo({ top, left: r.right - 9, height, thumb, at })
      })
    }
    // Scrolling shows the bar; it fades out again ~1 s after the scrolling stops.
    const onScroll = () => {
      measure()
      setShown(true)
      window.clearTimeout(hide.current)
      hide.current = window.setTimeout(() => setShown(false), 1100)
    }
    measure()
    const d = device.current
    d?.addEventListener('scroll', onScroll, { passive: true })
    // Screens slide in and cards pop open; check again once those animations settle.
    d?.addEventListener('animationend', measure, true)
    d?.addEventListener('transitionend', measure, true)
    const tick = window.setInterval(measure, 1000)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)
    // Pages change size as content loads and animates in, and when you switch screens.
    const ro = new ResizeObserver(measure)
    if (d) {
      ro.observe(d)
      Array.from(d.children).forEach((c) => ro.observe(c))
    }
    const mo = new MutationObserver(() => {
      if (d) Array.from(d.children).forEach((c) => ro.observe(c))
      measure()
    })
    if (d) mo.observe(d, { childList: true })
    return () => {
      cancelAnimationFrame(raf)
      d?.removeEventListener('scroll', onScroll)
      window.clearTimeout(hide.current)
      d?.removeEventListener('animationend', measure, true)
      d?.removeEventListener('transitionend', measure, true)
      window.clearInterval(tick)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      ro.disconnect()
      mo.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!geo) return null

  const onDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { y: e.clientY, start: scroller().scrollTop }
    setHeld(true)
  }
  const onMove = (e: React.PointerEvent) => {
    if (!drag.current) return
    const s = scroller()
    const view = s === device.current ? s.clientHeight : window.innerHeight
    const ratio = (s.scrollHeight - view) / (geo.height - geo.thumb)
    s.scrollTop = drag.current.start + (e.clientY - drag.current.y) * ratio
  }
  const onUp = () => {
    drag.current = null
    setHeld(false)
  }

  return (
    <div
      className={`sbar ${shown || held ? 'is-on' : ''} ${held ? 'is-held' : ''}`}
      style={{ top: geo.top, left: geo.left, height: geo.height }}
      onPointerEnter={() => shown && setHeld(true)}
      onPointerLeave={() => !drag.current && setHeld(false)}
      aria-hidden="true"
    >
      <div
        className="sbar__thumb"
        style={{ height: geo.thumb, transform: `translateY(${geo.at}px)` }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      />
    </div>
  )
}
