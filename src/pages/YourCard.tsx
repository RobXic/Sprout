import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import CardScene, { CARD_THEME } from '../components/CardScene'
import { CATEGORIES, CategoryIcon, categoryById, type CategoryId } from '../components/categories'
import { ACTIVITIES, pickMinutes, rangeById } from '../components/activities'
import { contextOf, drawSmart, reasonFor } from '../components/habits'
import { REDRAWS_PER_DAY, SHORT_FREE_PER_WEEK, redrawsLeft, todayKey, useProfile } from '../components/Profile'
import { useToast } from '../components/Toast'
import { useCountUp } from '../components/useCountUp'

type CardState = { activity?: string; minutes?: number; surprise?: boolean; halved?: boolean }

const SWAP_MS = 450 // the old card flies off before the new one deals in

/**
 * "Your Card": the activity Sprout drew, with the break length it picked.
 * "Start your break" starts the timer; "Draw a different card" deals a new one
 * with the same category (or Surprise me) and time range, up to REDRAWS_PER_DAY times a day.
 */
export default function YourCard() {
  const navigate = useNavigate()
  const location = useLocation()
  const { profile, update } = useProfile()
  const toast = useToast()
  const left = redrawsLeft(profile)
  const state = (location.state ?? {}) as CardState
  const card = ACTIVITIES.find((a) => a.id === state.activity)
  const range = card ? rangeById(card.range) : null
  // The minutes roll up from the bottom of the range, like Sprout picking a number.
  const minutes = useCountUp(state.minutes ?? 0, { start: range?.min ?? 0, duration: 800, delay: 650 })
  const [round, setRound] = useState(0) // bumps per new card so it deals in again
  const [swapping, setSwapping] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const tilt = useRef<HTMLDivElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  if (!card || !range || !state.minutes) return <Navigate to="/draw" replace />

  const cat = categoryById(card.category)
  const t = CARD_THEME[card.category]
  const style = { '--card': t.card, '--edge': t.edge, '--ink': t.ink, '--tile': cat.tile, '--tone': cat.color } as CSSProperties

  // The card leans toward your finger or mouse (skipped for reduced motion).
  const onTilt = (e: PointerEvent<HTMLDivElement>) => {
    const el = tilt.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(800px) rotateY(${x * 14}deg) rotateX(${-y * 12}deg)`
  }
  const endTilt = () => {
    if (tilt.current) tilt.current.style.transform = ''
  }

  const prefs = profile.cardPrefs ?? { fav: [], skip: [] }
  const reason = card ? reasonFor(card, contextOf(profile), prefs.fav) : undefined
  const drawAgain = (free = false) => {
    if (swapping) return
    if (!free && left <= 0) return toast(`You’ve used all ${REDRAWS_PER_DAY} redraws today. New ones tomorrow! 🌱`)
    if (!free && !profile.bloom) update({ redraws: { day: todayKey(), used: REDRAWS_PER_DAY - left + 1 } })
    setSwapping(true)
    timer.current = window.setTimeout(() => {
      const saved: CategoryId[] = profile.interests?.length ? profile.interests : CATEGORIES.map((c) => c.id)
      const others = saved.filter((c) => c !== card.category)
      const nextCat = state.surprise ? (others.length ? others : saved)[Math.floor(Math.random() * (others.length ? others : saved).length)] : card.category
      // Never deal the same card again (a redraw is precious).
      const next = drawSmart(nextCat, card.range, profile, card.id)
      // Keep the new card in this history entry, so Back and Forward show it.
      navigate(location.pathname, { replace: true, state: { ...state, activity: next.id, minutes: pickMinutes(card.range) } })
      setRound((r) => r + 1)
      setSwapping(false)
    }, SWAP_MS)
  }

  return (
    <main className="screen yourcard" style={style}>
      <header className="screen__top yourcard__top">
        <BackButton fallback="/draw" />
        <p className="yourcard__heading">Your Card</p>
      </header>

      <div className={`card-stack ${swapping ? 'is-swapping' : ''}`}>
        <svg className="card-stack__sparkles" viewBox="0 0 340 360" preserveAspectRatio="none" aria-hidden="true">
          <path className="twinkle" style={{ transformOrigin: '22px 84px' }} d="M22 72q0 12 10 12-10 0-10 12 0-12-10-12 10 0 10-12z" fill="#A98BEB" />
          <path className="twinkle" style={{ transformOrigin: '310px 30px', animationDelay: '.5s' }} d="M310 18q0 12 10 12-10 0-10 12 0-12-10-12 10 0 10-12z" fill="#FFC93C" />
          <path className="twinkle" style={{ transformOrigin: '318px 290px', animationDelay: '1s' }} d="M318 280q0 10 9 10-9 0-9 10 0-10-9-10 9 0 9-10z" fill="#9AD14A" />
          <circle cx="22" cy="270" r="5" fill="#C9B6F3" />
        </svg>
        <div className="stack-card stack-card--l" />
        <div className="stack-card stack-card--r" />
        <div ref={tilt} className="card-tilt" onPointerMove={onTilt} onPointerLeave={endTilt} onPointerUp={endTilt}>
        <article key={round} className="big-card" aria-labelledby="card-title">
          <span className="big-card__frame" aria-hidden="true" />
          <div className="big-card__top">
            <span className="big-card__chip">
              <CategoryIcon id={card.category} size={15} /> {cat.label}
            </span>
            <span className="big-card__chip big-card__chip--time">
              <ClockIcon size={13} /> {state.minutes} min
            </span>
          </div>
          <h1 id="card-title" className="big-card__title">{card.title}</h1>
          <div className="big-card__scene">
            <CardScene key={card.id} activity={card} />
          </div>
          <p className="big-card__text">{card.text}</p>
        </article>
        </div>
      </div>

      {reason && (
        <div className="cardprefs">
          <span key={card.id} className="cardprefs__why">{reason}</span>
        </div>
      )}

      <h2 className="draw-label yourcard__label">Break length</h2>
      <div className="length">
        <span className="length__icon"><ClockIcon size={24} /></span>
        <p className="length__value" aria-label={`${state.minutes} minutes`}>
          <strong aria-hidden="true">{minutes}</strong>
          <span aria-hidden="true">min</span>
        </p>
        <div className="length__range">
          <span>Your range</span>
          <strong>{range.label}</strong>
        </div>
      </div>
      <p className="length__note">Sprout picked this length from your range.</p>

      <p className="sr-only" role="status">{round > 0 && !swapping ? `New card: ${card.title}, ${state.minutes} minutes.` : ''}</p>

      {state.halved && <p className="short-note is-over yourcard__half">½ XP · you’ve used this week’s {SHORT_FREE_PER_WEEK} full-XP short breaks</p>}
      <button
        type="button"
        className="btn btn--lime yourcard__cta"
        onClick={() => navigate('/break', { state: { activity: card.id, minutes: state.minutes, halved: state.halved } })}
        disabled={swapping}
      >
        Start your break
      </button>
      <button
        type="button"
        className={`link link--strong yourcard__again ${left <= 0 ? 'is-out' : ''}`}
        onClick={() => drawAgain()}
        disabled={swapping}
        aria-label={profile.bloom ? 'Draw a different card (unlimited with Bloom)' : left > 0 ? `Draw a different card, ${left} of ${REDRAWS_PER_DAY} left today` : 'No redraws left today'}
      >
        {swapping ? 'Shuffling…' : left > 0 ? '↻ Draw a different card' : '🔒 No redraws left today'}
        {!profile.bloom && <span className="yourcard__left" aria-hidden="true">
          {Array.from({ length: REDRAWS_PER_DAY }, (_, i) => (
            <span key={i} className={i < left ? 'is-on' : ''} />
          ))}
        </span>}
      </button>
      <p className="yourcard__left-text">
        {profile.bloom ? '🌸 Unlimited redraws with Bloom' : left > 0 ? `${left} of ${REDRAWS_PER_DAY} left today` : (
          <>New redraws tomorrow · <button type="button" className="yourcard__bloom" onClick={() => navigate('/bloom')}>Get unlimited with Bloom</button></>
        )}
      </p>
    </main>
  )
}

function ClockIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}
