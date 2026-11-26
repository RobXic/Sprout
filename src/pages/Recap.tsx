import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import { Mascot } from '../components/Illustrations'
import LeagueBadge from '../components/LeagueBadge'
import ShareSheet from '../components/ShareSheet'
import { CategoryIcon, categoryById, type CategoryId } from '../components/categories'
import { displayName, useProfile } from '../components/Profile'
import { useCountUp } from '../components/useCountUp'
import { addDays, keyOf, logFor } from '../components/progressData'
import { LEAGUES } from '../components/league'

const SLIDE_MS = 4500
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const BG = [
  'linear-gradient(160deg, #7B5BD6, #4A2FA0)',
  'linear-gradient(160deg, #2E9C6B, #1C5E43)',
  'linear-gradient(160deg, #E8762E, #B0441A)',
  'linear-gradient(160deg, #3F86DB, #1F4E9A)',
  'linear-gradient(160deg, #D24E83, #8A2452)',
  'linear-gradient(160deg, #E3A20E, #A8650A)',
  'linear-gradient(160deg, #4A2FA0, #1C1640)',
]

/** The weekly recap: a short, animated story of the last 7 days, ending with a shareable card. */
export default function Recap() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const [share, setShare] = useState(false)
  const [today] = useState(() => new Date())

  const w = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, k) => addDays(today, k - 6))
    const log = logFor(profile)
    const per = days.map((d) => log.filter((e) => e.date === keyOf(d)))
    const mins = per.map((es) => es.reduce((s, e) => s + e.minutes, 0))
    const all = per.flat()
    const cats: Partial<Record<CategoryId, number>> = {}
    all.forEach((e) => (cats[e.category] = (cats[e.category] ?? 0) + 1))
    const fav = (Object.entries(cats).sort((a, b) => b[1] - a[1])[0]?.[0] as CategoryId | undefined) ?? profile.interests?.[0] ?? 'nature'
    const best = mins.indexOf(Math.max(...mins))
    const moment = [...all].reverse().find((e) => e.photo || e.note)
    return { days, mins, total: mins.reduce((s, m) => s + m, 0), breaks: all.length, fav, favCount: cats[fav] ?? 0, best, moment, from: days[0], to: days[6] }
  }, [profile, today])
  const leagueIdx = LEAGUES.findIndex((l) => l.id === (profile.league ?? (profile.fresh ? 'seed' : 'bloom')))
  const league = LEAGUES[leagueIdx]
  const rank = profile.rankSeen
  const N = 7

  useEffect(() => {
    if (paused || share || i >= N - 1) return
    const t = window.setTimeout(() => setI((x) => Math.min(N - 1, x + 1)), SLIDE_MS)
    return () => window.clearTimeout(t)
  }, [i, paused, share])

  const total = useCountUp(i === 1 ? w.total : 0, { start: 0, duration: 1400, delay: 300 })
  const range = `${w.from.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${w.to.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
  const max = Math.max(10, ...w.mins)
  const cat = categoryById(w.fav)

  return (
    <main className="screen recap" style={{ background: BG[i] }} onPointerDown={() => setPaused(true)} onPointerUp={() => setPaused(false)} onPointerLeave={() => setPaused(false)}>
      <div className="recap__bars" aria-hidden="true">
        {Array.from({ length: N }, (_, k) => (
          <span key={k}><i className={k < i ? 'is-done' : k === i ? 'is-now' : ''} style={{ animationDuration: `${SLIDE_MS}ms`, animationPlayState: paused || share ? 'paused' : 'running' }} /></span>
        ))}
      </div>
      <button type="button" className="recap__close" aria-label="Close recap" onClick={() => navigate(-1)}>✕</button>
      <button type="button" className="recap__tap recap__tap--l" aria-label="Previous" onClick={() => setI((x) => Math.max(0, x - 1))} />
      <button type="button" className="recap__tap recap__tap--r" aria-label="Next" onClick={() => setI((x) => Math.min(N - 1, x + 1))} />

      <section key={i} className="recap__slide" aria-live="polite">
        {i === 0 && (
          <>
            <svg className="recap__buddy" viewBox="0 0 200 230" aria-hidden="true"><Mascot mood="excited" width={200} expression="cheer" /></svg>
            <p className="recap__kicker">{range}</p>
            <h1 className="recap__h">{displayName(profile) ? `${displayName(profile)}’s` : 'Your'} week in Sprout</h1>
            <p className="recap__p">Let’s look back at your breaks ✨</p>
          </>
        )}
        {i === 1 && (
          <>
            <p className="recap__kicker">Time offline</p>
            <p className="recap__big">{total}<small> min</small></p>
            <p className="recap__p">That’s about <strong>{Math.round(w.total / 3.5)} songs</strong> worth of time away from your screen.</p>
          </>
        )}
        {i === 2 && (
          <>
            <p className="recap__kicker">{w.breaks} {w.breaks === 1 ? 'break' : 'breaks'} this week</p>
            <div className="recap__chart" aria-label={`Minutes per day, best on ${DAY_LONG[w.days[w.best].getDay()]}`}>
              {w.mins.map((m, k) => (
                <span key={k} className={k === w.best && m > 0 ? 'is-best' : ''} style={{ '--h': m / max, '--k': k } as CSSProperties}>
                  <i />
                  <small>{DAY[w.days[k].getDay()]}</small>
                </span>
              ))}
            </div>
            <h2 className="recap__h">Best day: {DAY_LONG[w.days[w.best].getDay()]}</h2>
            <p className="recap__p">{w.mins[w.best]} minutes offline 💪</p>
          </>
        )}
        {i === 3 && (
          <>
            <p className="recap__kicker">Your favourite</p>
            <span className="recap__cat" style={{ background: cat.tile }}><CategoryIcon id={cat.id} size={64} /></span>
            <h2 className="recap__h">{cat.label}</h2>
            <p className="recap__p">{w.favCount ? `${w.favCount} ${cat.label.toLowerCase()} ${w.favCount === 1 ? 'break' : 'breaks'} this week` : 'Try a few more breaks next week!'}</p>
          </>
        )}
        {i === 4 && (
          <>
            <p className="recap__kicker">League</p>
            <span className="recap__league"><LeagueBadge league={league.id} size={120} /></span>
            <h2 className="recap__h">{league.name} League</h2>
            <p className="recap__p">{rank ? `You’re #${rank} with ${profile.xp} XP this week` : `${profile.xp} XP this week`}</p>
          </>
        )}
        {i === 5 && (
          <>
            <p className="recap__kicker">A moment from your week</p>
            {w.moment ? (
              <figure className="recap__moment">
                {w.moment.photo ? <img src={w.moment.photo} alt={w.moment.note || w.moment.title} /> : <span className="recap__quote" aria-hidden="true">“</span>}
                <figcaption>
                  {w.moment.note && <strong>“{w.moment.note}”</strong>}
                  <span>{w.moment.title}</span>
                </figcaption>
              </figure>
            ) : (
              <>
                <p className="recap__big">🔥 {profile.streak.days}</p>
                <p className="recap__p">day streak. Add a note or photo after your next break to see it here.</p>
              </>
            )}
          </>
        )}
        {i === 6 && (
          <>
            <p className="recap__kicker">{range}</p>
            <div className="recap__card">
              <div><strong>{w.total}</strong><span>min offline</span></div>
              <div><strong>{w.breaks}</strong><span>breaks</span></div>
              <div><strong>🔥 {profile.streak.days}</strong><span>day streak</span></div>
              <div><strong><CategoryIcon id={cat.id} size={22} /></strong><span>{cat.label}</span></div>
            </div>
            <h2 className="recap__h">See you next week! 🌱</h2>
            <div className="recap__btns">
              <button type="button" className="btn btn--lime" onClick={() => setShare(true)}>SHARE MY WEEK</button>
              <button type="button" className="recap__done" onClick={() => navigate('/home', { replace: true })}>Done</button>
            </div>
          </>
        )}
      </section>

      {share && (
        <ShareSheet
          onClose={() => setShare(false)}
          card={{
            big: `${w.total}`,
            label: 'minutes offline this week',
            emoji: '🌱',
            by: `${w.breaks} breaks · ${cat.label} was my favourite`,
            text: `🌱 My week on Sprout: ${w.total} minutes offline across ${w.breaks} breaks, mostly ${cat.label.toLowerCase()}! 🔥 ${profile.streak.days}-day streak`,
            file: 'sprout-weekly-recap',
          }}
        />
      )}
    </main>
  )
}
