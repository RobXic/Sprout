import { useEffect, useState, type CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import LeagueBadge from '../components/LeagueBadge'
import { LEAGUES, type LeagueId } from '../components/league'

/**
 * Full-screen league change. Up: your old trophy, the ladder sliding up to the new league, then
 * the new trophy bursting in with light rays, a flash and confetti. Down: gentler: the trophy
 * cracks and slips away, the ladder slides back, the lower trophy drops in with a thud and a
 * puff of dust, and a few drops fall; the message is encouraging.
 */
type Phase = 'old' | 'slide' | 'burst' | 'done'
const SLOT = 96 // px between trophies on the ladder

export default function LeagueUp() {
  const navigate = useNavigate()
  const { state } = useLocation() as { state: { from?: LeagueId; to?: LeagueId } | null }
  const from = LEAGUES.findIndex((l) => l.id === state?.from)
  const to = LEAGUES.findIndex((l) => l.id === state?.to)
  const [phase, setPhase] = useState<Phase>('old')
  const down = to < from

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const steps: [Phase, number][] = reduce ? [['done', 0]] : [['slide', 900], ['burst', 2000], ['done', 2700]]
    const timers = steps.map(([p, ms]) => window.setTimeout(() => setPhase(p), ms))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [])

  if (from < 0 || to < 0) return <Navigate to="/ranks" replace />
  const league = LEAGUES[to]
  const shown = phase === 'old' ? from : to
  const burst = phase === 'burst' || phase === 'done'

  return (
    <main className={`screen lup is-${phase} ${down ? 'lup--down' : ''}`} style={{ '--c1': league.c1, '--c2': league.c2 } as CSSProperties}>
      <div className="lup__rays" aria-hidden="true" />
      <div className="lup__glow" aria-hidden="true" />

      {/* the ladder: trophies slide along from the old league to the new one */}
      <div className="lup__ladder" aria-hidden="true">
        <div className="lup__track" style={{ transform: `translateX(${-shown * SLOT}px)` }}>
          {LEAGUES.map((l, i) => (
            <span key={l.id} className={`lup__rung ${i === to ? 'is-new' : ''} ${i === from ? 'is-old' : ''}`} style={{ left: i * SLOT }}>
              <LeagueBadge league={l.id} size={i === shown ? 64 : 44} locked={i > (burst ? to : from) || (down && burst && i === from)} />
            </span>
          ))}
        </div>
      </div>

      <div className="lup__hero" aria-hidden="true">
        {burst ? (
          <span key="new" className="lup__badge lup__badge--new"><LeagueBadge league={league.id} size={170} /></span>
        ) : (
          <span key="old" className="lup__badge lup__badge--old"><LeagueBadge league={LEAGUES[from].id} size={140} /></span>
        )}
        {burst && !down && <span className="lup__flash" />}
        {burst && down && <span className="lup__dust" />}
        {burst && down && Array.from({ length: 12 }, (_, i) => <i key={`d${i}`} className="lup__drop" style={{ left: `${8 + ((i * 37) % 84)}%`, animationDelay: `${(i % 6) * 0.25}s` }} />)}
        {burst &&
          !down &&
          Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              className="lup__confetti"
              style={{ '--a': `${(i / 28) * 360}deg`, '--d': `${130 + (i % 5) * 34}px`, '--c': ['#FFE27A', '#fff', league.c2, '#F27D8E', '#7CCB6B'][i % 5], animationDelay: `${(i % 4) * 0.04}s` } as CSSProperties}
            />
          ))}
      </div>

      <div className="lup__text" role="status">
        {burst && (
          <>
            <p className="lup__kicker">{down ? 'NEW WEEK, NEW START' : 'PROMOTED!'}</p>
            <h1 className="lup__title">{down ? `Back to ${league.name}` : `${league.name} League`}</h1>
            <p className="lup__sub">
              {down
                ? `You finished in the bottom 3 last week. Take a few breaks to earn XP and climb back to ${LEAGUES[from].name}. You've got this! 🌱`
                : `You finished in the top 5 last week. League ${to + 1} of ${LEAGUES.length}, keep going!`}
            </p>
          </>
        )}
      </div>

      <button type="button" className={`btn btn--lime lup__cta ${phase === 'done' ? 'is-in' : ''}`} onClick={() => navigate('/ranks', { replace: true })} disabled={phase !== 'done'}>
        CONTINUE
      </button>
    </main>
  )
}
