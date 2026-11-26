import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import TabBar from '../components/TabBar'
import BloomBadge from '../components/BloomBadge'
import LeagueBadge from '../components/LeagueBadge'
import XpIcon from '../components/XpIcon'
import AchievementBadge from '../components/AchievementBadge'
import { FlameIcon } from '../components/AppHeader'
import { Mascot } from '../components/Illustrations'
import { ACCESSORIES } from '../components/ShopArtCosmetic'
import { CategoryIcon, categoryById } from '../components/categories'
import { displayName, settingsOf, todayKey, useProfile, type PocketItem } from '../components/Profile'
import { useToast } from '../components/Toast'
import { useCountUp } from '../components/useCountUp'
import { copyText } from '../components/redeem'
import { LEAGUES, rivals, type Player } from '../components/league'
import { SHOP_ITEMS } from '../components/shopData'
import { friendStreak } from '../components/habits'
import { achievementsFor, badgesFor, levelOf, statsFor, type Badge } from '../components/achievements'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

/** Profile: who you are, your numbers, friends, achievements, badges and pocket codes. */
export default function ProfilePage() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update } = useProfile()
  const s = useMemo(() => statsFor(profile), [profile])
  const name = displayName(profile) ?? 'Sprouter'
  const handle = useMemo(() => {
    if (profile.username) return `@${profile.username}`
    const base = (profile.email?.split('@')[0] ?? 'sprouter').replace(/[^a-zA-Z0-9_]/g, '')
    const n = [...(profile.email ?? 'x')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7)
    return `@${base}${n}`
  }, [profile.email, profile.username])
  const [now] = useState(() => new Date())
  const joined = profile.fresh ? `${MONTHS[now.getMonth()]} ${now.getFullYear()}` : 'March 2026'
  const league = LEAGUES[s.leagueIdx]

  // The newest cosmetic you own is what Sprout wears here; its colours tint the banner.
  const cosmetic = [...SHOP_ITEMS].reverse().find((i) => i.category === 'cosmetics' && profile.owned.includes(i.id))
  const wear = cosmetic?.art.kind === 'cosmetic' ? cosmetic.art : undefined

  // Friends (sample until there's a backend).
  const followed = new Set(profile.following ?? [])
  const [hidden, setHidden] = useState<Set<string>>(() => new Set())
  const suggestions: Player[] = useMemo(() => rivals(league.id, now).slice(0, 7), [league.id, now])
  const following = (profile.fresh ? 0 : 12) + followed.size
  const followers = profile.fresh ? 0 : 18
  const friends = useMemo(() => LEAGUES.flatMap((l) => rivals(l.id, now)).filter((p, i, all) => profile.following?.includes(p.id) && all.findIndex((q) => q.id === p.id) === i), [profile.following, now])
  const moments = [...(profile.breakLog ?? [])].filter((e) => e.note || e.photo).reverse().slice(0, 6)

  // Achievements: show which went up a level since you last looked.
  const achs = achievementsFor(profile)
  const [seen] = useState(() => profile.achSeen ?? {})
  useEffect(() => {
    update({ achSeen: Object.fromEntries(achievementsFor(profile).map((a) => [a.id, levelOf(a).level])) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const [allAch, setAllAch] = useState(false)
  const badges = badgesFor(profile)
  const [badge, setBadge] = useState<Badge | null>(null)
  const earned = badges.filter((b) => b.earned).length

  const xp = useCountUp(s.totalXp, { start: 0, duration: 900, delay: 200 })
  const streak = useCountUp(profile.streak.days, { start: 0, duration: 700, delay: 200 })
  const breaks = useCountUp(s.breaks, { start: 0, duration: 800, delay: 300 })
  const minutes = useCountUp(s.minutes, { start: 0, duration: 900, delay: 300 })

  const interests = profile.interests ?? []

  const share = async () => {
    await copyText(`https://sprout.app/u/${handle.slice(1)}`)
    toast('Profile link copied 🔗')
  }
  const pocket = profile.pocket ?? []
  const setUsed = (it: PocketItem, used: boolean) => update({ pocket: pocket.map((p) => (p.id === it.id ? { ...p, used } : p)) })

  return (
    <>
      <main className="screen profile-page">
        {/* banner */}
        <section className={`pbanner ${profile.bloom ? 'is-bloom' : ''}`}>
          {profile.bloom && <span className="userprof__frame" aria-hidden="true" />}
          <span className="pbanner__blob pbanner__blob--a" />
          <span className="pbanner__blob pbanner__blob--b" />
          <button type="button" className="pbanner__gear" aria-label="Settings" onClick={() => navigate('/settings')}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="3.2" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </button>
          <svg className="pbanner__buddy" viewBox="0 0 200 230" aria-hidden="true" overflow="visible">
            <Mascot mood={wear?.face ?? 'excited'} width={200} expression="happy" />
            {wear && ACCESSORIES[wear.acc]}
          </svg>
          {!profile.bloom && (
            <button type="button" className="pbanner__bloom" onClick={() => navigate('/bloom')}>🌸 Get Bloom</button>
          )}
          <button type="button" className="pbanner__dress" onClick={() => navigate('/shop/cosmetics')}>
            👕 {wear ? 'Change outfit' : 'Dress up Sprout'}
          </button>
        </section>

        <div className="profile-page__body">
          <header className="pid">
            <h1 className="pid__name">{name}{profile.bloom && <BloomBadge />}</h1>
            <p className="pid__meta">{handle} <span aria-hidden="true">•</span> Joined {joined}{settingsOf(profile).privateProfile && <span className="pid__private">🔒 Private</span>}</p>
          </header>

          <div className="pcounts">
            <div className="pcounts__item">
              <span className="pcounts__icons">
                {interests.slice(0, 2).map((c) => (
                  <span key={c} className="pcounts__cat" style={{ background: categoryById(c).tile }}><CategoryIcon id={c} size={18} /></span>
                ))}
                {interests.length > 2 && <span className="pcounts__more">+{interests.length - 2}</span>}
                {!interests.length && <strong>0</strong>}
              </span>
              <span className="pcounts__label">Interests</span>
            </div>
            <div className="pcounts__item">
              <strong>{following}</strong>
              <span className="pcounts__label">Following</span>
            </div>
            <div className="pcounts__item">
              <strong>{followers}</strong>
              <span className="pcounts__label">Followers</span>
            </div>
          </div>

          <div className="pactions">
            <button type="button" className="pactions__add" onClick={() => document.getElementById('friends')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <circle cx="9" cy="8" r="4" fill="currentColor" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0z" fill="currentColor" /><path d="M19 8v6M16 11h6" />
              </svg>
              ADD FRIENDS
            </button>
            <button type="button" className="pactions__share" aria-label="Share profile" onClick={share}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12" />
              </svg>
            </button>
          </div>

          {/* overview */}
          <h2 className="psec">Overview</h2>
          <div className="pover">
            <div className="ptile" style={{ '--i': 0 } as CSSProperties}>
              <span className="ptile__icon"><FlameIcon /></span>
              <strong>{streak}</strong>
              <span>Day streak</span>
            </div>
            <div className="ptile" style={{ '--i': 1 } as CSSProperties}>
              <span className="ptile__icon"><XpIcon size={20} /></span>
              <strong>{xp.toLocaleString()}</strong>
              <span>Total XP</span>
            </div>
            <button type="button" className="ptile ptile--league" style={{ '--i': 2 } as CSSProperties} onClick={() => navigate('/ranks')}>
              <span className="ptile__tag">LEAGUE {s.leagueIdx + 1}</span>
              <span className="ptile__icon ptile__icon--badge"><LeagueBadge league={league.id} size={24} /></span>
              <strong>{league.name}</strong>
              <span>League</span>
            </button>
            <div className="ptile" style={{ '--i': 3 } as CSSProperties}>
              <span className="ptile__icon">🏅</span>
              <strong>{s.top5}</strong>
              <span>Top 5 finishes</span>
            </div>
            <div className="ptile" style={{ '--i': 4 } as CSSProperties}>
              <span className="ptile__icon">🃏</span>
              <strong>{breaks}</strong>
              <span>Breaks done</span>
            </div>
            <div className="ptile" style={{ '--i': 5 } as CSSProperties}>
              <span className="ptile__icon">⏳</span>
              <strong>{minutes}<small> min</small></strong>
              <span>Time offline</span>
            </div>
          </div>

          {/* friend suggestions */}
          <div className="psec-row" id="friends">
            <h2 className="psec">Friend suggestions</h2>
          </div>
          <div className="pfriends" aria-label="Friend suggestions">
            {suggestions.filter((f) => !hidden.has(f.id)).map((f, i) => {
              const on = followed.has(f.id)
              return (
                <div key={f.id} className="pfriend" style={{ '--i': i } as CSSProperties}>
                  <button type="button" className="pfriend__x" aria-label={`Hide ${f.name}`} onClick={() => setHidden(new Set(hidden).add(f.id))}>✕</button>
                  <button type="button" className="pfriend__open" aria-label={`View ${f.name}'s profile`} onClick={() => navigate(`/u/${f.id}`, { state: { player: f, league: league.id } })} />
                  <span className="pfriend__ava" style={{ background: f.color }}>
                    {f.name[0]}
                    <span className="pfriend__fav" style={{ background: categoryById(f.fav).tile }}><CategoryIcon id={f.fav} size={13} /></span>
                  </span>
                  <strong className="pfriend__name">{f.name}</strong>
                  <span className="pfriend__why">{i % 3 === 0 ? 'Follows you' : i % 3 === 1 ? 'In your league' : `🔥 ${f.streak} day streak`}</span>
                  <button
                    type="button"
                    className={`pfriend__btn ${on ? 'is-on' : ''}`}
                    onClick={() => {
                      const next = new Set(followed)
                      if (on) next.delete(f.id)
                      else next.add(f.id)
                      update({ following: [...next] })
                      if (!on) toast(`You’re following ${f.name} 🌱`)
                    }}
                  >
                    {on ? '✓ FOLLOWING' : 'FOLLOW'}
                  </button>
                </div>
              )
            })}
          </div>

          {/* friend streaks */}
          <div className="psec-row">
            <h2 className="psec">Friend streaks</h2>
            {friends.length > 0 && <span className="psec-count">{friends.length} {friends.length === 1 ? 'friend' : 'friends'}</span>}
          </div>
          {friends.length === 0 ? (
            <div className="ppocket-empty"><p>Follow someone to start a friend streak: take a break on the same day to grow it together.</p></div>
          ) : (
            <ul className="fstreaks">
              {friends.map((f, i) => {
                const fs = friendStreak(profile, f)
                const status = fs.youToday && fs.themToday ? '✓ You both took a break today' : fs.youToday ? `Waiting for ${f.name.split(' ')[0]}` : fs.themToday ? `${f.name.split(' ')[0]} is waiting for you!` : 'Neither of you yet today'
                return (
                  <li key={f.id} className={`fstreak ${fs.youToday && fs.themToday ? 'is-done' : ''}`} style={{ '--i': i } as CSSProperties}>
                    <button type="button" className="fstreak__who" onClick={() => navigate(`/u/${f.id}`, { state: { player: f, league: league.id } })}>
                      <span className="fstreak__ava" style={{ background: f.color }}>{f.name[0]}</span>
                      <span className="fstreak__text"><strong>{f.name}</strong><span>{status}</span></span>
                    </button>
                    <span className="fstreak__days" aria-label={`${fs.days} day friend streak`}>🔥 {fs.days}</span>
                    <button
                      type="button"
                      className={`fstreak__nudge ${fs.nudged ? 'is-sent' : ''}`}
                      disabled={fs.nudged || fs.themToday}
                      onClick={() => {
                        update({ nudged: { ...profile.nudged, [f.id]: todayKey() } })
                        toast(`Nudge sent to ${f.name.split(' ')[0]} 👋`)
                      }}
                    >
                      {fs.themToday ? '✓' : fs.nudged ? 'Sent' : '👋 Nudge'}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          {/* break moments */}
          {moments.length > 0 && (
            <>
              <div className="psec-row">
                <h2 className="psec">Break moments</h2>
                <span className="psec-count">{moments.length}</span>
              </div>
              <div className="moments">
                {moments.map((m, i) => (
                  <figure key={i} className={`moment ${m.photo ? 'has-photo' : ''}`} style={{ '--i': i } as CSSProperties}>
                    {m.photo ? <img src={m.photo} alt={m.note || m.title} /> : <span className="moment__icon" aria-hidden="true"><CategoryIcon id={m.category} size={22} /></span>}
                    <figcaption>
                      {m.note && <strong>“{m.note}”</strong>}
                      <span>{m.title} · {new Date(`${m.date}T12:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </>
          )}

          {/* achievements */}
          <div className="psec-row">
            <h2 className="psec">Achievements</h2>
            <button type="button" className="psec-link" onClick={() => setAllAch(!allAch)} aria-expanded={allAch}>
              {allAch ? 'SHOW LESS' : 'VIEW ALL'}
            </button>
          </div>
          <ul className="pach">
            {(allAch ? achs : achs.slice(0, 3)).map((a, i) => {
              const { level, max, goal, progress } = levelOf(a)
              const isNew = level > (seen[a.id] ?? (profile.fresh ? 0 : level))
              return (
                <li key={a.id} className="pach__row" style={{ '--i': i, '--p': progress, '--c': a.c1 } as CSSProperties}>
                  <span className="pach__badge">
                    <AchievementBadge icon={a.icon} c1={a.c1} c2={a.c2} level={level} max={max} size={58} />
                    {isNew && <span className="pach__new">NEW</span>}
                  </span>
                  <div className="pach__text">
                    <strong>{a.title}</strong>
                    <div className="pach__bar" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(a.value, goal)} aria-label={`${a.title} progress`}>
                      <span />
                    </div>
                    <span className="pach__count">{max ? 'All levels done!' : `${Math.min(a.value, goal).toLocaleString()}/${goal.toLocaleString()} ${a.unit}`}</span>
                    <span className="pach__goal">{max ? a.text(a.goals[a.goals.length - 1]) : a.text(goal)}</span>
                  </div>
                </li>
              )
            })}
          </ul>

          {/* badges */}
          <div className="psec-row">
            <h2 className="psec">Badges</h2>
            <span className="psec-count">{earned} of {badges.length}</span>
          </div>
          <div className="pbadges">
            {badges.map((b, i) => (
              <button key={b.id} type="button" className={`pbadge ${b.earned ? 'is-earned' : ''}`} style={{ '--i': i, '--c': b.color } as CSSProperties} onClick={() => setBadge(b)} aria-label={`${b.title}${b.earned ? ' (earned)' : ' (locked)'}`}>
                <span className="pbadge__medal">
                  <span className="pbadge__emoji">{b.emoji}</span>
                  {!b.earned && <span className="pbadge__lock">🔒</span>}
                </span>
                <span className="pbadge__name">{b.title}</span>
              </button>
            ))}
          </div>

          {/* pocket */}
          <div className="psec-row">
            <h2 className="psec">👝 Your pocket</h2>
            {pocket.length > 0 && <span className="psec-count">{pocket.length} {pocket.length === 1 ? 'code' : 'codes'}</span>}
          </div>
          {pocket.length === 0 ? (
            <div className="ppocket-empty">
              <p>Course codes you keep for later show up here.</p>
              <button type="button" className="link link--strong" onClick={() => navigate('/shop/courses')}>Browse courses ›</button>
            </div>
          ) : (
            <ul className="ppocket">
              {pocket.map((it) => (
                <li key={it.id} className={`ppocket__item ${it.used ? 'is-used' : ''}`}>
                  <div className="ppocket__top">
                    <strong>{it.title}</strong>
                    <span className="ppocket__partner">on {it.partner}</span>
                  </div>
                  <div className="ppocket__code">
                    <code>{it.code}</code>
                    <button type="button" onClick={async () => { await copyText(it.code); toast('Code copied 🎟️') }}>Copy</button>
                  </div>
                  <div className="ppocket__actions">
                    <a className="ppocket__go" href={it.url} target="_blank" rel="noreferrer" onClick={() => { void copyText(it.code); setUsed(it, true); toast(`Code copied — paste it on ${it.partner} 🎟️`) }}>
                      Redeem now ↗
                    </a>
                    <button type="button" className="ppocket__mark" onClick={() => setUsed(it, !it.used)}>
                      {it.used ? '↺ Mark as not used' : '✓ Mark as used'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <button type="button" className="plogout" onClick={() => navigate('/')}>Log out</button>
        </div>
      </main>
      <TabBar active="profile" />
      {badge && <BadgeSheet badge={badge} onClose={() => setBadge(null)} />}
    </>
  )
}

function BadgeSheet({ badge, onClose }: { badge: Badge; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const host = document.querySelector('.device') ?? document.body
  return createPortal(
    <div className="tdialog" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tdialog__sheet bsheet" role="dialog" aria-modal="true" aria-labelledby="bsheet-title" style={{ '--c': badge.color } as CSSProperties}>
        <span className={`pbadge__medal bsheet__medal ${badge.earned ? 'is-earned' : ''}`}>
          <span className="pbadge__emoji">{badge.emoji}</span>
          {!badge.earned && <span className="pbadge__lock">🔒</span>}
        </span>
        <h2 id="bsheet-title" className="tdialog__title">{badge.title}</h2>
        <p className="tdialog__text">{badge.text}</p>
        <p className={`bsheet__state ${badge.earned ? 'is-earned' : ''}`}>{badge.earned ? '✓ Earned' : 'Not earned yet'}</p>
        <button type="button" className="btn btn--lime tdialog__apply" onClick={onClose} autoFocus>
          {badge.earned ? 'NICE!' : 'GOT IT'}
        </button>
      </div>
    </div>,
    host,
  )
}
