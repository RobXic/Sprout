import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { todayKey, useProfile } from './Profile'
import { useDev } from './Dev'
import { useToast } from './Toast'
import { SCENES, type SceneId } from './ActionScenes'
import { ACTIVITIES } from './activities'
import { RARITIES, RARITY_LABEL, type Rarity } from './chests'
import { SHOP_CATEGORIES } from './shopData'
import { LEAGUES } from './league'
import { SHOP_ITEMS } from './shopData'
import { BLOCK_DEFAULT, blockOf } from './appBlock'

const EMAIL = 'aiden@example.com'

const SCREENS: { group: string; items: [label: string, path: string, state?: unknown][] }[] = [
  {
    group: 'Sign up & log in',
    items: [
      ['Welcome', '/'],
      ['Log in', '/login'],
      ['Create account', '/signup'],
      ['Forgot password', '/forgot-password'],
      ['Check email', '/forgot-password/code', { email: EMAIL }],
      ['Code verified', '/forgot-password/verified', { email: EMAIL }],
      ['New password', '/forgot-password/new', { email: EMAIL }],
    ],
  },
  {
    group: 'Setup',
    items: [
      ['Age (1/2)', '/setup/age'],
      ['Interests (2/2)', '/setup/interests'],
      ['Set up Sprout', '/setup/permissions'],
    ],
  },
  {
    group: 'App',
    items: [
      ['Home', '/home'],
      ['Progress', '/progress'],
      ['Ranks', '/ranks'],
      ['Profile', '/profile'],
      ['Sprout Bloom', '/bloom'],
      ['Nickname (setup)', '/setup/nickname'],
      ['Settings', '/settings'],
      ['App Block', '/app-block'],
      ['Block screen', '/blocked'],
      ['Draw', '/draw'],
      ['Shop', '/shop'],
      ...SHOP_CATEGORIES.map((c) => [`Shop: ${c.chip}`, `/shop/${c.id}`] as [string, string]),
    ],
  },
]

/** A floating DEV button that opens a panel for jumping to any screen and testing every animation. */
/** Whether the DEV tools are switched on for this device (tap the Sprout logo 5 times quickly to toggle). */
const DEV_KEY = 'sprout.dev'
const devOn = () => {
  try {
    return import.meta.env.DEV || localStorage.getItem(DEV_KEY) === '1'
  } catch {
    return false
  }
}

export default function DevPanel() {
  const [enabled, setEnabled] = useState(devOn)
  // Hidden for visitors: 5 quick taps on the Sprout logo show (or hide) the DEV tab.
  useEffect(() => {
    let taps: number[] = []
    const onTap = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.('.logo, .home__logo, .perms__logo')) return
      const now = Date.now()
      taps = [...taps.filter((t) => now - t < 2500), now]
      if (taps.length < 5) return
      taps = []
      setEnabled((on) => {
        try {
          localStorage.setItem(DEV_KEY, on ? '0' : '1')
        } catch {
          /* no storage: on for this visit only */
        }
        return !on
      })
    }
    document.addEventListener('click', onTap)
    return () => document.removeEventListener('click', onTap)
  }, [])
  return enabled ? <DevTools /> : null
}

function DevTools() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { profile, update, reset } = useProfile()
  const dev = useDev()
  const toast = useToast()
  const [scene, setScene] = useState<SceneId>('guitar')
  const [minutes, setMinutes] = useState(1)

  const narrow = () => window.matchMedia('(max-width: 599px)').matches
  const go = (path: string, state?: unknown) => {
    navigate(path, { state })
    if (narrow()) setOpen(false)
  }
  const done = (msg: string) => toast(`DEV: ${msg}`)
  const onBreak = pathname === '/break'
  const skip = (ms: number, msg: string) => {
    dev.set({ skip: { n: dev.skip.n + 1, ms } })
    done(msg)
  }

  const activityFor = (s: SceneId) => ACTIVITIES.find((a) => a.scene === s)!
  const randomActivity = () => ACTIVITIES[Math.floor(Math.random() * ACTIVITIES.length)]

  const leagueIdx = LEAGUES.findIndex((l) => l.id === (profile.league ?? (profile.fresh ? 'seed' : 'bloom')))
  const setLeague = (i: number) => {
    update({ league: LEAGUES[i].id, rankSeen: undefined })
    done(`${LEAGUES[i].name} League`)
  }

  const openChest = (rarity: Rarity) => {
    update({ chests: { ...profile.chests, activity: { rarity, tries: [] } } })
    go('/chest', { quest: 'activity' })
  }

  const playStreak = () => {
    const from = profile.streak.days
    update({ streak: { days: from + 1, last: todayKey() } })
    go('/streak', { from })
  }

  return (
    <>
      <button type="button" className={`dev-fab ${open ? 'is-open' : ''}`} onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="dev-panel">
        {open ? '✕' : 'DEV'}
      </button>

      {open && (
        <aside id="dev-panel" className="dev" aria-label="Developer tools">
          <header className="dev__head">
            <strong>DEV tools</strong>
            <span className="dev__where">{pathname}</span>
          </header>
          <p className="dev__stats">
            🌱 {profile.seeds} Seeds · ⭐ {profile.xp} XP · 🔥 {profile.streak.days} days{profile.streak.last === todayKey() ? ' (done today)' : ''} · {profile.fresh ? 'new account' : 'returning'} · ⏱ {dev.speed}×
          </p>

          {/* Break timer controls: work immediately, also in the middle of a break */}
          <section className={`dev__sec dev__timer ${onBreak ? 'is-live' : ''}`}>
            <h3>Break timer {onBreak ? '· live' : '· start a break to skip'}</h3>
            <div className="dev__seg">
              {[1, 10, 60, 300].map((s) => (
                <button key={s} type="button" className={dev.speed === s ? 'is-on' : ''} onClick={() => { dev.set({ speed: s }); done(`timer speed ${s}×`) }}>
                  {s}×
                </button>
              ))}
            </div>
            <div className="dev__btns dev__btns--top">
              <button type="button" disabled={!onBreak} onClick={() => skip(60_000, 'skipped 1 minute')}>Skip +1 min</button>
              <button type="button" disabled={!onBreak} onClick={() => skip(-1, 'jumped to 0:05')}>Skip to 0:05</button>
              <button type="button" disabled={!onBreak} onClick={() => { dev.set({ finishSignal: dev.finishSignal + 1 }); done('break finished') }}>
                Finish now
              </button>
            </div>
          </section>

          {SCREENS.map((g) => (
            <section key={g.group} className="dev__sec">
              <h3>{g.group}</h3>
              <div className="dev__btns">
                {g.items.map(([label, path, state]) => (
                  <button key={label} type="button" className={pathname === path ? 'is-here' : ''} onClick={() => go(path, state)}>
                    {label}
                  </button>
                ))}
              </div>
            </section>
          ))}

          <section className="dev__sec">
            <h3>Cards & breaks</h3>
            <div className="dev__row">
              <select value={scene} onChange={(e) => setScene(e.target.value as SceneId)} aria-label="Scene">
                {(Object.keys(SCENES) as SceneId[]).map((s) => (
                  <option key={s} value={s}>{s} · {activityFor(s).title}</option>
                ))}
              </select>
              <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="Minutes">
                {[1, 3, 5, 7, 10, 30].map((m) => <option key={m} value={m}>{m} min</option>)}
              </select>
            </div>
            <div className="dev__btns">
              <button type="button" onClick={() => go('/card', { activity: activityFor(scene).id, minutes })}>Show card</button>
              <button type="button" onClick={() => go('/break', { activity: activityFor(scene).id, minutes })}>Start break</button>
              <button type="button" onClick={() => go('/card', { activity: randomActivity().id, minutes })}>Random card</button>
              <button type="button" onClick={() => { update({ redraws: undefined }); done('redraws reset (3 left today)') }}>Reset redraws</button>
            </div>
          </section>

          <section className="dev__sec">
            <h3>Chest</h3>
            <div className="dev__btns">
              {RARITIES.map((r) => (
                <button key={r} type="button" onClick={() => openChest(r)}>Open {RARITY_LABEL[r]}</button>
              ))}
            </div>
            <p className="dev__label">Upgrade luck</p>
            <div className="dev__seg">
              {(['random', 'always', 'never'] as const).map((l) => (
                <button key={l} type="button" className={dev.luck === l ? 'is-on' : ''} onClick={() => dev.set({ luck: l })}>
                  {l === 'random' ? 'Random' : l === 'always' ? 'Always up' : 'Never'}
                </button>
              ))}
            </div>
          </section>

          <section className="dev__sec">
            <h3>League · {LEAGUES[leagueIdx].name} ({leagueIdx + 1}/{LEAGUES.length})</h3>
            <div className="dev__btns">
              <button type="button" disabled={leagueIdx === 0} onClick={() => { const from = LEAGUES[leagueIdx].id; setLeague(leagueIdx - 1); go('/league-up', { from, to: LEAGUES[leagueIdx - 1].id }) }}>◀ League down (play)</button>
              <button type="button" disabled={leagueIdx === LEAGUES.length - 1} onClick={() => { const from = LEAGUES[leagueIdx].id; setLeague(leagueIdx + 1); go('/league-up', { from, to: LEAGUES[leagueIdx + 1].id }) }}>League up ▶ (celebrate)</button>
              <button type="button" onClick={() => go('/ranks')}>Open Ranks</button>
              <button type="button" onClick={() => { update({ bloom: profile.bloom ? undefined : { plan: 'yearly', since: todayKey() } }); done(profile.bloom ? 'Bloom off' : 'Bloom on (yearly)') }}>
                {profile.bloom ? 'Bloom: ON → turn off' : 'Bloom: OFF → turn on'}
              </button>
            </div>
          </section>

          <section className="dev__sec">
            <h3>Theme (applies instantly, even if not bought)</h3>
            <div className="dev__row">
              <select
                aria-label="Theme"
                value={profile.theme ?? ''}
                onChange={(e) => { update({ theme: e.target.value || undefined }); done(e.target.value ? 'theme applied' : 'default theme') }}
              >
                <option value="">Sprout (default)</option>
                {SHOP_ITEMS.filter((i) => i.category === 'themes').map((t) => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
          </section>

          <section className="dev__sec">
            <h3>App Block · {blockOf(profile).status}{profile.appBlock?.devHour !== undefined ? ` · pretend ${profile.appBlock.devHour}:00` : ''}</h3>
            <div className="dev__btns">
              <button type="button" onClick={() => { update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, authorized: true, enabled: true, unlockedDay: undefined } }); done('App Block on (locks at 6:00 AM)') }}>Turn on</button>
              <button type="button" onClick={() => { update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, enabled: true, authorized: true, devHour: 5, unlockedDay: undefined } }); done('pretend it is 5:00 AM') }}>5:00 AM (before lock)</button>
              <button type="button" onClick={() => { update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, enabled: true, authorized: true, devHour: 6, unlockedDay: undefined } }); go('/blocked') }}>6:00 AM → lock</button>
              <button type="button" onClick={() => { update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, devHour: undefined, unlockedDay: undefined } }); done('real clock, new day (locked until a break)') }}>Real clock · new day</button>
              <button type="button" onClick={() => { update({ appBlock: undefined }); done('App Block reset (asks permission again)') }}>Reset</button>
              <button type="button" onClick={() => go('/app-block')}>Open App Block</button>
            </div>
          </section>

          <section className="dev__sec">
            <h3>Smart cards · weather {profile.devWeather ?? 'auto'}</h3>
            <div className="dev__btns">
              {(['sunny', 'cloudy', 'rainy'] as const).map((w) => (
                <button key={w} type="button" className={profile.devWeather === w ? 'is-here' : ''} onClick={() => { update({ devWeather: w, permissions: { location: true, weather: true, time: true } }); done(`weather: ${w} (weather & time on)`) }}>{w}</button>
              ))}
              <button type="button" onClick={() => { update({ tipsSeen: [] }); done('tips reset') }}>Reset tips</button>
            </div>
          </section>

          <section className="dev__sec">
            <h3>Streak · 🧊 {profile.freezes ?? 0} freezes</h3>
            <div className="dev__btns">
              <button type="button" onClick={() => { const d = new Date(); d.setDate(d.getDate() - 2); const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; update({ streak: { days: Math.max(5, profile.streak.days), last: k } }); go('/home') }}>Miss a day</button>
              <button type="button" onClick={() => { update({ freezes: Math.min(2, (profile.freezes ?? 0) + 1) }); done('+1 Streak Freeze') }}>+1 Freeze</button>
              <button type="button" onClick={() => { update({ freezes: 0 }); done('no freezes') }}>0 Freezes</button>
              <button type="button" onClick={() => go('/recap')}>Weekly recap</button>
              <button type="button" onClick={playStreak}>Play streak +1</button>
              <button type="button" onClick={() => { update({ streak: { days: profile.streak.days } }); done('next finished break will grow the streak') }}>
                Un-do today
              </button>
              <button type="button" onClick={() => { update({ streak: { days: 6 } }); done('streak set to 6') }}>Set to 6</button>
            </div>
          </section>

          <section className="dev__sec">
            <h3>Seeds & data</h3>
            <div className="dev__btns">
              <button type="button" onClick={() => { update({ seeds: profile.seeds + 100 }); done('+100 Seeds') }}>+100 Seeds</button>
              <button type="button" onClick={() => { update({ seeds: profile.seeds + 1000 }); done('+1000 Seeds') }}>+1000 Seeds</button>
              <button type="button" onClick={() => { update({ seeds: 0 }); done('Seeds set to 0') }}>0 Seeds</button>
              <button type="button" onClick={() => { update({ xp: profile.xp + 150 }); done('+150 XP') }}>+150 XP</button>
              <button type="button" onClick={() => { update({ xp: 0, rankSeen: undefined }); done('XP set to 0') }}>0 XP</button>
              <button type="button" onClick={() => { update({ owned: [], courseCodes: {}, pocket: [] }); done('purchases, codes & pocket cleared') }}>Clear purchases</button>
              <button type="button" onClick={() => { update({ chests: {} }); done('chests closed again') }}>Reset chests</button>
              <button type="button" onClick={() => { update({ breakStats: { ...(profile.breakStats ?? { count: 0, minutes: 0 }), minutes: (profile.breakStats?.minutes ?? 0) + 10 } }); done('offline quest complete') }}>
                Finish offline quest
              </button>
              <button type="button" onClick={() => { update({ interests: ['nature', 'music', 'drawing'], email: profile.email ?? EMAIL }); done('interests: Nature, Music, Drawing') }}>
                Fill profile
              </button>
              <button type="button" onClick={() => { reset('new', { email: profile.email ?? EMAIL }); done('brand-new account (all zeros)') }}>New account</button>
              <button type="button" className="is-danger" onClick={() => { reset(); done('everything reset') }}>Reset everything</button>
            </div>
          </section>
        </aside>
      )}
    </>
  )
}
