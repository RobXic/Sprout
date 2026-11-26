import { useEffect, useState, type CSSProperties } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import Tip from '../components/Tips'
import { Mascot } from '../components/Illustrations'
import { useProfile } from '../components/Profile'
import { useToast } from '../components/Toast'
import { BLOCK_CATEGORIES, BLOCK_DEFAULT, LOCK_LABEL, blockOf, namesText, type AppBlock as AppBlockT } from '../components/appBlock'

type Step = 'intro' | 'denied' | 'pick' | 'rule' | 'dash'

/**
 * App Block set-up and status. "Continue" asks for Screen Time access (on iPhone the system
 * shows its own prompt; here a look-alike stands in for it), then you pick apps. They lock at 6:00 AM
 * every day until you draw a card and finish a break.
 */
export default function AppBlock() {
  const navigate = useNavigate()
  const toast = useToast()
  const { state } = useLocation() as { state: { from?: string } | null }
  const fromSetup = state?.from === 'setup'
  const { profile, update } = useProfile()
  const b = blockOf(profile)
  const [step, setStep] = useState<Step>(b.enabled ? 'dash' : b.authorized ? 'pick' : 'intro')
  const [asking, setAsking] = useState(false)
  const [pick, setPick] = useState<string[]>(b.selection)
  const save = (patch: Partial<AppBlockT>) => update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, ...patch } })

  const allow = () => {
    setAsking(false)
    save({ authorized: true })
    setStep('pick')
  }
  const deny = () => {
    setAsking(false)
    setStep('denied')
  }
  const turnOn = () => {
    save({ enabled: true, selection: pick, authorized: true })
    toast(b.enabled ? 'App Block updated ✓' : 'App Block is on 🛡️')
    if (fromSetup) navigate(-1)
    else setStep('dash')
  }

  return (
    <main className={`screen ablock ablock--${step}`}>
      <header className="screen__top ablock__top">
        <BackButton fallback="/settings" />
        <h1 className="ablock__title">App Block</h1>
      </header>

      {step === 'intro' && (
        <>
          <BlockHero />
          <h2 className="ablock__h">Take back your screen time</h2>
          <p className="ablock__p">Pick the apps that pull you in. Every morning at {LOCK_LABEL} Sprout locks them, and they open again once you’ve taken your break.</p>
          <ol className="ablock__how">
            <li><span>1</span><div><strong>Choose apps</strong>Social, games, videos… you decide.</div></li>
            <li><span>2</span><div><strong>They lock at {LOCK_LABEL}</strong>Every day, before you get sucked in.</div></li>
            <li><span>3</span><div><strong>Draw a card, take your break</strong>Finish one break and they’re open until {LOCK_LABEL} tomorrow.</div></li>
          </ol>
          <p className="ablock__fine">🔒 Sprout uses Apple’s Screen Time. It can’t see which apps you pick or what you do in them. <button type="button" className="link link--strong" onClick={() => navigate('/privacy')}>How your privacy is protected ›</button></p>
          <button type="button" className="btn btn--lime ablock__cta" onClick={() => setAsking(true)}>CONTINUE</button>
        </>
      )}

      {step === 'denied' && (
        <div className="ablock__denied">
          <svg viewBox="0 0 200 230" className="ablock__sad" aria-hidden="true"><Mascot mood="excited" width={200} expression="sad" /></svg>
          <h2 className="ablock__h">Screen Time access is off</h2>
          <p className="ablock__p">Sprout needs Screen Time to limit apps. You can allow it now, or later in iPhone Settings › Screen Time.</p>
          <button type="button" className="btn btn--lime ablock__cta" onClick={() => setAsking(true)}>TRY AGAIN</button>
          <button type="button" className="link link--strong ablock__later" onClick={() => navigate(-1)}>Not now</button>
        </div>
      )}

      {step === 'pick' && (
        <>
          <p className="ablock__step">Step 1 of 2</p>
          <h2 className="ablock__h">Which apps should Sprout limit?</h2>
          <div className="apicker" role="group" aria-label="App categories">
            <div className="apicker__head">
              <span>Choose Activities</span>
              <small>{pick.length} {pick.length === 1 ? 'category' : 'categories'}</small>
            </div>
            {BLOCK_CATEGORIES.map((c, i) => {
              const on = pick.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`apicker__row ${on ? 'is-on' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                  aria-pressed={on}
                  onClick={() => setPick(on ? pick.filter((x) => x !== c.id) : [...pick, c.id])}
                >
                  <span className="apicker__check" aria-hidden="true">{on ? '✓' : ''}</span>
                  <span className="apicker__icon" style={{ background: c.color }}>{c.emoji}</span>
                  <span className="apicker__label">{c.label}</span>
                  <small>{c.apps ? `${c.apps} apps` : 'Add sites'}</small>
                </button>
              )
            })}
          </div>
          <button type="button" className="btn btn--lime ablock__cta" disabled={!pick.length} onClick={() => setStep('rule')}>NEXT</button>
        </>
      )}

      {step === 'rule' && (
        <>
          <p className="ablock__step">Step 2 of 2</p>
          <h2 className="ablock__h">Your daily rule</h2>
          <p className="ablock__p">{namesText(pick.map((id) => BLOCK_CATEGORIES.find((c) => c.id === id)!.label))} will follow this every day:</p>
          <ol className="arule">
            <li style={{ '--i': 0 } as CSSProperties}><span className="arule__time">{LOCK_LABEL}</span><span className="arule__icon">🔒</span><div><strong>Apps lock</strong>A new day starts. Your picked apps close.</div></li>
            <li style={{ '--i': 1 } as CSSProperties}><span className="arule__time">Any time</span><span className="arule__icon">🃏</span><div><strong>Draw 1 card</strong>Pick a category and draw today’s activity.</div></li>
            <li style={{ '--i': 2 } as CSSProperties}><span className="arule__time">Any time</span><span className="arule__icon">⏱️</span><div><strong>Finish the break</strong>Let the timer run to the end.</div></li>
            <li style={{ '--i': 3 } as CSSProperties}><span className="arule__time">Until {LOCK_LABEL}</span><span className="arule__icon">🔓</span><div><strong>Apps open</strong>Enjoy them for the rest of the day.</div></li>
          </ol>
          <button type="button" className="btn btn--lime ablock__cta" onClick={turnOn}>{b.enabled ? 'SAVE' : 'TURN ON APP BLOCK'}</button>
          <button type="button" className="link link--strong ablock__later" onClick={() => setStep('pick')}>Back to apps</button>
        </>
      )}

      {step === 'dash' && <Tip id="appblock" title="How App Block works" text="At 6:00 AM your picked apps lock. Draw a card and finish a break to open them until tomorrow." />}
      {step === 'dash' && <Dashboard onEditApps={() => setStep('pick')} />}

      {asking && <ScreenTimePrompt onAllow={allow} onDeny={deny} />}
    </main>
  )
}

function Dashboard({ onEditApps }: { onEditApps: () => void }) {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update } = useProfile()
  const now = useNow()
  const b = blockOf(profile, now)
  const view = {
    off: { icon: '🛡️', title: 'App Block is off', text: 'Turn it on below.' },
    waiting: { icon: '⏰', title: `Apps lock in ${b.untilLock}`, text: `At ${LOCK_LABEL}. Take your break early and they’ll stay open all day.` },
    blocked: { icon: '🔒', title: 'Apps locked', text: 'Draw a card and finish a break to open them.' },
    unlocked: { icon: '🔓', title: 'Open for today', text: `Nice break! They lock again at ${LOCK_LABEL} tomorrow (in ${b.untilLock}).` },
  }[b.status]

  return (
    <>
      <section className={`ablockdash is-${b.status}`}>
        <span className="ablockdash__big" aria-hidden="true">{view.icon}</span>
        <p className="ablockdash__status">{view.title}</p>
        <p className="ablockdash__text">{view.text}</p>
        <div className="ablockdash__steps" aria-label="Today">
          <span className={b.status === 'blocked' || b.status === 'unlocked' ? 'is-done' : ''}>🔒 {LOCK_LABEL}</span>
          <span className={b.status === 'unlocked' ? 'is-done' : ''}>🃏 Draw</span>
          <span className={b.status === 'unlocked' ? 'is-done' : ''}>⏱️ Break</span>
          <span className={b.status === 'unlocked' ? 'is-done' : ''}>🔓 Open</span>
        </div>
        <p className="ablockdash__apps">{namesText(b.names)}</p>
        {(b.status === 'blocked' || b.status === 'waiting') && (
          <button type="button" className="btn btn--lime ablockdash__btn" onClick={() => navigate('/draw')}>DRAW A CARD TO UNLOCK</button>
        )}
      </section>

      <div className="sgroup__card ablock__rows">
        <button type="button" className="srow srow--link" onClick={onEditApps}>
          <span className="srow__label">Apps</span>
          <span className="srow__value">{b.selection.length} {b.selection.length === 1 ? 'category' : 'categories'}</span>
          <Chevron />
        </button>
        <div className="srow">
          <span className="srow__label">Locks every day at</span>
          <span className="srow__value">{LOCK_LABEL}</span>
        </div>
        <button type="button" className="srow srow--link" onClick={() => navigate('/blocked')}>
          <span className="srow__label">Preview the block screen</span>
          <Chevron />
        </button>
        <div className="srow">
          <span className="srow__text">
            <span className="srow__label">App Block</span>
            <span className="srow__hint">Turning it off unlocks everything.</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={b.enabled}
            aria-label="App Block"
            className={`switch ${b.enabled ? 'is-on' : ''}`}
            onClick={() => {
              update({ appBlock: { ...BLOCK_DEFAULT, ...profile.appBlock, enabled: !b.enabled } })
              toast(b.enabled ? 'App Block is off' : 'App Block is on 🛡️')
            }}
          >
            <span className="switch__knob" />
          </button>
        </div>
      </div>
      <p className="ablock__fine">Every day at {LOCK_LABEL} the apps lock again until your first break of the day.</p>
    </>
  )
}

const Chevron = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
)

/** A look-alike of iOS's Screen Time permission alert (the real app gets the system one). */
/** The current time, refreshed every 30 seconds (for countdowns). */
function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

function ScreenTimePrompt({ onAllow, onDeny }: { onAllow: () => void; onDeny: () => void }) {
  return (
    <div className="iosalert" role="alertdialog" aria-modal="true" aria-labelledby="iosalert-title" aria-describedby="iosalert-text">
      <div className="iosalert__box">
        <div className="iosalert__body">
          <span className="iosalert__icon" aria-hidden="true">⏳</span>
          <p id="iosalert-title" className="iosalert__title">“Sprout” Would Like to Access Screen Time</p>
          <p id="iosalert-text" className="iosalert__text">
            Allowing “Sprout” to access Screen Time may allow it to see your activity data, restrict content, and limit the usage of apps and websites.
          </p>
        </div>
        <div className="iosalert__btns">
          <button type="button" onClick={onAllow} autoFocus>Continue</button>
          <button type="button" onClick={onDeny}>Don’t Allow</button>
        </div>
      </div>
      <p className="iosalert__note">iPhone shows this · simulated in the prototype</p>
    </div>
  )
}

/** A phone full of apps behind a big shield, with Sprout keeping watch. */
function BlockHero() {
  const tiles = ['#3E8BF0', '#F25C8A', '#8B5CF6', '#F5A524', '#4FA35B', '#2FA3D6', '#F2763A', '#4DA8B8', '#6B7280']
  return (
    <svg className="ablock__hero" viewBox="0 0 300 190" aria-hidden="true">
      <ellipse cx="150" cy="180" rx="120" ry="8" fill="var(--lavender-line)" />
      <g className="ablock__phone">
        <rect x="100" y="10" width="100" height="170" rx="18" fill="#2F2B45" />
        <rect x="106" y="16" width="88" height="158" rx="13" fill="var(--lavender)" />
        {tiles.map((c, i) => (
          <rect key={i} x={116 + (i % 3) * 25} y={34 + Math.floor(i / 3) * 27} width="18" height="18" rx="5" fill={c} opacity=".85" />
        ))}
      </g>
      <g className="ablock__shield">
        <path d="M150 74l32 12v24c0 22-14 36-32 44-18-8-32-22-32-44V86z" fill="var(--purple)" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
        <path d="M150 96c-8 0-14 6-14 14 8 0 14-6 14-14zM150 96c8 0 14 6 14 14-8 0-14-6-14-14zM150 98v28" fill="#C3EA3B" stroke="#C3EA3B" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g className="ablock__buddy">
        <Mascot mood="excited" x={210} y={70} width={84} expression="cool" />
      </g>
      <path className="twinkle" style={{ transformOrigin: '72px 50px' }} d="M72 40q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10z" fill="#FFC93C" />
    </svg>
  )
}
