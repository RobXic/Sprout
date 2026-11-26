import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Chest, Mascot } from '../components/Illustrations'
import CardScene, { CARD_THEME } from '../components/CardScene'
import { CategoryIcon, categoryById, type CategoryId } from '../components/categories'
import { ACTIVITIES } from '../components/activities'
import SeedIcon from '../components/SeedIcon'
import { xpFor } from '../components/league'
import { useCountUp } from '../components/useCountUp'
import XpIcon from '../components/XpIcon'
import { SHORT_FREE_PER_WEEK, todayKey, useProfile } from '../components/Profile'
import { useDev } from '../components/Dev'
import { useToast } from '../components/Toast'
import { blockOf } from '../components/appBlock'
import ProofBox from '../components/ProofBox'

const PAUSE_PRICE = 20 // Seeds per pause (free with Sprout Bloom)
const PAUSE_MAX_MS = 60_000 // a pause auto-resumes after 1 minute
const CONFIRM_MS = 3000 // "End Break Early" needs a second tap within this time

const HINT: Record<CategoryId, string> = {
  nature: 'Set your phone down and enjoy the fresh air.',
  drawing: 'Set your phone down and let your pencil wander.',
  music: 'Set your phone down and enjoy the sound.',
  writing: 'Set your phone down and let the words flow.',
  exploring: 'Set your phone down and go see something new.',
  organizing: 'Set your phone down and enjoy a tidier space.',
}

type Phase = 'running' | 'paused' | 'done' | 'ended'

const mmss = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/** The break itself: a countdown you can pause (for Seeds) or end early, then "Break Complete!". */
export default function BreakTimer() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update } = useProfile()
  const PAUSE_COST = profile.bloom ? 0 : PAUSE_PRICE // free with Sprout Bloom
  const state = (useLocation().state ?? {}) as { activity?: string; minutes?: number; halved?: boolean }
  const card = ACTIVITIES.find((a) => a.id === state.activity)
  const total = (state.minutes ?? 0) * 60_000
  // The clock counts break time. Each tick takes off the real time that passed × the
  // DEV speed, so the speed (and DEV skips) work immediately, even mid-break.
  const dev = useDev()
  const speed = useRef(dev.speed)
  speed.current = dev.speed
  const [finishSignal] = useState(dev.finishSignal)
  const [skipSignal] = useState(dev.skip.n)

  const [phase, setPhase] = useState<Phase>('running')
  const [left, setLeft] = useState(total) // break time remaining
  const [pauseLeft, setPauseLeft] = useState(0) // pause time remaining before it auto-resumes
  const [spent, setSpent] = useState(0) // Seeds spent on pauses
  const [streakFrom, setStreakFrom] = useState<number | null>(null)
  const [xpGained, setXpGained] = useState(0)
  // Finishing a break opens App Block's locked apps for the rest of the day.
  const [unlocked, setUnlocked] = useState(false)
  const [logIndex, setLogIndex] = useState(-1) // this break's place in the log (for the optional moment)
  const xpShown = useCountUp(xpGained, { start: 0, duration: 900, delay: 700 })
  const [elapsed, setElapsed] = useState(0) // how long the break lasted, once it's over
  const [confirmEnd, setConfirmEnd] = useState(false)
  const confirmTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(confirmTimer.current), [])

  useEffect(() => {
    if (phase !== 'running' && phase !== 'paused') return
    let last = Date.now()
    const id = window.setInterval(() => {
      const now = Date.now()
      const dt = (now - last) * speed.current
      last = now
      if (phase === 'running') setLeft((l) => Math.max(0, l - dt))
      else setPauseLeft((p) => Math.max(0, p - dt))
    }, 100)
    return () => window.clearInterval(id)
  }, [phase])

  const remaining = phase === 'running' || phase === 'paused' ? left : 0
  const autoResumeIn = phase === 'paused' ? pauseLeft : 0

  const finish = (completed: boolean, msLeft: number) => {
    setElapsed(total - msLeft)
    const minutes = Math.round((total - msLeft) / 60_000)
    const stats = profile.breakStats ?? { count: 0, minutes: 0, outdoor: 0 }
    // The first finished break of the day grows the streak (shown after "Break Complete!").
    const grows = completed && profile.streak.last !== todayKey()
    if (grows) setStreakFrom(profile.streak.days)
    // Too many 3–10 minute picks this week: this break's rewards are halved.
    const xp = state.halved ? Math.round(xpFor(minutes, completed) / 2) : xpFor(minutes, completed)
    setXpGained(xp)
    const block = blockOf(profile)
    const unlock = completed && block.enabled && block.status !== 'unlocked'
    if (unlock) setUnlocked(true)
    if (card && minutes > 0) setLogIndex(profile.breakLog?.length ?? 0)
    update({
      ...(unlock ? { appBlock: { ...profile.appBlock!, unlockedDay: todayKey() } } : {}),
      xp: profile.xp + xp,
      ...(card ? { lastBreak: { title: card.title, category: card.category } } : {}),
      ...(card && minutes > 0
        ? { breakLog: [...(profile.breakLog ?? []), { date: todayKey(), title: card.title, category: card.category, minutes }] }
        : {}),
      breakStats: {
        count: stats.count + (completed ? 1 : 0),
        minutes: stats.minutes + minutes,
        outdoor: (stats.outdoor ?? 0) + (completed && card?.category === 'nature' ? 1 : 0),
      },
      ...(grows ? { streak: { days: profile.streak.days + 1, last: todayKey() } } : {}),
    })
    setPhase(completed ? 'done' : 'ended')
  }

  const resume = () => setPhase('running')

  // Time's up, or the pause ran out.
  useEffect(() => {
    if (!total) return
    if (phase === 'running' && left <= 0) finish(true, 0)
    if (phase === 'paused' && pauseLeft <= 0) resume()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, left, pauseLeft])

  // DEV: "Finish break now".
  useEffect(() => {
    if (dev.finishSignal !== finishSignal && (phase === 'running' || phase === 'paused')) finish(true, 0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dev.finishSignal])

  // DEV: "Skip 1 min" / "Skip to 0:05".
  useEffect(() => {
    if (dev.skip.n === skipSignal || (phase !== 'running' && phase !== 'paused')) return
    setLeft((l) => (dev.skip.ms < 0 ? Math.min(l, 5000) : Math.max(0, l - dev.skip.ms)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dev.skip.n])

  if (!card || !state.minutes) return <Navigate to="/draw" replace />

  const pause = () => {
    if (phase !== 'running') return
    if (profile.seeds < PAUSE_COST) return toast(`Pausing costs ${PAUSE_COST} Seeds. You have ${profile.seeds}.`)
    update({ seeds: profile.seeds - PAUSE_COST })
    setSpent((s) => s + PAUSE_COST)
    setPauseLeft(PAUSE_MAX_MS)
    setPhase('paused')
  }

  const endEarly = () => {
    if (!confirmEnd) {
      setConfirmEnd(true)
      confirmTimer.current = window.setTimeout(() => setConfirmEnd(false), CONFIRM_MS)
      return
    }
    window.clearTimeout(confirmTimer.current)
    finish(false, remaining)
  }

  const cat = categoryById(card.category)
  const t = CARD_THEME[card.category]
  const style = { '--sky': t.sky, '--hill': t.hill, '--hill2': t.hill2, '--ink': t.ink, '--tile': cat.tile, '--tone': cat.color } as CSSProperties
  const hint = card.title === 'Sun Break' ? 'Set your phone down and enjoy the sunshine.' : HINT[card.category]

  if (phase === 'done' || phase === 'ended') {
    const done = phase === 'done'
    const took = Math.max(1, Math.round(elapsed / 60_000))
    return (
      <main className="screen break-screen break-screen--done" style={style}>
        <BreakScene category={card.category} />
        <h1 className="break__title">{done ? 'Break Complete!' : 'Break Ended'}</h1>
        {!done && <p className="break__hint">Every little break counts. Nice one!</p>}
        <div className="done-buddy">
          <svg viewBox="0 0 200 250" aria-hidden="true" className="done-buddy__art">
            <ellipse className="done-buddy__shadow" cx="100" cy="238" rx="56" ry="8" fill="#000" opacity=".12" />
            <g className="done-buddy__jump">
              <Mascot mood="excited" x={0} y={0} width={200} expression={done ? 'idle' : 'happy'} />
            </g>
          </svg>
        </div>
        <ul className="done-list">
          <li className="done-row">
            <span className="done-row__icon" style={{ background: cat.tile }}><CategoryIcon id={card.category} size={20} /></span>
            <div>
              <p className="done-row__title">{card.title}</p>
              <p className="done-row__sub">{cat.label}</p>
            </div>
            <span className="done-row__time">⏱ {done ? state.minutes : took} min</span>
          </li>
          {done && (
            <li className="done-row done-row--quest">
              <span className="done-row__chest"><Chest tier="common" /></span>
              <div>
                <p className="done-row__title">Daily quest complete</p>
                <p className="done-row__sub">Finish an activity</p>
              </div>
              <span className="done-row__check" aria-label="Done">✓</span>
            </li>
          )}
          {xpGained > 0 && (
            <li className="done-row done-row--xp">
              <span className="done-row__icon done-row__icon--xp"><XpIcon size={22} /></span>
              <div>
                <p className="done-row__title">+{xpShown} XP</p>
                <p className="done-row__sub">
                  {state.halved
                    ? `½ XP: 3–10 min picked over ${SHORT_FREE_PER_WEEK} times this week`
                    : done ? `${xpGained - 15} for your minutes + 15 for finishing` : 'For the minutes you took'}
                </p>
              </div>
            </li>
          )}
          {unlocked && (
            <li className="done-row done-row--unlock">
              <span className="done-row__icon done-row__icon--unlock" aria-hidden="true">🔓</span>
              <div>
                <p className="done-row__title">Apps unlocked for today</p>
                <p className="done-row__sub">Open until 6:00 AM tomorrow</p>
              </div>
            </li>
          )}
          {spent > 0 && (
            <li className="done-row done-row--seeds">
              <span className="done-row__icon"><SeedIcon size={20} /></span>
              <div>
                <p className="done-row__title">{spent} Seeds spent on pauses</p>
              </div>
            </li>
          )}
        </ul>
        {logIndex >= 0 && <ProofBox index={logIndex} />}
        <button type="button" className="btn btn--lime break__cta" onClick={() => navigate(streakFrom !== null ? '/streak' : '/home', { replace: true, state: { from: streakFrom } })}>
          Continue
        </button>
      </main>
    )
  }

  const progress = total ? remaining / total : 0
  const R = 96
  const C = 2 * Math.PI * R

  return (
    <main className={`screen break-screen is-${phase}`} style={style}>
      <BreakScene category={card.category} />
      <h1 className="break__title">{card.title}</h1>
      <p className="break__hint">{hint}</p>

      <div className="timer" role="timer" aria-label={`${mmss(remaining)} remaining${phase === 'paused' ? ', paused' : ''}`}>
        <svg className="timer__ring" viewBox="0 0 240 240" aria-hidden="true">
          <circle cx="120" cy="120" r="116" fill="#FFF3C4" opacity=".7" />
          <circle cx="120" cy="120" r="106" fill="#FFE59A" opacity=".8" />
          <circle cx="120" cy="120" r={R} fill="#FFFBEA" stroke="#EFE4C2" strokeWidth="10" />
          <circle
            className="timer__progress"
            cx="120"
            cy="120"
            r={R}
            fill="none"
            stroke="#8DC63F"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${C * progress} ${C}`}
            transform="rotate(-90 120 120)"
          />
        </svg>
        <div className="timer__text" aria-hidden="true">
          <span className="timer__time">{mmss(remaining)}</span>
          {phase === 'paused' ? <span className="timer__paused">❚❚ Paused</span> : <span className="timer__label">remaining</span>}
        </div>
      </div>

      <div className="break-actions">
        <button type="button" className={`break-btn break-btn--end ${confirmEnd ? 'is-confirm' : ''}`} onClick={endEarly}>
          {confirmEnd ? 'Tap again to end' : 'End Break Early'}
        </button>
        {phase === 'running' ? (
          <button type="button" className="break-btn break-btn--pause" onClick={pause} aria-label={PAUSE_COST ? `Pause for up to 1 minute, costs ${PAUSE_COST} Seeds` : 'Pause for up to 1 minute, free with Bloom'}>
            <span className="break-btn__pause-icon" aria-hidden="true">❚❚</span>
            <span className="break-btn__stack">
              <strong>Pause</strong>
              <small>1 min max</small>
            </span>
            <span className="break-btn__cost">{PAUSE_COST ? <><SeedIcon size={13} /> {PAUSE_COST} Seeds</> : '🌸 Free'}</span>
          </button>
        ) : (
          <button type="button" className="btn btn--lime break-btn--resume" onClick={resume}>
            ▶ Resume break
          </button>
        )}
      </div>

      {phase === 'paused' && (
        <div className="auto-resume" role="status">
          <span className="auto-resume__icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
          </span>
          <div>
            <p className="auto-resume__title">Auto-Resume in</p>
            <p className="auto-resume__sub">{spent} Seeds spent</p>
          </div>
          <span className="auto-resume__time">{mmss(autoResumeIn)}</span>
        </div>
      )}

      {/* Sprout doing the activity while the timer runs (it freezes while paused) */}
      <div className="break-act" aria-hidden="true">
        <CardScene activity={card} bare />
      </div>
    </main>
  )
}

/** Sky with turning sun rays, clouds, sparkles and flowery hills behind the break — plus moving extras for the category. */
function BreakScene({ category }: { category: CategoryId }) {
  const daisy = (x: number, y: number, s = 1, delay = 0) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="amb-sway" style={{ animationDelay: `${delay}s` }}>
        <path d="M0 6v10" stroke="#7CB342" strokeWidth="2" />
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={Math.sin((a * Math.PI) / 180) * 5} rx="3.6" ry="2.6" transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 5} ${Math.sin((a * Math.PI) / 180) * 5})`} fill="#fff" />
        ))}
        <circle r="3" fill="#FFC93C" />
      </g>
    </g>
  )
  const star = (x: number, y: number, r: number, c: string, dl: number) => (
    <path key={`${x}-${y}`} className="twinkle" style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${dl}s` }} d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`} fill={c} />
  )
  const dl = (s: number) => ({ animationDelay: `${s}s` })
  const butterfly = (c: string, c2: string) => (
    <g>
      <ellipse className="a-wing" cx="-4" cy="0" rx="5" ry="7" fill={c} />
      <ellipse className="a-wing" cx="4" cy="0" rx="5" ry="7" fill={c2} />
      <rect x="-1" y="-6" width="2" height="12" rx="1" fill="#2F2B45" />
    </g>
  )
  const birds = (y: number, delay: number) => (
    <g className="amb-fly-across" style={dl(delay)}>
      {[0, 16, 30].map((dx, i) => (
        <g key={i} transform={`translate(${dx} ${y + (i % 2) * 8})`}>
          <path className="a-flap" d="M-7 0q3.5-5 7 0q3.5-5 7 0" stroke="#5A5478" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>
      ))}
    </g>
  )

  // Things in the sky / floating around, by category.
  const extras: Record<CategoryId, ReactNode> = {
    nature: (
      <>
        {birds(120, 0)}
        <g className="amb-flutter" style={dl(0)}><g transform="translate(70 420)">{butterfly('#F7A7C4', '#F27D8E')}</g></g>
        <g className="amb-flutter amb-flutter--2" style={dl(-3)}><g transform="translate(300 380)">{butterfly('#B49BF0', '#9B7BE8')}</g></g>
      </>
    ),
    drawing: (
      <>
        {[['#F27D8E', 60], ['#6FB8F0', 140], ['#FFC93C', 230], ['#7CCB6B', 310], ['#9B7BE8', 180]].map(([c, x], i) => (
          <g key={i} className="amb-drift-down" style={dl(i * 1.6)}>
            <path d={`M${x} 60c5 0 9 4 9 9s-4 9-9 9-7-5-9-9 4-9 9-9z`} fill={c as string} opacity=".85" />
          </g>
        ))}
        <g className="amb-plane"><path d="M0 0l26-8-10 14z" fill="#fff" stroke="#C9B6F3" strokeWidth="1.6" strokeLinejoin="round" transform="translate(-30 160)" /></g>
      </>
    ),
    music: (
      <>
        {[['#6B45D1', 0], ['#F27D8E', 1.4], ['#3F86DB', 2.8], ['#E8762E', 4.2], ['#58A12B', 5.6]].map(([c, delay], i) => (
          <g key={i} className="amb-note-across" style={dl(delay as number)}>
            <g fill={c as string} transform={`translate(0 ${110 + (i % 3) * 60})`}>
              <ellipse cx="0" cy="12" rx="6" ry="4.5" />
              <rect x="4" y="-6" width="2.6" height="18" />
              <path d="M4 -6q9 3 10 10q-3-5-10-5z" />
            </g>
          </g>
        ))}
      </>
    ),
    writing: (
      <>
        <g className="amb-plane amb-plane--loop"><path d="M0 0l30-9-12 16z" fill="#fff" stroke="#EBA866" strokeWidth="1.6" strokeLinejoin="round" transform="translate(-30 140)" /></g>
        {[0, 2.5, 5].map((delay, i) => (
          <g key={i} className="amb-drift-down" style={dl(delay)}>
            <g transform={`translate(${90 + i * 100} 60) rotate(${-10 + i * 10})`}>
              <rect x="-10" y="-7" width="20" height="14" rx="2" fill="#fff" stroke="#EBA866" strokeWidth="1.4" />
              <path d="M-10 -7l10 8 10-8" stroke="#EBA866" strokeWidth="1.4" fill="none" />
            </g>
          </g>
        ))}
      </>
    ),
    exploring: (
      <>
        <g className="amb-balloon">
          <g transform="translate(-40 150)">
            <path d="M0 -26a20 22 0 1 1 0.1 0z" fill="#F27D8E" />
            <path d="M-7 -24q7 -10 14 0M-12 -12h24" stroke="#fff" strokeWidth="2" fill="none" opacity=".7" />
            <path d="M-8 -3l3 10M8 -3l-3 10" stroke="#8A5A2B" strokeWidth="1.2" />
            <rect x="-6" y="7" width="12" height="9" rx="2" fill="#C48A52" />
          </g>
        </g>
        {birds(90, 2)}
      </>
    ),
    organizing: (
      <>
        {[60, 130, 210, 290, 340].map((x, i) => (
          <g key={x} className="amb-bubble" style={dl(i * 1.3)}>
            <circle cx={x} cy="520" r={6 + (i % 3) * 3} fill="#fff" fillOpacity=".35" stroke="#fff" strokeWidth="1.6" />
            <circle cx={x - 2} cy="517" r="1.6" fill="#fff" />
          </g>
        ))}
        {star(70, 140, 9, '#FFC93C', 0.3)}
        {star(320, 120, 7, '#FFC93C', 1.2)}
      </>
    ),
  }

  return (
    <svg className="break-scene" viewBox="0 0 390 844" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <defs>
        <linearGradient id="break-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFDF2" />
          <stop offset=".55" style={{ stopColor: 'var(--sky)' }} />
        </linearGradient>
      </defs>
      <rect width="390" height="844" fill="url(#break-sky)" />
      <g className="break-rays">
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d="M195 300L170 -400L220 -400Z" fill="#fff" opacity=".45" transform={`rotate(${i * 30} 195 300)`} />
        ))}
      </g>
      <g className="break-cloud" fill="#fff">
        <path d="M40 176a14 14 0 0 1 8-24 18 18 0 0 1 34 2 12 12 0 0 1 4 22z" />
        <path d="M300 184a12 12 0 0 1 7-20 15 15 0 0 1 29 2 10 10 0 0 1 3 18z" />
      </g>
      <g className="amb-cloud-slow" fill="#fff" opacity=".85">
        <path d="M52 372a12 12 0 0 1 7-20 15 15 0 0 1 29 2 10 10 0 0 1 3 18z" />
      </g>
      {star(296, 224, 13, '#B49BF0', 0)}
      {star(70, 340, 11, '#B49BF0', 0.6)}
      {star(286, 352, 12, '#B49BF0', 1.1)}
      {extras[category]}
      <path d="M0 468c100-34 200 8 390-24v400H0z" style={{ fill: 'var(--hill)' }} />
      <path d="M0 540c120-30 260 14 390-16v320H0z" style={{ fill: 'var(--hill2)' }} opacity=".75" />
      {daisy(300, 470, 1, 0)}
      {daisy(46, 520, 0.8, 0.6)}
      {daisy(340, 600, 1.1, 1.2)}
      {daisy(266, 720, 0.9, 0.3)}
      {daisy(120, 640, 0.8, 0.9)}
      <g className="amb-grass-break" stroke="#9DBF5E" strokeWidth="2" fill="none" strokeLinecap="round">
        {[[240, 776], [150, 700], [330, 680], [200, 620], [60, 600], [370, 760]].map(([x, y], i) => (
          <path key={i} className="amb-grass" style={dl(i * 0.35)} d={`M${x} ${y}l4 6 4-6`} />
        ))}
      </g>
      {/* pollen floating up */}
      {[[80, 700], [170, 760], [250, 680], [330, 740], [120, 600], [290, 560]].map(([x, y], i) => (
        <circle key={i} className="amb-pollen" style={dl(i * 0.9)} cx={x} cy={y} r="2.4" fill="#fff" />
      ))}
    </svg>
  )
}
