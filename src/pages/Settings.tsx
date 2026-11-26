import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import BackButton from '../components/BackButton'
import { Mascot } from '../components/Illustrations'
import { CATEGORIES, CategoryIcon, type CategoryId } from '../components/categories'
import { TIME_RANGES } from '../components/activities'
import { displayName, settingsOf, useProfile, type Settings as SettingsT } from '../components/Profile'
import { themeById } from '../components/themes'
import { useToast } from '../components/Toast'
import { LOCK_LABEL, blockOf } from '../components/appBlock'

const GOALS = [
  { min: 5, label: 'Casual' },
  { min: 10, label: 'Regular' },
  { min: 15, label: 'Serious' },
  { min: 20, label: 'Intense' },
]

/** Settings: account, break preferences, look, reminders, permissions, privacy and support. */
export default function Settings() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update, reset } = useProfile()
  const s = settingsOf(profile)
  const set = (patch: Partial<SettingsT>, msg = 'Saved') => {
    update({ settings: { ...s, ...patch } })
    toast(`${msg} ✓`)
  }
  const perms = profile.permissions ?? { location: false, weather: false, time: false }
  const theme = themeById(profile.theme)
  const [sheet, setSheet] = useState<'feedback' | 'delete' | null>(null)

  // Account fields save when you leave them.
  const [name, setName] = useState(displayName(profile) ?? '')
  const [username, setUsername] = useState(profile.username ?? ((profile.email?.split('@')[0] ?? '').replace(/[^a-zA-Z0-9_]/g, '') || 'sprouter'))
  const [email, setEmail] = useState(profile.email ?? '')
  const userOk = /^[a-zA-Z0-9_]{3,20}$/.test(username)
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  const interests = profile.interests ?? []
  const toggleInterest = (id: CategoryId) => {
    const on = interests.includes(id)
    if (on && interests.length === 1) return toast('Keep at least one interest 🌱')
    update({ interests: on ? interests.filter((x) => x !== id) : [...interests, id] })
  }

  return (
    <main className="screen settings">
      <header className="screen__top settings__top">
        <BackButton fallback="/profile" />
        <h1 className="settings__title">Settings</h1>
        <button type="button" className="settings__done" onClick={() => navigate('/profile', { replace: true })}>DONE</button>
      </header>

      {/* who you are */}
      <section className="sme" aria-label="Your account">
        <svg className="sme__buddy" viewBox="0 0 200 230" aria-hidden="true"><Mascot mood="excited" width={200} expression="happy" /></svg>
        <div>
          <strong>{displayName(profile) ?? 'Sprouter'}</strong>
          <span>{profile.email ?? 'No email yet'}</span>
        </div>
      </section>

      <Group title="Account">
        <label className="sfield">
          <span>Name</span>
          <input value={name} maxLength={30} onChange={(e) => setName(e.target.value)} onBlur={() => name.trim() !== (profile.name ?? '') && (update({ name: name.trim() || undefined }), toast('Name saved ✓'))} placeholder="Your name" />
        </label>
        <label className={`sfield ${userOk ? '' : 'is-bad'}`}>
          <span>Username</span>
          <span className="sfield__at">
            @<input value={username} maxLength={20} onChange={(e) => setUsername(e.target.value.replace(/\s/g, ''))} onBlur={() => userOk && username !== profile.username && (update({ username }), toast('Username saved ✓'))} aria-invalid={!userOk} />
          </span>
          {!userOk && <small>3–20 letters, numbers or _</small>}
        </label>
        <label className={`sfield ${emailOk || !email ? '' : 'is-bad'}`}>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => emailOk && email !== profile.email && (update({ email }), toast('Email saved ✓'))} placeholder="you@example.com" aria-invalid={!!email && !emailOk} />
          {email && !emailOk && <small>That doesn’t look like an email yet</small>}
        </label>
        <Row label="Change password" onClick={() => navigate('/forgot-password', { state: { email: profile.email } })} />
      </Group>

      <Group title="Your breaks">
        <div className="sblock">
          <p className="sblock__label">Daily goal <em>· minutes offline a day</em></p>
          <div className="schips">
            {GOALS.map((g) => (
              <button key={g.min} type="button" className={`schip ${s.dailyGoal === g.min ? 'is-on' : ''}`} aria-pressed={s.dailyGoal === g.min} onClick={() => set({ dailyGoal: g.min }, `Daily goal: ${g.min} min`)}>
                <strong>{g.min} min</strong>
                <span>{g.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="sblock">
          <p className="sblock__label">Usual break length <em>· picked first on Draw</em></p>
          <div className="schips schips--4">
            {TIME_RANGES.map((r) => (
              <button key={r.id} type="button" className={`schip schip--small ${s.breakRange === r.id ? 'is-on' : ''}`} aria-pressed={s.breakRange === r.id} onClick={() => set({ breakRange: r.id }, `Breaks: ${r.label}`)}>
                {r.label}
              </button>
            ))}
          </div>
        </div>
        <div className="sblock">
          <p className="sblock__label">Interests <em>· used for “Surprise me”</em></p>
          <div className="sinterests">
            {CATEGORIES.map((c) => {
              const on = interests.includes(c.id)
              return (
                <button key={c.id} type="button" className={`sint ${on ? 'is-on' : ''}`} aria-pressed={on} onClick={() => toggleInterest(c.id)} style={on ? { background: c.tile, borderColor: c.color } : undefined}>
                  <CategoryIcon id={c.id} size={18} />
                  {c.label}
                </button>
              )
            })}
          </div>
        </div>
      </Group>

      <Group title="Screen Time">
        <Row label="🛡️ App Block" value={blockOf(profile).enabled ? `On · locks at ${LOCK_LABEL}` : 'Off'} onClick={() => navigate('/app-block')} />
      </Group>

      <Group title="Look & feel">
        <Row label="Theme" value={theme?.title ?? 'Sprout (default)'} onClick={() => navigate('/shop/themes')} />
        {theme && (
          <Row label="Go back to the default look" onClick={() => { update({ theme: undefined }); toast('Default theme ✓') }} />
        )}
        <div className="sblock">
          <p className="sblock__label">Text size</p>
          <div className="schips schips--3">
            {([['normal', 'A', 'Normal'], ['large', 'A', 'Large'], ['xl', 'A', 'Extra large']] as const).map(([v, a, l], k) => (
              <button key={v} type="button" className={`schip ${s.textSize === v ? 'is-on' : ''}`} aria-pressed={s.textSize === v} onClick={() => set({ textSize: v }, `Text size: ${l}`)}>
                <strong style={{ fontSize: 14 + k * 4 }}>{a}</strong>
                <span>{l}</span>
              </button>
            ))}
          </div>
        </div>
        <Toggle label="Reduce motion" hint="Fewer animations and no moving backgrounds." on={s.reduceMotion} onChange={() => set({ reduceMotion: !s.reduceMotion }, s.reduceMotion ? 'Animations on' : 'Animations reduced')} />
      </Group>

      <Group title="Reminders">
        <Toggle label="Break reminder" hint="A daily nudge to take a break." on={s.breakReminder} onChange={() => set({ breakReminder: !s.breakReminder }, s.breakReminder ? 'Break reminder off' : 'Break reminder on')} />
        {s.breakReminder && (
          <label className="srow srow--time">
            <span className="srow__label">Remind me at</span>
            <input type="time" value={s.reminderTime} onChange={(e) => e.target.value && set({ reminderTime: e.target.value }, 'Reminder time saved')} />
          </label>
        )}
        <Toggle label="Streak saver" hint="At 8 PM, if you haven’t taken a break yet." on={s.streakReminder} onChange={() => set({ streakReminder: !s.streakReminder })} />
        <Toggle label="League results" hint="When the week ends and you move up or down." on={s.leagueNews} onChange={() => set({ leagueNews: !s.leagueNews })} />
      </Group>

      <Group title="Sprout can use">
        <Toggle label="📍 Location" hint="Suggests breaks that fit where you are." on={perms.location} onChange={() => { update({ permissions: { ...perms, location: !perms.location } }); toast('Saved ✓') }} />
        <Toggle label="🌦️ Weather" hint="Outdoor cards when it’s nice out." on={perms.weather} onChange={() => { update({ permissions: { ...perms, weather: !perms.weather } }); toast('Saved ✓') }} />
        <Toggle label="🕒 Time of day" hint="Calm cards at night, active ones by day." on={perms.time} onChange={() => { update({ permissions: { ...perms, time: !perms.time } }); toast('Saved ✓') }} />
      </Group>

      <Group title="Privacy">
        <Toggle label="Show me on leaderboards" hint="Others in your league can see your XP." on={s.leaderboard} onChange={() => set({ leaderboard: !s.leaderboard })} />
        <Toggle label="Private profile" hint="Only people you follow can see your profile." on={s.privateProfile} onChange={() => set({ privateProfile: !s.privateProfile })} />
      </Group>

      <Group title="Support">
        <Row label="Help center" onClick={() => toast('The help center opens in your browser in the real app')} />
        <Row label="Send feedback" onClick={() => setSheet('feedback')} />
        <Row label="Terms of service" onClick={() => toast('Terms open in your browser in the real app')} />
        <Row label="Privacy & Screen Time" onClick={() => navigate('/privacy')} />
        <Row label="Show tips again" onClick={() => { update({ tipsSeen: [] }); toast('Tips will show again ✓') }} />
        <Row label="Reset card likes & dislikes" onClick={() => { update({ cardPrefs: { fav: [], skip: [] } }); toast('Card preferences cleared') }} />
      </Group>

      <button type="button" className="btn btn--outline settings__logout" onClick={() => navigate('/', { replace: true })}>LOG OUT</button>
      <button type="button" className="settings__delete" onClick={() => setSheet('delete')}>Delete account</button>
      <p className="settings__version">Sprout 1.0 · made with 🌱</p>

      {sheet === 'feedback' && <FeedbackSheet onClose={() => setSheet(null)} onSend={() => { setSheet(null); toast('Thanks for the feedback! 💚') }} />}
      {sheet === 'delete' && (
        <ConfirmSheet
          onClose={() => setSheet(null)}
          onConfirm={() => {
            reset('new')
            navigate('/', { replace: true })
            toast('Your account was deleted')
          }}
        />
      )}
    </main>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sgroup">
      <h2 className="sgroup__title">{title}</h2>
      <div className="sgroup__card">{children}</div>
    </section>
  )
}

function Row({ label, value, onClick }: { label: string; value?: string; onClick: () => void }) {
  return (
    <button type="button" className="srow srow--link" onClick={onClick}>
      <span className="srow__label">{label}</span>
      {value && <span className="srow__value">{value}</span>}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
    </button>
  )
}

function Toggle({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: () => void }) {
  return (
    <div className="srow">
      <span className="srow__text">
        <span className="srow__label">{label}</span>
        {hint && <span className="srow__hint">{hint}</span>}
      </span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'is-on' : ''}`} onClick={onChange}>
        <span className="switch__knob" />
      </button>
    </div>
  )
}

function Sheet({ onClose, children, label }: { onClose: () => void; children: ReactNode; label: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div className="tdialog" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tdialog__sheet ssheet" role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}

function FeedbackSheet({ onClose, onSend }: { onClose: () => void; onSend: () => void }) {
  const [text, setText] = useState('')
  const [mood, setMood] = useState<string | null>(null)
  return (
    <Sheet onClose={onClose} label="Send feedback">
      <h2 className="tdialog__title">How’s Sprout doing?</h2>
      <div className="ssheet__moods" role="group" aria-label="How do you feel about Sprout">
        {['😍', '🙂', '😐', '🙁'].map((m) => (
          <button key={m} type="button" className={mood === m ? 'is-on' : ''} aria-pressed={mood === m} onClick={() => setMood(m)}>{m}</button>
        ))}
      </div>
      <textarea className="ssheet__text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us what you love or what we could do better…" rows={4} aria-label="Your feedback" autoFocus />
      <button type="button" className="btn btn--lime tdialog__apply" disabled={!text.trim() && !mood} onClick={onSend}>SEND</button>
      <button type="button" className="link link--strong tdialog__later" onClick={onClose}>Cancel</button>
    </Sheet>
  )
}

function ConfirmSheet({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  const [typed, setTyped] = useState('')
  return (
    <Sheet onClose={onClose} label="Delete account">
      <svg className="ssheet__buddy" viewBox="0 0 200 230" aria-hidden="true"><Mascot mood="excited" width={200} expression="sad" /></svg>
      <h2 className="tdialog__title">Delete your account?</h2>
      <p className="tdialog__text">Your streak, XP, Seeds, badges and pocket codes will be gone for good. Type <strong>DELETE</strong> to confirm.</p>
      <input className="ssheet__confirm" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="DELETE" aria-label="Type DELETE to confirm" autoFocus />
      <button type="button" className="btn ssheet__danger" disabled={typed.trim().toUpperCase() !== 'DELETE'} onClick={onConfirm}>DELETE ACCOUNT</button>
      <button type="button" className="link link--strong tdialog__later" onClick={onClose}>Keep my account</button>
    </Sheet>
  )
}
