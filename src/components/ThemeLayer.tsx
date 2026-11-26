import { useEffect, useState, type CSSProperties, type RefObject } from 'react'
import ThemeScene from './ThemeScenes'
import type { ThemeArtSpec } from './shopData'

/*
 * The applied theme's living background: its sky, plus a scene that's different for each
 * kind of theme (see ThemeScenes). Purely decorative.
 */

export default function ThemeLayer({ art, device, dark }: { art: ThemeArtSpec; device: RefObject<HTMLDivElement | null>; dark: boolean }) {
  // Cover the visible part of the app (the phone frame on desktop), like the scrollbar does.
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null)
  useEffect(() => {
    const measure = () => {
      const r = device.current?.getBoundingClientRect()
      if (!r) return
      const top = Math.max(0, r.top)
      setBox({ top, left: r.left, width: r.width, height: Math.min(window.innerHeight, r.bottom) - top })
    }
    measure()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, { passive: true })
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure)
    }
  }, [device])
  if (!box) return null

  return (
    <div className={`tlayer tlayer--${art.symbol} ${dark ? 'is-dark' : ''}`} style={box} aria-hidden="true">
      <div className="tlayer__sky" style={{ '--sky': art.sky, '--glow': art.glow, '--hill': art.hill1 } as CSSProperties} />
      <ThemeScene art={art} dark={dark} />
    </div>
  )
}
