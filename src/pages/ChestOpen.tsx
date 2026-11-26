import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type Ref } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import SeedIcon from '../components/SeedIcon'
import { GoldSeed, Sparkle } from '../components/Illustrations'
import Chest3D from '../components/Chest3D'
import { useProfile } from '../components/Profile'
import { useDev } from '../components/Dev'
import { useCountUp } from '../components/useCountUp'
import { questsFor, isComplete } from '../components/quests'
import { CHEST_REWARD, RARITY_LABEL, UPGRADE_CHANCE, UPGRADE_TRIES, nextRarity, type ChestState, type Rarity } from '../components/chests'

/** Screen colour for each rarity. */
const BG: Record<Rarity, string> = { common: '#b0733a', rare: '#2f6fd0', epic: '#7446d6', legendary: '#e3801f' }

/** Taps to open: the first ones can each upgrade the chest (pure luck), the last one opens it. */
const TAPS = UPGRADE_TRIES + 1
const SPIN_MS = 1150 // two full 3D turns; the colours change while it's side-on
const OPEN_MS = 1500 // shake, blast the lid off, then the reward

type Phase = 'ready' | 'opening' | 'reward'
type Bit = { id: number; dx: number; dy: number; rot: number; size: number; kind: 'star' | 'seed' | 'dot'; color: string; delay: number }
type Burst = { id: number; bits: Bit[] }
type Ripple = { id: number; x: number; y: number }

const COLORS = ['#FFE27A', '#FFFFFF', '#FFD45C', '#C3EA3B', '#FFB4D0']
let uid = 0
/** A burst of stars, seeds and dots flying out of the chest (bigger for upgrades and opening). */
function makeBurst(n: number, power: number): Burst {
  return {
    id: ++uid,
    bits: Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6 - Math.PI / 2
      const dist = (70 + Math.random() * 70) * power
      return {
        id: i,
        dx: Math.cos(a) * dist,
        dy: Math.sin(a) * dist * 0.8 - 30 * power,
        rot: Math.random() * 540 - 270,
        size: 10 + Math.random() * 12,
        kind: (['star', 'seed', 'dot'] as const)[i % 3],
        color: COLORS[i % COLORS.length],
        delay: Math.random() * 0.06,
      }
    }),
  }
}

export default function ChestOpen() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, update } = useProfile()
  const dev = useDev()
  const quest = questsFor(profile).find((q) => q.id === (location.state as { quest?: string } | null)?.quest)
  const saved = quest ? profile.chests[quest.id] : undefined
  // A chest that was already opened (or a quest that isn't done) has nothing to show here.
  const [arrivedOpened] = useState(!!saved?.opened)

  const [phase, setPhase] = useState<Phase>('ready')
  const [hit, setHit] = useState(0) // bumps on every tap so the hit animation replays
  const [up, setUp] = useState(0) // bumps on every upgrade
  const [flipping, setFlipping] = useState(false)
  const [bursts, setBursts] = useState<Burst[]>([])
  const [ripples, setRipples] = useState<Ripple[]>([])
  const [before, setBefore] = useState(profile.seeds)
  const [bg, setBg] = useState<string | null>(null) // screen colour while a new one floods in
  const lock = useRef(false)
  // Motion: the 3D spin and the motion blur that follows how fast the chest moves.
  const spinEl = useRef<HTMLDivElement>(null)
  const popEl = useRef<HTMLDivElement>(null)
  const hitEl = useRef<HTMLDivElement>(null)
  const flipper = useRef<HTMLDivElement>(null)
  const blurNode = useRef<SVGFEGaussianBlurElement>(null)
  const raf = useRef(0)
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const setBlur = (x: number, y: number) => {
    blurNode.current?.setAttribute('stdDeviation', `${x.toFixed(2)} ${y.toFixed(2)}`)
    if (flipper.current) flipper.current.style.filter = x + y > 0.15 ? 'url(#chest-mb)' : ''
  }
  /** A short burst of vertical blur that fades out (for hits and jumps). */
  const blurPulse = (y: number, ms: number) => {
    if (reduced()) return
    const t0 = performance.now()
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      setBlur(0, y * (1 - k) ** 2)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(step)
  }
  /** Spin the chest round in 3D, blurring sideways with its speed; `onTurn` runs once it's side-on near the end. */
  const spin = (turns: number, ms: number, onTurn: () => void, onEnd: () => void) => {
    const total = turns * 360
    const swapAt = total - 270
    let swapped = false
    if (reduced()) {
      onTurn()
      return onEnd()
    }
    const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)
    const t0 = performance.now()
    let last = 0
    let lastT = t0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      const a = ease(k) * total
      const speed = (a - last) / Math.max(1, now - lastT) // degrees per ms
      last = a
      lastT = now
      if (spinEl.current) spinEl.current.style.transform = `rotateY(${a}deg) translateY(${-Math.sin(k * Math.PI) * 26}px)`
      setBlur(Math.min(9, speed * 4.5), Math.sin(k * Math.PI) * 0.8)
      if (!swapped && a >= swapAt) {
        swapped = true
        onTurn()
      }
      if (k < 1) raf.current = requestAnimationFrame(step)
      else {
        if (spinEl.current) spinEl.current.style.transform = ''
        setBlur(0, 0)
        onEnd()
      }
    }
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(step)
  }
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))

  if (!quest || !isComplete(quest) || arrivedOpened) return <Navigate to="/home" replace />

  const chest: ChestState = saved ?? { rarity: quest.chest, tries: [] }
  const { rarity, tries } = chest
  const taps = tries.length
  const power = Math.min(1, taps / (TAPS - 1))

  const save = (next: ChestState, extra = {}) => update({ chests: { ...profile.chests, [quest.id]: next }, ...extra })
  const burst = (n: number, pow: number) => {
    const b = makeBurst(n, pow)
    setBursts((all) => [...all.slice(-3), b])
    later(() => setBursts((all) => all.filter((x) => x.id !== b.id)), 1400)
  }

  const tap = (e?: MouseEvent<HTMLDivElement>) => {
    if (phase !== 'ready' || lock.current) return
    lock.current = true
    later(() => (lock.current = false), 380)
    if (e) {
      const r = e.currentTarget.getBoundingClientRect()
      const rp = { id: ++uid, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
      setRipples((all) => [...all.slice(-2), rp])
      later(() => setRipples((all) => all.filter((x) => x.id !== rp.id)), 700)
    }
    navigator.vibrate?.(20)
    if (taps >= TAPS - 1) return open()

    setHit((h) => h + 1)
    if (hitEl.current) {
      hitEl.current.style.setProperty('--tilt', String(hit % 2 ? -1 : 1))
      replay(hitEl.current, 'is-hit')
    }
    blurPulse(3, 300)
    burst(8, 0.7 + power * 0.3)
    // Pure luck: each rarity has its own chance to go up one step (never past Legendary).
    // (Runs on tap, not during render.)
    // eslint-disable-next-line react/purity
    const lucky = rarity !== 'legendary' && (dev.luck === 'always' ? true : dev.luck === 'never' ? false : Math.random() < UPGRADE_CHANCE[rarity])
    if (!lucky) return save({ rarity, tries: [...tries, 'same'] })
    // Upgrade: the chest spins round twice in 3D, changes colour while side-on, and lands with a bang.
    lock.current = true
    setFlipping(true)
    setBg(BG[rarity])
    spin(
      2,
      SPIN_MS,
      () => {
        save({ rarity: nextRarity(rarity), tries: [...tries, 'up'] })
        setUp((u) => u + 1)
        if (popEl.current) replay(popEl.current, 'did-up')
        burst(18, 1.25)
        navigator.vibrate?.([30, 40, 60])
        later(() => setBg(null), 750)
      },
      () => {
        setFlipping(false)
        lock.current = false
      },
    )
  }

  const open = () => {
    setPhase('opening')
    navigator.vibrate?.([40, 60, 40, 60, 120])
    later(() => burst(26, 1.6), 650)
    later(() => blurPulse(5, 380), 540)
    later(() => {
      const reward = CHEST_REWARD[rarity] * (profile.bloom ? 2 : 1)
      setBefore(profile.seeds)
      save({ ...chest, opened: true, reward }, { seeds: profile.seeds + reward, lastGain: reward })
      setPhase('reward')
    }, OPEN_MS)
  }

  const leave = () => (location.key !== 'default' ? navigate(-1) : navigate('/home', { replace: true }))

  const style = { '--rar': BG[rarity], '--power': power } as CSSProperties
  const screenStyle = { ...style, backgroundColor: bg ?? BG[rarity] } as CSSProperties
  const eager = taps >= TAPS - 1 && phase === 'ready'

  if (phase === 'reward') {
    return <Reward rarity={rarity} reward={chest.reward ?? CHEST_REWARD[rarity]} before={before} after={profile.seeds} style={style} onContinue={leave} />
  }

  return (
    <main className={`screen chest-screen is-${phase} ${flipping ? 'is-flipping' : ''} ${eager ? 'is-eager' : ''}`} style={screenStyle}>
      {up > 0 && <div key={`flood-${up}`} className="chest-flood" style={{ background: BG[rarity] }} aria-hidden="true" />}
      <header className="chest-top">
        <BackButton fallback="/home" />
        <p className="chest-top__title">Seed Chest</p>
      </header>

      <h1 key={rarity} className={`chest-rarity ${up ? 'is-new' : ''}`}>{RARITY_LABEL[rarity]}</h1>
      <div className="chest-banner-slot" aria-hidden="true">
        {up > 0 && <span key={up} className="chest-banner">⬆ UPGRADE!</span>}
      </div>

      <div
        className="chest-stage"
        onClick={tap}
        role="button"
        tabIndex={0}
        aria-label={taps >= TAPS - 1 ? 'Open the chest' : `Tap the chest (${TAPS - taps} taps to open)`}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tap())}
      >
        <StageBackdrop roll={up} />
        <span className="chest-leak" aria-hidden="true" />
        {up > 0 && (
          <svg key={`swoosh-${up}`} className="chest-swoosh" viewBox="0 0 300 280" aria-hidden="true">
            <ellipse cx="150" cy="150" rx="118" ry="46" transform="rotate(-24 150 150)" pathLength="100" />
            <ellipse cx="150" cy="150" rx="108" ry="40" transform="rotate(30 150 150)" pathLength="100" />
          </svg>
        )}
        <div className="chest-flipper" ref={flipper}>
          {/* not re-created on taps (the 3D scene lives inside): animations are replayed in place */}
          <div ref={popEl} className="chest-stage__chest is-first">
            <div ref={hitEl} className="chest-hit">
              <Chest3D rarity={rarity} open={phase === 'opening'} spinRef={spinEl} />
            </div>
          </div>
        </div>
        {up > 0 && <div key={`flash-${up}`} className="chest-flash" aria-hidden="true" />}
        {ripples.map((r) => (
          <span key={r.id} className="chest-ripple" style={{ left: `${r.x}%`, top: `${r.y}%` }} aria-hidden="true" />
        ))}
        {bursts.map((b) => (
          <div key={b.id} className="chest-burst" aria-hidden="true">
            {b.bits.map((bit) => (
              <span
                key={bit.id}
                className={`chest-bit chest-bit--${bit.kind}`}
                style={{ '--dx': `${bit.dx}px`, '--dy': `${bit.dy}px`, '--rot': `${bit.rot}deg`, '--s': `${bit.size}px`, '--c': bit.color, animationDelay: `${bit.delay}s` } as CSSProperties}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="tap-pips" aria-hidden="true">
        {Array.from({ length: TAPS }, (_, i) => (
          <span key={i} className={`tap-pip ${i < taps ? `is-done is-${tries[i]}` : i === taps ? 'is-next' : ''} ${i === TAPS - 1 ? 'is-last' : ''}`} />
        ))}
      </div>
      <p className={`chest-hint ${phase === 'opening' ? 'is-gone' : ''}`}>Tap to open</p>
      <p className="sr-only" role="status">
        {tries[taps - 1] === 'up' ? `Upgraded to ${RARITY_LABEL[rarity]}!` : phase === 'opening' ? 'Opening…' : ''}
      </p>
      <MotionBlurDefs blurRef={blurNode} />
      {phase === 'opening' && (
        <div className="chest-shards" aria-hidden="true">
          {SHARDS.map((d, i) => (
            <span key={i} style={{ '--x': `${d.x}px`, '--h': `${d.h}px`, '--s': `${d.s}px`, animationDelay: `${d.d}s` } as CSSProperties} />
          ))}
        </div>
      )}
      {phase === 'opening' && <div className="chest-whiteout" aria-hidden="true" />}
    </main>
  )
}

/** Glow, spinning dashed ring and sparkles behind the chest; light rays burst on an upgrade. */
/** Restart a CSS animation class on an element without re-creating it. */
function replay(el: HTMLElement, cls: string) {
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
}

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** SVG filters for motion blur: #chest-mb is driven by code (sideways for spins), #chest-mb-v is a fixed vertical streak. */
function MotionBlurDefs({ blurRef }: { blurRef?: Ref<SVGFEGaussianBlurElement> }) {
  return (
    <svg className="mb-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        <filter id="chest-mb" x="-40%" y="-30%" width="180%" height="160%">
          <feGaussianBlur ref={blurRef} stdDeviation="0 0" />
        </filter>
        <filter id="chest-mb-v" x="-20%" y="-60%" width="140%" height="220%">
          <feGaussianBlur stdDeviation="0 6" />
        </filter>
      </defs>
    </svg>
  )
}

/** Crystal shards that shoot up out of the chest as it opens (x offset, height, size, delay). */
const SHARDS = Array.from({ length: 14 }, (_, i) => ({ x: ((i * 47) % 120) - 60, h: 180 + ((i * 61) % 160), s: 8 + (i % 4) * 4, d: 0.6 + (i % 7) * 0.07 }))
/** Sparkles that drift and twinkle around the chest (x, y in the 300×280 stage, size, delay). */
const TWINKLES = [[40, 60, 9, 0], [262, 48, 12, 0.6], [282, 170, 7, 1.2], [22, 196, 8, 0.3], [86, 24, 6, 1.6], [214, 236, 9, 0.9], [70, 248, 6, 2], [240, 110, 6, 1.4], [16, 120, 5, 2.4], [150, 14, 7, 0.4]]

/** Twinkling, drifting sparkles behind the chest; light rays burst on an upgrade. */
function StageBackdrop({ roll, reward }: { roll: number; reward?: boolean }) {
  return (
    <svg className="chest-stage__bg" viewBox="0 0 300 280" aria-hidden="true">
      {roll > 0 && (
        <g key={roll} className="rays">
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M150 140 L138 -20 L162 -20 Z" fill="#fff" opacity=".22" transform={`rotate(${i * 30} 150 140)`} />
          ))}
        </g>
      )}
      {reward && <circle cx="150" cy="140" r="104" fill="#fff" opacity=".12" />}
      {TWINKLES.map(([x, y, r, d], i) => (
        <g key={i} className="twinkle-drift" style={{ animationDelay: `${-d * 2}s`, animationDuration: `${5 + (i % 3)}s` }}>
          <Sparkle x={x} y={y} r={r} color={i % 4 === 1 ? '#FFE27A' : '#fff'} delay={d} />
        </g>
      ))}
    </svg>
  )
}

function Reward({ rarity, reward, before, after, style, onContinue }: { rarity: Rarity; reward: number; before: number; after: number; style: CSSProperties; onContinue: () => void }) {
  const gained = useCountUp(reward, { start: 0, duration: 900, delay: 1150 })
  const balance = useCountUp(after, { start: before, duration: 900, delay: 1700 })
  // A confetti pop and a shower of seeds when the reward lands.
  const [pop] = useState(() => makeBurst(24, 1.5))
  const [rain] = useState(() => Array.from({ length: 24 }, (_, i) => ({ x: 3 + ((i * 37) % 94), d: (i % 10) * 0.18 + 1.1, s: 20 + (i % 4) * 7, r: (i % 2 ? 1 : -1) * (120 + i * 20) })))
  return (
    <main className="screen chest-screen chest-reward" style={style}>
      <MotionBlurDefs />
      <div className="reward-intro" aria-hidden="true">
        {[[8, 12, 0], [92, 30, 0.08], [20, 78, 0.16], [86, 92, 0.12], [50, 50, 0.26]].map(([x, y, d], i) => (
          <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
        ))}
      </div>
      <div className="reward-float" aria-hidden="true">
        {[[12, 5, 46], [78, 1.5, 60], [40, 8, 36], [88, 4, 40], [24, 11, 54], [60, 3, 30]].map(([x, d, sz], i) => (
          <span key={i} style={{ left: `${x}%`, width: sz, height: sz, animationDelay: `${-d}s`, animationDuration: `${9 + i}s` }}>
            <SeedIcon size={sz * 0.5} />
          </span>
        ))}
      </div>
      <header className="chest-top">
        <BackButton fallback="/home" />
        <p className="chest-top__title">Chest Reward</p>
      </header>

      <p className="reward-pill">
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" fill="currentColor" />
        </svg>
        {RARITY_LABEL[rarity]} seed chest
      </p>

      <div className="chest-stage chest-stage--reward">
        <StageBackdrop roll={1} reward />
        <div className="chest-stage__chest">
          <Chest3D rarity={rarity} open lidUp />
        </div>
        <div className="chest-burst chest-burst--reward" aria-hidden="true">
          {pop.bits.map((bit) => (
            <span
              key={bit.id}
              className={`chest-bit chest-bit--${bit.kind}`}
              style={{ '--dx': `${bit.dx}px`, '--dy': `${bit.dy}px`, '--rot': `${bit.rot}deg`, '--s': `${bit.size}px`, '--c': bit.color, animationDelay: `${1 + bit.delay}s` } as CSSProperties}
            />
          ))}
        </div>
        <svg className="seed-burst" viewBox="0 0 300 280" aria-hidden="true">
          <GoldSeed className="seed seed--1" x={110} y={86} size={42} rotate={-28} />
          <GoldSeed className="seed seed--2" x={152} y={66} size={56} rotate={6} />
          <GoldSeed className="seed seed--3" x={194} y={92} size={40} rotate={30} />
          <GoldSeed className="seed seed--4" x={84} y={58} size={22} rotate={-40} />
          <GoldSeed className="seed seed--5" x={222} y={54} size={20} rotate={36} />
        </svg>
      </div>

      <div className="seed-rain" aria-hidden="true">
        {rain.map((d, i) => (
          <span key={i} style={{ left: `${d.x}%`, width: d.s, height: d.s, animationDelay: `${d.d}s`, '--r': `${d.r}deg` } as CSSProperties}>
            <SeedIcon size={d.s} />
          </span>
        ))}
      </div>

      <h1 className="reward-amount">
        +{gained} Seeds<span className="sr-only"> (you got {reward} Seeds)</span>
      </h1>
      <p className="reward-note">Spend Seeds on anything in the Shop.</p>

      <div className="balance">
        <SeedIcon size={30} />
        <div>
          <p className="balance__label">New balance</p>
          <p className="balance__value">{balance} Seeds</p>
        </div>
      </div>

      <button type="button" className="btn btn--lime chest-cta" onClick={onContinue}>Continue</button>
    </main>
  )
}
