import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useNavigate } from 'react-router-dom'
import TabBar from '../components/TabBar'
import LeagueBadge from '../components/LeagueBadge'
import XpIcon from '../components/XpIcon'
import { Mascot } from '../components/Illustrations'
import { CategoryIcon, categoryById } from '../components/categories'
import { displayName, useProfile } from '../components/Profile'
import { useCountUp } from '../components/useCountUp'
import { DEMOTE, LEAGUES, PROMOTE, daysLeft, rivals, type LeagueId, type Player } from '../components/league'
import { publicProfile } from '../components/people'
import BloomBadge from '../components/BloomBadge'
import Tip from '../components/Tips'

const ROW = 64 // px per leaderboard row (rows are positioned, so they can slide to new ranks)

/** Ranks: this week's league leaderboard, ordered by XP from breaks. */
export default function Ranks() {
  const navigate = useNavigate()
  const { profile, update } = useProfile()
  const [today] = useState(() => new Date())
  // A new account starts in the first league; the sample account is in Bloom.
  const league: LeagueId = profile.league ?? (profile.fresh ? 'seed' : 'bloom')
  const li = LEAGUES.findIndex((l) => l.id === league)
  const next = LEAGUES[li + 1]

  const myName = displayName(profile) ?? 'You'
  const you: Player = useMemo(
    () => ({ id: 'you', name: myName, xp: profile.xp, streak: profile.streak.days, color: '#C3EA3B', fav: profile.interests?.[0] ?? 'nature', you: true }),
    [myName, profile.xp, profile.streak.days, profile.interests],
  )
  const others = useMemo(() => rivals(league, today).sort((a, b) => b.xp - a.xp), [league, today])
  // Ties go to you, so a new XP total never shows you below someone with the same XP.
  const rankNow = others.filter((p) => p.xp > you.xp).length + 1

  // If you climbed since your last visit, start at the old spot and slide up.
  const [shownRank, setShownRank] = useState(profile.rankSeen && profile.rankSeen > rankNow ? profile.rankSeen : rankNow)
  const [climbed] = useState(() => Math.max(0, (profile.rankSeen ?? rankNow) - rankNow))
  const [banner, setBanner] = useState(false)
  const youRow = useRef<HTMLDivElement>(null)
  // Center the badge strip on your league.
  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = strip.current
    const cur = el?.querySelector<HTMLElement>('.is-current')
    if (el && cur) el.scrollLeft = cur.offsetLeft - el.clientWidth / 2 + cur.offsetWidth / 2
  }, [li])
  const smooth = () => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth') as ScrollBehavior
  useEffect(() => {
    if (shownRank !== rankNow) {
      // Show your old spot first, then slide up to the new one with the page following along.
      youRow.current?.scrollIntoView({ block: 'center' })
      const t = window.setTimeout(() => {
        setShownRank(rankNow)
        setBanner(true)
        window.setTimeout(() => youRow.current?.scrollIntoView({ block: 'center', behavior: smooth() }), 60)
      }, 1100)
      return () => window.clearTimeout(t)
    }
  }, [shownRank, rankNow])
  useEffect(() => {
    if (profile.rankSeen !== rankNow) update({ rankSeen: rankNow })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rankNow])

  const order = [...others]
  order.splice(shownRank - 1, 0, you)
  const n = order.length
  const xpShown = useCountUp(you.xp, { start: 0, duration: 900, delay: 300 })

  return (
    <>
      <main className="screen home ranks">
        <header className="ranks__top">
          <div>
            <h1 className="ranks__title">{LEAGUES[li].name} League</h1>
            <p className="ranks__sub">
              League {li + 1} of {LEAGUES.length} · {next ? `top ${PROMOTE} move up to ${next.name}` : 'the top league!'}
            </p>
          </div>
          <span className="ranks__time">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
            {daysLeft(today)} {daysLeft(today) === 1 ? 'DAY' : 'DAYS'}
          </span>
        </header>

        <div className="leagues" ref={strip} aria-label={`Leagues: you're in league ${li + 1} of ${LEAGUES.length}`}>
          {LEAGUES.map((l, i) => (
            <div key={l.id} className={`leagues__item ${i === li ? 'is-current' : ''} ${i < li ? 'is-done' : ''}`} title={`${l.name} League`} style={{ '--i': i } as CSSProperties}>
              <LeagueBadge league={l.id} size={i === li ? 74 : 46} locked={i > li} />
              <span>{l.name}</span>
              <small>{i + 1}</small>
            </div>
          ))}
        </div>

        <Tip id="ranks" title="Climb the league" text="Breaks earn XP. Finish the week in the top 5 to move up a league. Tap anyone to see their profile." />
        <section className="you-card" aria-label="Your rank">
          <svg className="you-card__buddy" viewBox="0 0 200 230" aria-hidden="true">
            <Mascot mood="excited" width={200} expression={rankNow <= PROMOTE ? 'cheer' : 'happy'} />
          </svg>
          <div className="you-card__text">
            <p className="you-card__rank">
              You’re <strong>#{shownRank}</strong>
              {shownRank <= PROMOTE ? ' · in the promotion zone!' : shownRank > n - DEMOTE ? ' · in the danger zone' : ''}
            </p>
            <p className="you-card__xp">
              <XpIcon size={18} /> {xpShown} XP this week
            </p>
            <p className="you-card__hint">Earn XP with breaks: 10 XP a minute + 15 for finishing.</p>
          </div>
          <button type="button" className="btn btn--lime btn--small you-card__cta" onClick={() => navigate('/draw')}>
            Earn XP
          </button>
        </section>

        {banner && climbed > 0 && (
          <p className="climb" role="status">
            🎉 You moved up {climbed} {climbed === 1 ? 'place' : 'places'}!
          </p>
        )}

        <div className="board" style={{ height: n * ROW }} role="list" aria-label={`${LEAGUES[li].name} League leaderboard`}>
          {order.map((p, i) => {
            const zone = i < PROMOTE ? 'up' : i >= n - DEMOTE ? 'down' : ''
            const c = categoryById(p.fav)
            return (
              <div
                key={p.id}
                ref={p.you ? youRow : undefined}
                role="listitem"
                className={`row ${p.you ? 'is-you' : ''} ${zone ? `is-${zone}` : ''}`}
                style={{ top: i * ROW, '--i': i } as CSSProperties}
                onClick={() => (p.you ? navigate('/profile') : navigate(`/u/${p.id}`, { state: { player: p, league } }))}
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && (p.you ? navigate('/profile') : navigate(`/u/${p.id}`, { state: { player: p, league } }))}
                aria-label={`${i + 1}. ${p.you ? `${p.name} (you)` : p.name}, ${p.xp} XP`}
              >
                <span className={`row__rank ${i < 3 ? `medal medal--${i + 1}` : ''}`}>{i + 1}</span>
                <span className="row__avatar" style={{ background: p.you ? '#EAF8C8' : p.color }}>
                  {p.you ? (
                    <svg viewBox="22 30 156 140" aria-hidden="true"><Mascot mood="excited" width={200} /></svg>
                  ) : (
                    p.name[0]
                  )}
                  <span className="row__fav" style={{ background: c.tile }}><CategoryIcon id={c.id} size={11} /></span>
                </span>
                <span className="row__who">
                  <span className="row__name">
                    {p.you && p.name !== 'You' ? `${p.name} (you)` : p.name}
                    {(p.you ? !!profile.bloom : publicProfile(p, league).bloom) && <BloomBadge size="sm" />}
                  </span>
                  <span className="row__streak">🔥 {p.streak} {p.streak === 1 ? 'day' : 'days'}</span>
                </span>
                <span className="row__xp">{p.xp} XP</span>
                {zone === 'up' && i === PROMOTE - 1 && <span className="row__line row__line--up">▲ Promotion zone</span>}
                {zone === 'down' && i === n - DEMOTE && <span className="row__line row__line--down">▼ Demotion zone</span>}
              </div>
            )
          })}
        </div>
      </main>
      <TabBar active="ranks" />
    </>
  )
}
