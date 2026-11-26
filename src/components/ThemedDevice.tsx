import { useEffect, useRef, useState, type ReactNode } from 'react'
import { settingsOf, useProfile } from './Profile'
import { themeById, themeFor } from './themes'
import ScrollBar from './ScrollBar'
import ThemeLayer from './ThemeLayer'
import { SCENE_FONT } from './ThemeScenes'

/**
 * The phone frame, wearing the applied theme: the theme's colour tokens are set on it,
 * so every screen inside picks them up. Switching themes plays a colour wash over the app.
 */
export default function ThemedDevice({ children }: { children: ReactNode }) {
  const { profile } = useProfile()
  const item = themeById(profile.theme)
  const theme = item ? themeFor(item) : null
  const ref = useRef<HTMLDivElement>(null)
  const calm = settingsOf(profile).reduceMotion
  const first = useRef(true)
  const [wash, setWash] = useState<{ n: number; box: { top: number; left: number; width: number; height: number } } | null>(null)

  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const r = ref.current?.getBoundingClientRect()
    if (!r || calm || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Cover just the visible part of the app (the phone frame on desktop).
    const top = Math.max(0, r.top)
    const bottom = Math.min(window.innerHeight, r.bottom)
    setWash((w) => ({ n: (w?.n ?? 0) + 1, box: { top, left: r.left, width: r.width, height: bottom - top } }))
    const t = window.setTimeout(() => setWash(null), 900)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.theme])

  // Each kind of theme has its own heading font, loaded from Google Fonts the first time it's used.
  const scene = item?.art.kind === 'theme' ? item.art.symbol : undefined
  const font = scene ? SCENE_FONT[scene] : undefined
  useEffect(() => {
    if (!font) return
    const id = `tfont-${font.css}`
    if (document.getElementById(id)) return
    const link = document.createElement('link')
    link.id = id
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${font.css}&display=swap`
    document.head.appendChild(link)
  }, [font])

  // The strip behind the phone's status bar (and home bar) shows the page itself, so give it the theme's background.
  useEffect(() => {
    const bg = ref.current ? getComputedStyle(ref.current).backgroundColor : ''
    document.documentElement.style.backgroundColor = bg
    document.body.style.backgroundColor = bg
  }, [profile.theme])

  // Show the status-bar band once the page has scrolled (so content never slides under the notch).
  useEffect(() => {
    const on = () => document.documentElement.classList.toggle('is-scrolled', window.scrollY > 4 || (ref.current?.scrollTop ?? 0) > 4)
    on()
    window.addEventListener('scroll', on, { passive: true })
    const el = ref.current
    el?.addEventListener('scroll', on, { passive: true })
    return () => {
      window.removeEventListener('scroll', on)
      el?.removeEventListener('scroll', on)
    }
  }, [])

  return (
    <div ref={ref} data-scene={scene} className={`device ${theme ? 'is-themed' : ''} ${theme?.dark ? 'theme-dark' : ''} ${calm ? 'reduce-motion' : ''} text-${settingsOf(profile).textSize}`} style={font ? { ...theme?.vars, '--tfont': `'${font.family}'` } : theme?.vars} data-theme={item?.id ?? 'default'}>
      {item?.art.kind === 'theme' && <ThemeLayer key={item.id} art={item.art} device={ref} dark={!!theme?.dark} />}
      {children}
      {wash && <span key={wash.n} className="theme-wash" style={wash.box} aria-hidden="true" />}
      <span className="safe-band" aria-hidden="true" />
      <ScrollBar device={ref} />
    </div>
  )
}
