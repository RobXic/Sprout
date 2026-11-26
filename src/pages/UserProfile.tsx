import { useMemo, useState, type CSSProperties } from 'react'
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import BackButton from '../components/BackButton'
import BloomBadge from '../components/BloomBadge'
import LeagueBadge from '../components/LeagueBadge'
import XpIcon from '../components/XpIcon'
import AchievementBadge from '../components/AchievementBadge'
import { FlameIcon } from '../components/AppHeader'
import { CategoryIcon, categoryById } from '../components/categories'
import { todayKey, useProfile } from '../components/Profile'
import { friendStreak } from '../components/habits'
import { useToast } from '../components/Toast'
import { LEAGUES, type LeagueId, type Player } from '../components/league'
import { findPlayer, publicProfile } from '../components/people'
import { achievementsFor, badgesFor, levelOf } from '../components/achievements'

/** Someone else's profile: their stats, achievements and badges, with a Follow button. */
export default function UserProfile() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { state } = useLocation() as { state: { player?: Player; league?: LeagueId } | null }
  const { profile, update } = useProfile()
  const myLeague: LeagueId = profile.league ?? (profile.fresh ? 'seed' : 'bloom')
  const league = state?.league ?? myLeague
  const player = state?.player ?? findPlayer(id, league)
  const u = useMemo(() => (player ? publicProfile(player, league) : null), [player, league])
  const [allAch, setAllAch] = useState(false)
  if (!u) return <Navigate to="/ranks" replace />

  const following = profile.following ?? []
  const on = following.includes(u.id)
  const toggle = () => {
    update({ following: on ? following.filter((x) => x !== u.id) : [...following, u.id] })
    if (!on) toast(`You’re following ${u.name} 🌱`)
  }

  const values: Record<string, number> = {
    wildfire: u.longest, sage: u.totalXp, unplugged: u.minutes, outdoorsy: u.outdoor,
    'card-shark': u.breaks, champion: u.leagueIdx + 1, 'all-rounder': u.kinds, collector: u.items,
  }
  const achs = achievementsFor(profile).map((a) => ({ ...a, value: values[a.id] ?? 0 }))
  const badges = badgesFor(profile).map((b, i) => ({
    ...b,
    earned: b.id === 'first' || (b.id === 'promoted' ? u.leagueIdx > 0 : b.id === 'shopper' ? u.items > 0 : u.badgeLuck[i] < 0.55),
  }))
  const lg = LEAGUES[u.leagueIdx]

  return (
    <main className={`screen profile-page userprof ${u.bloom ? 'is-bloom' : ''}`}>
      <section className="pbanner userprof__banner" style={{ '--uc': u.color } as CSSProperties}>
        <span className="pbanner__blob pbanner__blob--a" />
        <span className="pbanner__blob pbanner__blob--b" />
        <div className="userprof__back"><BackButton fallback="/ranks" /></div>
        <span className="userprof__ava">
          {u.name[0]}
          <span className="userprof__fav" style={{ background: categoryById(u.fav).tile }}><CategoryIcon id={u.fav} size={20} /></span>
        </span>
        {u.bloom && <span className="userprof__frame" aria-hidden="true" />}
      </section>

      <div className="profile-page__body">
        <header className="pid">
          <h1 className="pid__name">
            {u.name}
            {u.bloom && <BloomBadge />}
          </h1>
          <p className="pid__meta">{u.handle} <span aria-hidden="true">•</span> Joined {u.joined}</p>
        </header>

        <div className="pcounts">
          <div className="pcounts__item">
            <span className="pcounts__icons">
              {u.interests.slice(0, 2).map((c) => (
                <span key={c} className="pcounts__cat" style={{ background: categoryById(c).tile }}><CategoryIcon id={c} size={18} /></span>
              ))}
              {u.interests.length > 2 && <span className="pcounts__more">+{u.interests.length - 2}</span>}
            </span>
            <span className="pcounts__label">Interests</span>
          </div>
          <div className="pcounts__item"><strong>{u.followingCount}</strong><span className="pcounts__label">Following</span></div>
          <div className="pcounts__item"><strong>{u.followers + (on ? 1 : 0)}</strong><span className="pcounts__label">Followers</span></div>
        </div>

        <div className="pactions">
          <button type="button" className={`pactions__add userprof__follow ${on ? 'is-on' : ''}`} onClick={toggle} aria-pressed={on}>
            {on ? '✓ FOLLOWING' : '+ FOLLOW'}
          </button>
          <button
            type="button"
            className="pactions__share"
            aria-label={`Nudge ${u.name} to take a break`}
            disabled={profile.nudged?.[u.id] === todayKey()}
            onClick={() => {
              update({ nudged: { ...profile.nudged, [u.id]: todayKey() } })
              toast(`Nudge sent to ${u.name.split(' ')[0]} 👋`)
            }}
          >
            👋
          </button>
        </div>

        {on && (() => {
          const fs = friendStreak(profile, u)
          return (
            <p className="fstreak-chip">
              🔥 <strong>{fs.days}-day friend streak</strong> · {fs.youToday && fs.themToday ? 'you both took a break today' : 'take a break on the same day to grow it'}
            </p>
          )
        })()}
        <h2 className="psec">Overview</h2>
        <div className="pover">
          <div className="ptile" style={{ '--i': 0 } as CSSProperties}><span className="ptile__icon"><FlameIcon /></span><strong>{u.streak}</strong><span>Day streak</span></div>
          <div className="ptile" style={{ '--i': 1 } as CSSProperties}><span className="ptile__icon"><XpIcon size={20} /></span><strong>{u.totalXp.toLocaleString()}</strong><span>Total XP</span></div>
          <div className="ptile" style={{ '--i': 2 } as CSSProperties}>
            <span className="ptile__tag">LEAGUE {u.leagueIdx + 1}</span>
            <span className="ptile__icon ptile__icon--badge"><LeagueBadge league={lg.id} size={24} /></span>
            <strong>{lg.name}</strong><span>League</span>
          </div>
          <div className="ptile" style={{ '--i': 3 } as CSSProperties}><span className="ptile__icon">🏅</span><strong>{u.top5}</strong><span>Top 5 finishes</span></div>
          <div className="ptile" style={{ '--i': 4 } as CSSProperties}><span className="ptile__icon">🃏</span><strong>{u.breaks}</strong><span>Breaks done</span></div>
          <div className="ptile" style={{ '--i': 5 } as CSSProperties}><span className="ptile__icon">⏳</span><strong>{u.minutes}<small> min</small></strong><span>Time offline</span></div>
        </div>

        <div className="psec-row">
          <h2 className="psec">Achievements</h2>
          <button type="button" className="psec-link" onClick={() => setAllAch(!allAch)} aria-expanded={allAch}>{allAch ? 'SHOW LESS' : 'VIEW ALL'}</button>
        </div>
        <ul className="pach">
          {(allAch ? achs : achs.slice(0, 3)).map((a, i) => {
            const { level, max, goal, progress } = levelOf(a)
            return (
              <li key={a.id} className="pach__row" style={{ '--i': i, '--p': progress, '--c': a.c1 } as CSSProperties}>
                <span className="pach__badge"><AchievementBadge icon={a.icon} c1={a.c1} c2={a.c2} level={level} max={max} size={58} /></span>
                <div className="pach__text">
                  <strong>{a.title}</strong>
                  <div className="pach__bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(a.value, goal)} aria-label={`${a.title} progress`}><span /></div>
                  <span className="pach__count">{max ? 'All levels done!' : `${Math.min(a.value, goal).toLocaleString()}/${goal.toLocaleString()} ${a.unit}`}</span>
                  <span className="pach__goal">{a.text(max ? a.goals[a.goals.length - 1] : goal)}</span>
                </div>
              </li>
            )
          })}
        </ul>

        <div className="psec-row">
          <h2 className="psec">Badges</h2>
          <span className="psec-count">{badges.filter((b) => b.earned).length} of {badges.length}</span>
        </div>
        <div className="pbadges">
          {badges.map((b, i) => (
            <button key={b.id} type="button" className={`pbadge ${b.earned ? 'is-earned' : ''}`} style={{ '--i': i, '--c': b.color } as CSSProperties} onClick={() => toast(b.earned ? `${u.name} earned ${b.title}: ${b.text}` : `${u.name} hasn’t earned ${b.title} yet`)}>
              <span className="pbadge__medal">
                <span className="pbadge__emoji">{b.emoji}</span>
                {!b.earned && <span className="pbadge__lock">🔒</span>}
              </span>
              <span className="pbadge__name">{b.title}</span>
            </button>
          ))}
        </div>
        <button type="button" className="plogout" onClick={() => navigate('/ranks')}>See {lg.name} League board</button>
      </div>
    </main>
  )
}
