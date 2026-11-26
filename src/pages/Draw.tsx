import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import TabBar from '../components/TabBar'
import AppHeader from '../components/AppHeader'
import { useStuck } from '../components/useStuck'
import { SHORT_FREE_PER_WEEK, SHORT_RANGE, settingsOf, shortPicksThisWeek, useProfile, weekKey } from '../components/Profile'
import { CATEGORIES, CategoryIcon, categoryById, type CategoryId } from '../components/categories'
import { TIME_RANGES, pickMinutes, type TimeRange } from '../components/activities'
import { contextOf, drawSmart } from '../components/habits'
import Tip from '../components/Tips'

const SHUFFLE_MS = 1300 // the cards shuffle…
const DEAL_MS = 380 // …then the front card zooms up before "Your Card" opens

type Phase = 'idle' | 'shuffling' | 'dealing'


// Same order as the design: Drawing, Music, Nature / Writing, Exploring, Organizing.
const GRID_ORDER: CategoryId[] = ['drawing', 'music', 'nature', 'writing', 'exploring', 'organizing']

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)]

export default function Draw() {
  const navigate = useNavigate()
  const { profile, update } = useProfile()
  const shortUsed = shortPicksThisWeek(profile)
  const [sentinel, stuck] = useStuck()
  // "Surprise me" draws from the interests picked during setup (or from everything).
  const saved: CategoryId[] = profile.interests?.length ? profile.interests : CATEGORIES.map((c) => c.id)
  const [surprise, setSurprise] = useState(false)
  const [category, setCategory] = useState<CategoryId>(profile.interests?.[0] ?? 'nature')
  const [range, setRange] = useState<TimeRange>(() => settingsOf(profile).breakRange)
  const [phase, setPhase] = useState<Phase>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const draw = () => {
    if (phase !== 'idle') return
    setPhase('shuffling')
    timer.current = window.setTimeout(() => {
      const cat = surprise ? pick(saved) : category
      const next = drawSmart(cat, range, profile)
      // Picking the shortest length too often in a week halves that break's rewards.
      let halved = false
      if (range === SHORT_RANGE) {
        const n = shortUsed + 1
        halved = n > SHORT_FREE_PER_WEEK
        update({ shortPicks: { week: weekKey(), n } })
      }
      setPhase('dealing')
      timer.current = window.setTimeout(
        () => navigate('/card', { state: { activity: next.id, minutes: pickMinutes(range), surprise, halved } }),
        DEAL_MS,
      )
    }, SHUFFLE_MS)
  }

  const chooseCategory = (id: CategoryId) => {
    setSurprise(false)
    setCategory(id)
  }

  return (
    <>
      <main className="screen home draw">
        <div ref={sentinel} className="home__sentinel" aria-hidden="true" />
        <AppHeader stuck={stuck} />

        <h1 className="draw__title">Draw a card</h1>
        <ContextChips />
        <Tip id="draw" title="Draw your break" text="Pick a category and a time range, then draw. Sprout picks a fun offline activity for you. Longer breaks earn more XP!" />

        {/* Tapping the cards also draws (a touch shortcut; the button below is the accessible control). */}
        <div className={`draw-hero is-${phase}`} style={cardBack(surprise ? undefined : category)} onClick={phase === 'idle' ? draw : undefined}>
          <DrawStage />
        </div>
        <p className="sr-only" role="status">
          {phase === 'idle' ? '' : 'Shuffling…'}
        </p>

        <div className="draw-head">
          <h2 className="draw-label" id="cat-label">Category</h2>
          <button
            type="button"
            className={`surprise ${surprise ? 'is-on' : ''}`}
            aria-pressed={surprise}
            onClick={() => setSurprise(!surprise)}
          >
            <span className="surprise__icon"><ShuffleIcon /></span>
            <span className="surprise__text">
              <strong>Surprise me</strong>
              <small>saved interests</small>
            </span>
            <span className="surprise__radio" aria-hidden="true" />
          </button>
        </div>

        <div className="draw-cats" role="group" aria-labelledby="cat-label">
          {GRID_ORDER.map(categoryById).map((c) => {
            const on = !surprise && category === c.id
            return (
              <button
                key={c.id}
                type="button"
                className={`draw-cat ${on ? 'is-on' : ''} ${surprise && saved.includes(c.id) ? 'is-maybe' : ''}`}
                style={{ '--tile': c.tile } as CSSProperties}
                aria-pressed={on}
                onClick={() => chooseCategory(c.id)}
              >
                <span className="draw-cat__icon"><CategoryIcon id={c.id} size={18} /></span>
                {c.label}
                {on && <span className="draw-cat__check" aria-hidden="true"><Tick /></span>}
              </button>
            )
          })}
        </div>

        <h2 className="draw-label" id="time-label">Time range</h2>
        <div className="draw-times" role="group" aria-labelledby="time-label">
          {TIME_RANGES.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`draw-time ${range === t.id ? 'is-on' : ''}`}
              aria-pressed={range === t.id}
              onClick={() => setRange(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {range === SHORT_RANGE && (
          <p className={`short-note ${shortUsed >= SHORT_FREE_PER_WEEK ? 'is-over' : ''}`} role="status">
            {shortUsed >= SHORT_FREE_PER_WEEK ? (
              <>⚠️ You’ve picked 3–10 min {shortUsed} times this week. <strong>This break earns ½ XP.</strong> Pick 10 min or longer for full rewards.</>
            ) : (
              <>
                <span className="short-note__dots" aria-hidden="true">
                  {Array.from({ length: SHORT_FREE_PER_WEEK }, (_, i) => <i key={i} className={i < shortUsed ? 'is-used' : ''} />)}
                </span>
                Short breaks at full XP this week: <strong>{SHORT_FREE_PER_WEEK - shortUsed} of {SHORT_FREE_PER_WEEK} left</strong>
              </>
            )}
          </p>
        )}
        <button type="button" className="btn btn--lime draw-cta" onClick={draw} disabled={phase !== 'idle'}>
          {phase !== 'idle' ? <span className="spinner spinner--dark" aria-label="Shuffling" /> : 'Draw my card'}
        </button>
      </main>
      <TabBar active="draw" />
    </>
  )
}

/** Three fanned cards; when you draw they shuffle and the green one zooms up. */
function DrawStage() {
  return (
    <>
      <div className="draw-hero__glow" />
      <div className="draw-hero__shadow" />
      <svg className="draw-hero__sparkles" viewBox="0 0 340 250" preserveAspectRatio="none" aria-hidden="true">
        <path className="twinkle" style={{ transformOrigin: '70px 86px' }} d="M70 72q0 14 12 14-12 0-12 14 0-14-12-14 12 0 12-14z" fill="#A98BEB" />
        <path className="twinkle" style={{ transformOrigin: '96px 150px', animationDelay: '.6s' }} d="M96 140q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10z" fill="#A98BEB" />
        <path className="twinkle" style={{ transformOrigin: '86px 196px', animationDelay: '1.1s' }} d="M86 188q0 8 7 8-7 0-7 8 0-8-7-8 7 0 7-8z" fill="#C9B6F3" />
        <path className="twinkle" style={{ transformOrigin: '284px 40px', animationDelay: '.3s' }} d="M284 26q0 14 12 14-12 0-12 14 0-14-12-14 12 0 12-14z" fill="#FFC93C" />
        <path className="twinkle" style={{ transformOrigin: '250px 92px', animationDelay: '.9s' }} d="M250 82q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10z" fill="#FFC93C" />
      </svg>
      <div className="dcard dcard--left"><span /></div>
      <div className="dcard dcard--right"><span /></div>
      <div className="dcard dcard--front">
        <div className="dcard__flip">
          <div className="dcard__face dcard__face--front">
            <span className="dcard__frame" />
            <SproutEmblem />
          </div>
        </div>
      </div>
    </>
  )
}

/** Card-back colours for each category (body, edge, bottom edge, emblem, emblem ring); Surprise me stays Sprout green. */
const BACKS: Record<CategoryId | 'sprout', [string, string, string, string, string]> = {
  sprout: ['#b8e06a', '#7fb23a', '#6fa236', '#8FC24E', '#6FA236'],
  drawing: ['#B79CF2', '#8A68E0', '#6F4FCB', '#8F6FE3', '#6F4FCB'],
  music: ['#8DC0F5', '#4F94E0', '#3A78C4', '#5F9FE6', '#3A78C4'],
  writing: ['#FFC48A', '#E8913A', '#CC7424', '#EE9D4E', '#CC7424'],
  nature: ['#b8e06a', '#7fb23a', '#6fa236', '#8FC24E', '#6FA236'],
  exploring: ['#A6B0F2', '#6C7BDD', '#5463C6', '#7B88E2', '#5463C6'],
  organizing: ['#F5A7C6', '#DD6A98', '#C2507E', '#E57CA6', '#C2507E'],
}
const cardBack = (c?: CategoryId) => {
  const [body, edge, shadow, em, ring] = BACKS[c ?? 'sprout']
  return { '--cb': body, '--cb-edge': edge, '--cb-shadow': shadow, '--cb-em': em, '--cb-ring': ring } as CSSProperties
}

function SproutEmblem() {
  return (
    <svg className="dcard__emblem" viewBox="0 0 80 80" aria-hidden="true">
      <circle cx="40" cy="40" r="36" style={{ fill: 'var(--cb-em, #8FC24E)', transition: 'fill .35s' }} />
      <circle cx="40" cy="40" r="36" fill="none" style={{ stroke: 'var(--cb-ring, #6FA236)', transition: 'stroke .35s' }} strokeWidth="3" />
      <path d="M40 60V38" stroke="#F4FBE4" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 42c-2-10-10-16-20-14 1 10 9 16 20 14z" fill="#F4FBE4" />
      <path d="M40 38c2-11 11-17 22-15-1 11-10 17-22 15z" fill="#F4FBE4" />
      <path d="M32 61h16" stroke="#F4FBE4" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

function ShuffleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 7h3.5c2 0 3 1 4 2.5l3 5c1 1.5 2 2.5 4 2.5H21M3 17h3.5c2 0 3-1 4-2.5M13.5 9.5c1-1.5 2-2.5 4-2.5H21M18 4l3 3-3 3M18 14l3 3-3 3" />
    </svg>
  )
}

function Tick() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

const WEATHER_LABEL = { sunny: '☀️ Sunny', cloudy: '⛅ Cloudy', rainy: '🌧️ Rainy' } as const
const PART_LABEL = { morning: '🌅 Morning', afternoon: '🌤️ Afternoon', evening: '🌆 Evening', night: '🌙 Night' } as const

/** What Sprout is taking into account for this draw (weather and time of day), or how to turn it on. */
function ContextChips() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const c = contextOf(profile)
  if (!c.weather && !c.part)
    return (
      <button type="button" className="ctxchips ctxchips--off" onClick={() => navigate('/settings')}>
        ✨ Turn on weather &amp; time in Settings for smarter cards ›
      </button>
    )
  return (
    <p className="ctxchips" aria-label="Cards picked for right now">
      {c.weather && <span>{WEATHER_LABEL[c.weather]}</span>}
      {c.part && <span>{PART_LABEL[c.part]}</span>}
      <em>Cards picked for right now</em>
    </p>
  )
}
