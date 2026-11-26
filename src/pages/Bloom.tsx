import { useEffect, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import BloomBadge from '../components/BloomBadge'
import { Mascot } from '../components/Illustrations'
import { ACCESSORIES } from '../components/ShopArtCosmetic'
import { todayKey, useProfile } from '../components/Profile'
import { useToast } from '../components/Toast'
import { SHOP_ITEMS } from '../components/shopData'
import { MONTHLY, YEARLY, YEARLY_PER_MONTH, YEARLY_SAVES, YEARLY_SAVE_PCT, money, type BloomPlan } from '../components/bloom'

const BLOOM_ITEMS = SHOP_ITEMS.filter((i) => i.bloom).length

const PERKS = [
  { icon: '🛍️', title: `${BLOOM_ITEMS} exclusive Shop items`, text: 'Bloom-only courses, themes, widgets and cosmetics.' },
  { icon: '♾️', title: 'Unlimited redraws', text: 'Draw a different card as often as you like.' },
  { icon: '⏸️', title: 'Free pauses', text: 'Pause a break without spending 20 Seeds.' },
  { icon: '🎁', title: 'Double chest Seeds', text: 'Every quest chest gives you twice the Seeds.' },
  { icon: '🌸', title: 'Bloom badge', text: 'A golden badge and frame on your profile.' },
]

const COMPARE: [string, string, string][] = [
  ['Draw a different card', '3 a day', 'Unlimited'],
  ['Pause a break', '20 Seeds', 'Free'],
  ['Quest chest Seeds', '1×', '2×'],
  ['Bloom Shop items', '—', `${BLOOM_ITEMS}`],
  ['Profile badge', '—', '🌸'],
]

/** Sprout Bloom: the membership page, with its perks, two plans and a celebration when you join. */
export default function Bloom() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update } = useProfile()
  const [plan, setPlan] = useState<BloomPlan>('yearly')
  const [confirm, setConfirm] = useState(false)
  const [celebrate, setCelebrate] = useState(false)
  const member = profile.bloom

  const join = () => {
    update({ bloom: { plan, since: todayKey() } })
    setConfirm(false)
    setCelebrate(true)
  }

  return (
    <main className="screen bloompage">
      <header className="screen__top bloompage__top">
        <BackButton fallback="/shop" />
      </header>

      <section className="bloomhero">
        {Array.from({ length: 14 }, (_, i) => (
          <i key={i} className="bloomhero__petal" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${-(i * 0.7)}s`, animationDuration: `${6 + (i % 4)}s` }} />
        ))}
        <svg className="bloomhero__buddy" viewBox="0 0 200 230" aria-hidden="true" overflow="visible">
          <Mascot mood="excited" width={200} expression={member ? 'cheer' : 'happy'} />
          {ACCESSORIES.crown}
        </svg>
        <h1 className="bloomhero__title">Sprout <span>Bloom</span></h1>
        <p className="bloomhero__sub">{member ? 'Thanks for blooming with us! 🌸' : 'Grow faster, unlock everything, and wear the Bloom badge.'}</p>
      </section>

      {member && (
        <section className="bloommember">
          <BloomBadge size="lg" />
          <p>
            You’re on <strong>Bloom {member.plan === 'yearly' ? 'Yearly' : 'Monthly'}</strong> since {new Date(`${member.since}T12:00`).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}.
          </p>
        </section>
      )}

      <h2 className="bloompage__h">What you get</h2>
      <ul className="bloomperks">
        {PERKS.map((p, i) => (
          <li key={p.title} style={{ '--i': i } as CSSProperties}>
            <span className="bloomperks__icon" aria-hidden="true">{p.icon}</span>
            <div>
              <strong>{p.title}</strong>
              <span>{p.text}</span>
            </div>
            <span className="bloomperks__check" aria-hidden="true">✓</span>
          </li>
        ))}
      </ul>

      <h2 className="bloompage__h">Free vs Bloom</h2>
      <table className="bloomcompare">
        <thead>
          <tr><th scope="col"><span className="sr-only">Feature</span></th><th scope="col">Free</th><th scope="col" className="is-bloom">Bloom</th></tr>
        </thead>
        <tbody>
          {COMPARE.map(([f, a, b]) => (
            <tr key={f}><th scope="row">{f}</th><td>{a}</td><td className="is-bloom">{b}</td></tr>
          ))}
        </tbody>
      </table>

      {!member ? (
        <>
          <h2 className="bloompage__h">Choose your plan</h2>
          <div className="bloomplans" role="radiogroup" aria-label="Plan">
            <button type="button" role="radio" aria-checked={plan === 'yearly'} className={`bloomplan ${plan === 'yearly' ? 'is-on' : ''}`} onClick={() => setPlan('yearly')}>
              <span className="bloomplan__ribbon">SAVE {YEARLY_SAVE_PCT}%</span>
              <span className="bloomplan__radio" aria-hidden="true" />
              <span className="bloomplan__name">Yearly</span>
              <span className="bloomplan__price">{money(YEARLY)}<small> / year</small></span>
              <span className="bloomplan__note">Just {money(YEARLY_PER_MONTH)} a month · save {money(YEARLY_SAVES)} a year</span>
            </button>
            <button type="button" role="radio" aria-checked={plan === 'monthly'} className={`bloomplan ${plan === 'monthly' ? 'is-on' : ''}`} onClick={() => setPlan('monthly')}>
              <span className="bloomplan__radio" aria-hidden="true" />
              <span className="bloomplan__name">Monthly</span>
              <span className="bloomplan__price">{money(MONTHLY)}<small> / month</small></span>
              <span className="bloomplan__note">Billed every month · {money(MONTHLY * 12)} a year</span>
            </button>
          </div>
          <button type="button" className="btn bloompage__cta" onClick={() => setConfirm(true)}>
            START BLOOM · {plan === 'yearly' ? `${money(YEARLY)}/YEAR` : `${money(MONTHLY)}/MONTH`}
          </button>
          <p className="bloompage__fine">Cancel any time. Prototype only: no real payment is taken.</p>
        </>
      ) : (
        <div className="bloommanage">
          {member.plan === 'monthly' && (
            <button type="button" className="btn bloompage__cta" onClick={() => { update({ bloom: { ...member, plan: 'yearly' } }); toast(`Switched to yearly. You save ${money(YEARLY_SAVES)} a year 🌸`) }}>
              SWITCH TO YEARLY · SAVE {YEARLY_SAVE_PCT}%
            </button>
          )}
          <button type="button" className="btn btn--outline" onClick={() => navigate('/shop')}>BROWSE BLOOM ITEMS</button>
          <button type="button" className="bloompage__cancel" onClick={() => { update({ bloom: undefined }); toast('Bloom membership cancelled') }}>Cancel membership</button>
        </div>
      )}

      {confirm && <ConfirmSheet plan={plan} onCancel={() => setConfirm(false)} onPay={join} />}
      {celebrate && <Celebration onClose={() => setCelebrate(false)} onProfile={() => navigate('/profile')} />}
    </main>
  )
}

/** An app-store style confirm sheet (simulated: no real payment). */
function ConfirmSheet({ plan, onCancel, onPay }: { plan: BloomPlan; onCancel: () => void; onPay: () => void }) {
  const [paying, setPaying] = useState(false)
  const pay = () => {
    setPaying(true)
    window.setTimeout(onPay, 1100)
  }
  return createPortal(
    <div className="share" onClick={(e) => e.target === e.currentTarget && !paying && onCancel()}>
      <div className="share__sheet paysheet" role="dialog" aria-modal="true" aria-labelledby="pay-title">
        <span className="share__grab" aria-hidden="true" />
        <h2 id="pay-title" className="share__title">Confirm subscription</h2>
        <div className="paysheet__row">
          <span className="paysheet__icon" aria-hidden="true">🌸</span>
          <div>
            <strong>Sprout Bloom {plan === 'yearly' ? 'Yearly' : 'Monthly'}</strong>
            <span>{plan === 'yearly' ? `${money(YEARLY)} per year · save ${money(YEARLY_SAVES)}` : `${money(MONTHLY)} per month`}</span>
          </div>
        </div>
        <p className="paysheet__fine">Renews automatically. Cancel any time in Sprout Bloom.</p>
        <button type="button" className="btn bloompage__cta" onClick={pay} disabled={paying}>
          {paying ? <span className="spinner" aria-label="Processing" /> : 'SUBSCRIBE'}
        </button>
        <button type="button" className="share__cancel" onClick={onCancel} disabled={paying}>Cancel</button>
      </div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}

/** Full-screen "Welcome to Bloom" celebration. */
function Celebration({ onClose, onProfile }: { onClose: () => void; onProfile: () => void }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 1800)
    return () => window.clearTimeout(t)
  }, [])
  return createPortal(
    <div className="bloomparty" role="dialog" aria-modal="true" aria-labelledby="party-title">
      <div className="bloomparty__rays" aria-hidden="true" />
      {Array.from({ length: 30 }, (_, i) => (
        <i key={i} className="bloomparty__petal" style={{ '--a': `${(i / 30) * 360}deg`, '--d': `${140 + (i % 5) * 40}px`, animationDelay: `${0.35 + (i % 6) * 0.03}s` } as CSSProperties} />
      ))}
      {Array.from({ length: 16 }, (_, i) => (
        <i key={`f${i}`} className="bloomhero__petal" style={{ left: `${(i * 29) % 100}%`, animationDelay: `${1 + (i % 8) * 0.4}s`, animationDuration: `${5 + (i % 3)}s` }} />
      ))}
      <div className="bloomparty__flower" aria-hidden="true">
        <svg viewBox="0 0 120 120">
          {[0, 60, 120, 180, 240, 300].map((a, i) => (
            <ellipse key={a} className="bloomparty__pet" style={{ animationDelay: `${0.2 + i * 0.06}s` }} cx="60" cy="30" rx="17" ry="27" fill={i % 2 ? '#FFB4D0' : '#FF8FB8'} transform={`rotate(${a} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="17" fill="#FFD45C" />
          <circle cx="54" cy="54" r="5" fill="#fff" opacity=".6" />
        </svg>
        <svg className="bloomparty__buddy" viewBox="0 0 200 230" overflow="visible">
          <Mascot mood="love" width={200} expression="cheer" />
          {ACCESSORIES.crown}
        </svg>
      </div>
      <p className="bloomparty__kicker">YOU’RE IN!</p>
      <h1 id="party-title" className="bloomparty__title">Welcome to Bloom</h1>
      <div className="bloomparty__badge"><BloomBadge size="lg" /></div>
      <ul className="bloomparty__perks">
        {PERKS.slice(0, 4).map((p, i) => (
          <li key={p.title} style={{ animationDelay: `${1.1 + i * 0.15}s` }}>{p.icon} {p.title}</li>
        ))}
      </ul>
      <div className={`bloomparty__btns ${ready ? 'is-in' : ''}`}>
        <button type="button" className="btn btn--lime" onClick={onProfile}>SEE MY BADGE</button>
        <button type="button" className="bloompage__cancel" onClick={onClose}>Done</button>
      </div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}
