import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import logoUrl from '../assets/sprout-logo.webp'
import TabBar from '../components/TabBar'
import { BreakHero, Chest } from '../components/Illustrations'
import { questsFor, isComplete, type Quest } from '../components/quests'
import { RARITY_LABEL } from '../components/chests'
import { useCountUp } from '../components/useCountUp'
import SeedIcon from '../components/SeedIcon'
import { useReaction } from '../components/useReaction'
import { useToast } from '../components/Toast'
import { displayName, useProfile } from '../components/Profile'
import { LOCK_LABEL, blockOf, namesText } from '../components/appBlock'
import { CategoryIcon, categoryById, type CategoryId } from '../components/categories'

const MONTHLY = { done: 10, goal: 30 }
const WEEK = { breaks: 3, minutesOffline: 28, lastBreak: { title: 'Sun Break', category: 'nature' as CategoryId } }

export default function Home() {
  const toast = useToast()
  const { profile, update } = useProfile()
  const name = displayName(profile)
  const STREAK_DAYS = profile.streak.days
  const navigate = useNavigate()
  const [isSunday] = useState(() => new Date().getDay() === 0)
  // Back from a chest reward, the total counts up from the old balance.
  const seeds = useCountUp(profile.seeds, { start: profile.seeds - (profile.lastGain ?? 0), delay: 250 })
  useEffect(() => {
    if (profile.lastGain) update({ lastGain: 0 })
  }, [profile.lastGain, update])
  const [drawing, setDrawing] = useState(false)
  const drawTimer = useRef<number | undefined>(undefined)
  const mascot = useReaction()
  useEffect(() => () => window.clearTimeout(drawTimer.current), [])

  // Once the page scrolls, the top bar stays pinned with a divider under it.
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const quests = questsFor(profile)
  const done = quests.filter(isComplete).length
  // The monthly challenge counts finished quests (a returning account shows the sample 10).
  const monthlyDone = profile.fresh ? done : MONTHLY.done
  const [month] = useState(() => new Date().toLocaleString('en-US', { month: 'long' }))

  const draw = () => {
    if (drawing) return
    setDrawing(true)
    mascot.play('cheer', 1400)
    drawTimer.current = window.setTimeout(() => {
      setDrawing(false)
      navigate('/draw')
    }, 900)
  }

  const openChest = (q: Quest) => {
    if (!isComplete(q)) return toast(`Finish “${q.title}” to open this chest.`)
    const chest = profile.chests[q.id]
    if (chest?.opened) return toast(`You got ${chest.reward} Seeds from this chest.`)
    navigate('/chest', { state: { quest: q.id } })
  }

  return (
    <>
      <main className="screen home">
        <div ref={sentinel} className="home__sentinel" aria-hidden="true" />
        <header className={`home__top ${stuck ? 'is-stuck' : ''}`}>
          <img className="home__logo" src={logoUrl} alt="Sprout" width={640} height={246} draggable={false} />
          <div className="home__stats">
            <span className="stat stat--streak" aria-label={`${STREAK_DAYS}-day streak`}>
              <FlameIcon /> {STREAK_DAYS}
              {(profile.freezes ?? 0) > 0 && <span className="stat__freeze" title={`${profile.freezes} Streak Freeze`}>🧊{profile.freezes}</span>}
            </span>
            <span key={profile.seeds} className="stat stat--seeds" aria-label={`${profile.seeds} seeds`}>
              <SeedIcon /> {seeds} Seeds
            </span>
          </div>
        </header>

        <h1 className="home__hi">Hi, {name ?? 'there'}!</h1>
        <p className="home__sub">Make a little time for you.</p>

        <section className="break" aria-labelledby="break-title">
          <div className="break__text">
            <p className="eyebrow">Break time</p>
            <h2 id="break-title" className="break__title">
              Your next <span>adventure</span>
            </h2>
            <button type="button" className="btn btn--lime btn--small" onClick={draw} disabled={drawing}>
              Draw a card
            </button>
          </div>
          {/* Tapping Sprout also draws (a shortcut for touch; the button above is the accessible control). */}
          <div className="break__art" onClick={draw}>
            <BreakHero expression={mascot.reaction ?? 'cool'} pulse={mascot.pulse} drawing={drawing} />
          </div>
        </section>

        {(isSunday || !profile.fresh) && (
          <button type="button" className="recapbanner" onClick={() => navigate('/recap')}>
            <span aria-hidden="true">✨</span>
            <span><strong>{isSunday ? 'Your weekly recap is ready' : 'Your week so far'}</strong><small>Minutes offline, best day, favourite and more</small></span>
            <span className="recapbanner__go" aria-hidden="true">▶</span>
          </button>
        )}
        <BlockStrip />

        <section className="quests" aria-labelledby="quests-title">
          <div className="section-head">
            <h2 id="quests-title" className="section-title">Today’s quests</h2>
            <span className="chip">{done}/{quests.length} done</span>
          </div>
          <ul className="quest-list">
            {quests.map((q, i) => {
              const complete = isComplete(q)
              const chest = profile.chests[q.id]
              const isClaimed = !!chest?.opened
              const rarity = chest?.rarity ?? q.chest
              const pct = Math.round((q.progress / q.goal) * 100)
              return (
                <li key={q.id} className={`quest ${complete ? 'is-complete' : ''}`}>
                  <span className={`quest__icon quest__icon--${q.icon}`}><QuestIcon kind={q.icon} /></span>
                  <div className="quest__body">
                    <p className="quest__title">{q.title}</p>
                    <div className="quest__row">
                      <span
                        className="bar"
                        role="progressbar"
                        aria-label={q.title}
                        aria-valuemin={0}
                        aria-valuemax={q.goal}
                        aria-valuenow={q.progress}
                      >
                        <span className="bar__fill" style={{ width: `${pct}%`, animationDelay: `${0.25 + i * 0.12}s` } as CSSProperties} />
                      </span>
                      <span className="quest__count">
                        {q.progress}/{q.goal}{q.unit ? ` ${q.unit}` : ''}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`quest__chest ${complete && !isClaimed ? 'is-ready' : ''} ${isClaimed ? 'is-claimed' : ''}`}
                    onClick={() => openChest(q)}
                    aria-label={
                      isClaimed
                        ? `${RARITY_LABEL[rarity]} chest opened: ${chest.reward} Seeds collected`
                        : complete
                          ? `Open ${RARITY_LABEL[rarity]} chest`
                          : `Locked ${RARITY_LABEL[rarity]} chest: finish the quest to open it`
                    }
                  >
                    <Chest tier={rarity} open={isClaimed} />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="challenge" aria-labelledby="challenge-title">
          <span className="challenge__badge"><WheatIcon /></span>
          <div className="challenge__body">
            <p className="eyebrow">Monthly challenge</p>
            <h2 id="challenge-title" className="challenge__title">{month} Seed Hunt</h2>
            <div className="quest__row">
              <span className="bar" role="progressbar" aria-label={`${month} Seed Hunt`} aria-valuemin={0} aria-valuemax={MONTHLY.goal} aria-valuenow={monthlyDone}>
                <span className="bar__fill" style={{ width: `${(monthlyDone / MONTHLY.goal) * 100}%`, animationDelay: '.6s' }} />
              </span>
              <span className="challenge__count">{monthlyDone}/{MONTHLY.goal} quests</span>
            </div>
          </div>
        </section>

        <WeekCard onViewProgress={() => navigate('/progress')} onDraw={() => navigate('/draw')} />
      </main>
      <TabBar active="home" onDraw={draw} />
    </>
  )
}

/** "This week": breaks and offline time (counting up when scrolled into view) and the last break. */
function WeekCard({ onViewProgress, onDraw }: { onViewProgress: () => void; onDraw: () => void }) {
  const ref = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true)
        io.disconnect()
      }
    }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const { profile } = useProfile()
  const base = profile.fresh ? { breaks: 0, minutesOffline: 0 } : WEEK
  const totalBreaks = base.breaks + (profile.breakStats?.count ?? 0)
  const totalMinutes = base.minutesOffline + (profile.breakStats?.minutes ?? 0)
  const breaks = useCountUp(seen ? totalBreaks : 0)
  const minutes = useCountUp(seen ? totalMinutes : 0)
  // The card from your most recent break, or a sample until you've had one.
  const lastBreak = profile.lastBreak ?? (profile.fresh ? null : WEEK.lastBreak)
  const last = lastBreak ? categoryById(lastBreak.category) : null

  return (
    <section ref={ref} className={`week ${seen ? 'is-seen' : ''}`} aria-labelledby="week-title">
      <div className="week__head">
        <h2 id="week-title" className="section-title">This week</h2>
        <button type="button" className="link link--strong week__more" onClick={onViewProgress}>
          View progress
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="week__stats">
        <div className="week-stat week-stat--breaks">
          <span className="week-stat__icon"><QuestIcon kind="check" /></span>
          <p className="week-stat__value" aria-hidden="true">{breaks}</p>
          <p className="week-stat__label">{totalBreaks === 1 ? 'Break' : 'Breaks'} completed</p>
          <span className="sr-only">{totalBreaks} {totalBreaks === 1 ? 'break' : 'breaks'} completed</span>
        </div>
        <div className="week-stat week-stat--offline">
          <span className="week-stat__icon"><QuestIcon kind="clock" /></span>
          <p className="week-stat__value" aria-hidden="true">{minutes} <small>min</small></p>
          <p className="week-stat__label">Time offline</p>
          <span className="sr-only">{totalMinutes} minutes offline</span>
        </div>
      </div>

      {lastBreak && last ? (
        <div className="week__last">
          <span className="week__sun" style={{ background: last.tile }}>{lastBreak.title === 'Sun Break' ? <SunIcon /> : <CategoryIcon id={lastBreak.category} size={24} />}</span>
          <div>
            <p className="week__last-label">Last break</p>
            <p className="week__last-title">{lastBreak.title}</p>
          </div>
          <span className="week__tag" style={{ background: last.tile, color: last.color }}>{last.label}</span>
        </div>
      ) : (
        <div className="week__last">
          <span className="week__sun"><SunIcon /></span>
          <div>
            <p className="week__last-label">Last break</p>
            <p className="week__last-title">No breaks yet</p>
          </div>
          <button type="button" className="week__tag week__first" onClick={onDraw}>Draw your first card</button>
        </div>
      )}
    </section>
  )
}

function SunIcon() {
  return (
    <svg className="sun-spin" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#EE9B16" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4.5" fill="#FFC93C" />
      <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
    </svg>
  )
}

function FlameIcon() {
  return (
    <svg className="flame" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c1 4.5 6.5 6.5 6.5 12.5a6.5 6.5 0 0 1-13 0c0-3.2 2-5.3 3.2-6.4 0 2.2.9 3.4 2.2 3.4C11 8.5 11.4 5 12 2z" fill="#FF7A2F" />
      <path d="M12 12.5c1.2 2 3.3 2.7 3.3 5.2a3.3 3.3 0 0 1-6.6 0c0-2 1.7-3.2 3.3-5.2z" fill="#FFC53D" />
    </svg>
  )
}

function QuestIcon({ kind }: { kind: Quest['icon'] }) {
  const p = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
  if (kind === 'check') return <svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
  if (kind === 'clock') return <svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
  return <svg {...p} strokeWidth={2}><path d="M5 19C5 10.5 10.5 5 20 4c0 9.5-5.5 15-15 15z" /><path d="M5 19l8-8" /></svg>
}

function WheatIcon() {
  const grains = [8.5, 12.5, 16.5]
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <g transform="rotate(28 12 12)" fill="#fff">
        <path d="M12 22V7" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" />
        <ellipse cx="12" cy="4.4" rx="1.4" ry="2.5" />
        {grains.map((y) => (
          <g key={y}>
            <ellipse cx="9.6" cy={y} rx="1.35" ry="2.5" transform={`rotate(-35 9.6 ${y})`} />
            <ellipse cx="14.4" cy={y} rx="1.35" ry="2.5" transform={`rotate(35 14.4 ${y})`} />
          </g>
        ))}
      </g>
    </svg>
  )
}

/** App Block at a glance: the countdown to 6:00 AM, locked (draw a card to unlock), or open for today. */
function BlockStrip() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  const b = blockOf(profile, now)
  if (b.status === 'off')
    return (
      <button type="button" className="bstrip is-off" onClick={() => navigate('/app-block')}>
        <span className="bstrip__icon" aria-hidden="true">🛡️</span>
        <span className="bstrip__text"><strong>Block distracting apps</strong><span>They lock at {LOCK_LABEL} until you take your daily break.</span></span>
        <span className="bstrip__go">Set up ›</span>
      </button>
    )
  const text = {
    waiting: [`Apps lock in ${b.untilLock}`, `At ${LOCK_LABEL}. Take your break early to keep them open.`],
    blocked: ['Apps locked · draw a card to unlock', `${namesText(b.names)} open after today’s break`],
    unlocked: ['Apps open for today', `Nice break! 🌱 Locks again at ${LOCK_LABEL}`],
  }[b.status]
  return (
    <button type="button" className={`bstrip is-${b.status}`} onClick={() => navigate(b.status === 'blocked' ? '/draw' : '/app-block')}>
      <span className="bstrip__icon" aria-hidden="true">{b.status === 'blocked' ? '🔒' : b.status === 'unlocked' ? '🔓' : '⏰'}</span>
      <span className="bstrip__text">
        <strong>{text[0]}</strong>
        <span>{text[1]}</span>
      </span>
      <span className="bstrip__go">{b.status === 'blocked' ? 'Draw ›' : '›'}</span>
    </button>
  )
}
