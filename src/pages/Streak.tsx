import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { displayName, useProfile } from '../components/Profile'
import ShareSheet from '../components/ShareSheet'

/*
 * Streak celebration, shown after the first finished break of the day.
 * Timeline: unlit grey flame → a spark flies in → the flame ignites and morphs
 * (stretches tall, settles, keeps flickering) → the number rolls over →
 * "day streak" → today fills in on the week row → message → Continue.
 * The flame is one path redrawn every frame, so its shape morphs smoothly.
 */

type Flame = { cx: number; tipX: number; tipY: number; hw: number; baseY: number }

const UNLIT: Flame = { cx: 100, tipX: 100, tipY: 54, hw: 38, baseY: 134 }
const BURST: Flame = { cx: 100, tipX: 100, tipY: -8, hw: 30, baseY: 136 }
const LIT_A: Flame = { cx: 100, tipX: 108, tipY: 24, hw: 45, baseY: 134 }
const LIT_B: Flame = { cx: 100, tipX: 93, tipY: 31, hw: 43, baseY: 134 }

// Timeline (ms)
const SPARK_AT = 450
const IGNITE_AT = 1000
const SETTLE_AT = 1260
const LIT_AT = 1700
const STEPS = { lit: IGNITE_AT + 120, label: 1650, week: 2050, today: 2450, message: 2850, button: 3200 }

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix = (a: Flame, b: Flame, t: number): Flame => ({
  cx: lerp(a.cx, b.cx, t),
  tipX: lerp(a.tipX, b.tipX, t),
  tipY: lerp(a.tipY, b.tipY, t),
  hw: lerp(a.hw, b.hw, t),
  baseY: lerp(a.baseY, b.baseY, t),
})
const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeOutBack = (t: number) => {
  const c = 1.9
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
}
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/** A flame outline: pointed tip, round bottom. Same structure for every shape, so any two can blend. */
function flamePath({ cx, tipX, tipY, hw, baseY }: Flame) {
  const h = baseY - tipY
  const sy = tipY + h * 0.56
  const n = (v: number) => v.toFixed(2)
  return [
    `M${n(tipX)} ${n(tipY)}`,
    `C${n(tipX + hw * 0.3)} ${n(tipY + h * 0.2)} ${n(cx + hw)} ${n(sy - h * 0.22)} ${n(cx + hw)} ${n(sy)}`,
    `C${n(cx + hw)} ${n(baseY - h * 0.16)} ${n(cx + hw * 0.56)} ${n(baseY)} ${n(cx)} ${n(baseY)}`,
    `C${n(cx - hw * 0.56)} ${n(baseY)} ${n(cx - hw)} ${n(baseY - h * 0.16)} ${n(cx - hw)} ${n(sy)}`,
    `C${n(cx - hw)} ${n(sy - h * 0.26)} ${n(tipX - hw * 0.5)} ${n(tipY + h * 0.28)} ${n(tipX)} ${n(tipY)}Z`,
  ].join('')
}

/** Inner flames sit lower and narrower inside the outer one. */
const inner = (f: Flame, height: number, width: number, lift: number): Flame => ({
  cx: f.cx,
  tipX: lerp(f.cx, f.tipX, 0.75),
  tipY: f.baseY - (f.baseY - f.tipY) * height,
  hw: f.hw * width,
  baseY: f.baseY - lift,
})

const DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

export default function Streak() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const from = (useLocation().state as { from?: number } | null)?.from
  const to = profile.streak.days
  const [sharing, setSharing] = useState(false)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const [today] = useState(() => new Date().getDay())
  const [t, setT] = useState(reduce ? 99_999 : 0) // only used to step the text in; the flame is drawn directly

  const svg = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (from == null) return
    const el = svg.current
    if (!el) return
    const q = (sel: string) => el.querySelector(sel) as SVGElement
    const outer = el.querySelectorAll<SVGPathElement>('.fl-outer')
    const mid = el.querySelectorAll<SVGPathElement>('.fl-mid')
    const core = el.querySelectorAll<SVGPathElement>('.fl-core')
    const lit = q('.fl-lit')
    const glow = q('.fl-glow')
    const spark = q('.fl-spark')
    const face = q('.fl-face')
    const leaf = q('.fl-leaf')
    const leafIn = q('.fl-leaf-in')
    const shadow = q('.fl-shadow')

    const draw = (f: Flame) => {
      const o = flamePath(f)
      const m = flamePath(inner(f, 0.7, 0.66, 3))
      const c = flamePath(inner(f, 0.42, 0.38, 6))
      outer.forEach((p) => p.setAttribute('d', o))
      mid.forEach((p) => p.setAttribute('d', m))
      core.forEach((p) => p.setAttribute('d', c))
      face.setAttribute('transform', `translate(${f.cx.toFixed(2)} ${(f.baseY - 30).toFixed(2)})`)
      leaf.setAttribute('transform', `translate(${f.tipX.toFixed(2)} ${(f.tipY + 2).toFixed(2)})`)
      shadow.setAttribute('rx', (f.hw * 1.2).toFixed(2))
    }

    if (reduce) {
      draw(LIT_A)
      lit.style.opacity = '1'
      glow.style.opacity = '1'
      face.style.opacity = '1'
      leaf.style.opacity = '1'
      return
    }

    let raf = 0
    const t0 = performance.now()
    let lastStep = 0
    const frame = (now: number) => {
      const ms = now - t0
      // Flame shape
      let f: Flame
      if (ms < IGNITE_AT) {
        // a tiny shiver while the spark approaches
        const s = ms > SPARK_AT ? Math.sin(ms / 40) * 0.6 : 0
        f = { ...UNLIT, tipX: UNLIT.tipX + s }
      } else if (ms < SETTLE_AT) {
        f = mix(UNLIT, BURST, easeOut(clamp01((ms - IGNITE_AT) / (SETTLE_AT - IGNITE_AT))))
      } else if (ms < LIT_AT) {
        f = mix(BURST, LIT_A, easeOutBack(clamp01((ms - SETTLE_AT) / (LIT_AT - SETTLE_AT))))
      } else {
        // gentle, never-repeating flicker between two lit shapes
        const k = (Math.sin((ms - LIT_AT) / 260) + Math.sin((ms - LIT_AT) / 410) * 0.6) / 3.2 + 0.5
        f = mix(LIT_A, LIT_B, k)
      }
      draw(f)

      // Colours and extras
      const ignite = clamp01((ms - IGNITE_AT) / 380)
      lit.style.opacity = String(ignite)
      glow.style.opacity = String(ignite)
      const faceIn = clamp01((ms - LIT_AT + 150) / 300)
      face.style.opacity = String(faceIn)
      leaf.style.opacity = String(faceIn)
      leafIn.style.transform = `scale(${easeOutBack(faceIn)})`

      // Spark: flies along a curve into the bottom of the flame
      const sp = clamp01((ms - SPARK_AT) / (IGNITE_AT - SPARK_AT))
      if (sp > 0 && sp < 1) {
        const e = easeOut(sp)
        const x = (1 - e) ** 2 * 10 + 2 * (1 - e) * e * -10 + e * e * 100
        const y = (1 - e) ** 2 * 300 + 2 * (1 - e) * e * 150 + e * e * 124
        spark.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
        spark.style.opacity = '1'
      } else {
        spark.style.opacity = '0'
      }

      // Step the text along (re-render only when a step is crossed)
      const step = Object.values(STEPS).filter((v) => ms >= v).length
      if (step !== lastStep) {
        lastStep = step
        setT(ms)
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [from, reduce])

  if (from == null) return <Navigate to="/home" replace />

  const at = (k: keyof typeof STEPS) => t >= STEPS[k]
  const firstOn = Math.max(0, today - (to - 1))
  const pill = (i: number) => (i < firstOn || i > today ? 'off' : i < today ? 'on' : at('today') ? 'on is-today' : 'today-wait')
  const barStyle = { '--from': firstOn, '--to': at('today') ? today : Math.max(firstOn, today - 1) } as CSSProperties

  return (
    <main className={`screen streak ${at('lit') ? 'is-lit' : ''}`}>
      <div className="streak__stage">
        <svg ref={svg} className="streak__flame" viewBox="-20 -40 240 200" aria-hidden="true" overflow="visible">
          <defs>
            <radialGradient id="streak-glow">
              <stop offset="0" stopColor="#FFB547" stopOpacity=".55" />
              <stop offset="1" stopColor="#FFB547" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="streak-outer" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFC93C" />
              <stop offset="1" stopColor="#FF6A2B" />
            </linearGradient>
          </defs>
          <circle className="fl-glow" cx="100" cy="96" r="96" fill="url(#streak-glow)" opacity="0" />
          <ellipse className="fl-shadow" cx="100" cy="142" rx="44" ry="7" />
          {/* unlit (grey) */}
          <g>
            <path className="fl-outer" fill="#4B4567" />
            <path className="fl-mid" fill="#5A5478" />
            <path className="fl-core" fill="#6A6489" />
          </g>
          {/* lit, fades in over the grey one with the same shape */}
          <g className="fl-lit" opacity="0">
            <path className="fl-outer" fill="url(#streak-outer)" />
            <path className="fl-mid" fill="#FFD45C" />
            <path className="fl-core" fill="#FFF3C4" />
          </g>
          <g className="fl-leaf" opacity="0">
            <g className="fl-leaf-in">
              <path d="M0 0c2-10 12-16 22-14-2 10-12 16-22 14z" fill="#8FD85A" stroke="#4E9A2E" strokeWidth="2" strokeLinejoin="round" />
            </g>
          </g>
          <g className="fl-face" opacity="0">
            <ellipse cx="-9" cy="0" rx="3.6" ry="5" fill="#3A2A1A" />
            <ellipse cx="9" cy="0" rx="3.6" ry="5" fill="#3A2A1A" />
            <circle cx="-10" cy="-2" r="1.3" fill="#fff" />
            <circle cx="8" cy="-2" r="1.3" fill="#fff" />
            <path d="M-6 8q6 6 12 0" stroke="#3A2A1A" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          </g>
          <g className="fl-spark" opacity="0">
            <circle r="9" fill="#FFE27A" opacity=".35" />
            <circle r="4.5" fill="#FFF6D0" />
          </g>
          {at('lit') && (
            <g className="fl-burst">
              <circle className="fl-ring" cx="100" cy="110" r="40" fill="none" stroke="#FFD45C" strokeWidth="4" />
              {Array.from({ length: 14 }, (_, i) => {
                const a = (i / 14) * Math.PI * 2
                const dist = 70 + (i % 3) * 18
                return (
                  <circle
                    key={i}
                    className="fl-bit"
                    cx="100"
                    cy="110"
                    r={i % 2 ? 3 : 4.5}
                    fill={['#FFD45C', '#FF8A2A', '#C3EA3B'][i % 3]}
                    style={{ '--dx': `${Math.cos(a) * dist}px`, '--dy': `${Math.sin(a) * dist - 20}px` } as CSSProperties}
                  />
                )
              })}
            </g>
          )}
        </svg>
      </div>

      <h1 className="streak__count" aria-label={`${to} day streak`}>
        <span className="streak__roll" aria-hidden="true">
          <span>{from}</span>
          <span>{to}</span>
        </span>
      </h1>
      <p className={`streak__label ${at('label') ? 'is-in' : ''}`}>day streak</p>

      <div className={`sweek ${at('week') ? 'is-in' : ''}`} style={barStyle}>
        <div className="sweek__labels">
          {DAYS.map((d, i) => (
            <span key={d} className={i === today ? 'is-today' : ''}>{d}</span>
          ))}
        </div>
        <div className="sweek__track">
          <span className="sweek__bar" />
          {DAYS.map((d, i) => (
            <span key={d} className={`sweek__dot is-${pill(i)}`}>
              {(pill(i).startsWith('on')) && (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              )}
            </span>
          ))}
        </div>
      </div>

      <p className={`streak__msg ${at('message') ? 'is-in' : ''}`}>
        {to === 1 ? (
          <>You started a streak with <strong>your first break</strong>! Come back tomorrow to make it 2.</>
        ) : (
          <>You took a break <strong>{to} days in a row</strong>. Come back tomorrow to make it {to + 1}!</>
        )}
      </p>

      <button type="button" className={`btn btn--outline streak__share ${at('button') ? 'is-in' : ''}`} onClick={() => setSharing(true)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12" />
        </svg>
        Share milestone
      </button>
      <button type="button" className={`btn btn--lime streak__cta ${at('button') ? 'is-in' : ''}`} onClick={() => navigate('/home', { replace: true })}>
        Continue
      </button>
      {sharing && <ShareSheet days={to} name={displayName(profile)} onClose={() => setSharing(false)} />}
    </main>
  )
}
