import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import logoUrl from '../assets/sprout-logo.webp'
import { SetupHero } from '../components/Illustrations'
import { useReaction } from '../components/useReaction'
import { useProfile } from '../components/Profile'
import { useToast } from '../components/Toast'
import { blockOf } from '../components/appBlock'

/**
 * "Set up Sprout": optional permissions, asked once after creating an account.
 * No native app yet, so Allow stands in for the system permission prompt.
 */
export default function Permissions() {
  const navigate = useNavigate()
  const toast = useToast()
  const { profile, update } = useProfile()
  const blockOn = blockOf(profile).enabled
  const mascot = useReaction()
  const [location, setLocation] = useState(false)
  const [asking, setAsking] = useState(false)
  const [weather, setWeather] = useState(false)
  const [time, setTime] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const allowLocation = () => {
    if (location || asking) return
    setAsking(true)
    timer.current = window.setTimeout(() => {
      setAsking(false)
      setLocation(true)
      mascot.play('happy', 900)
    }, 700)
  }

  const toggleWeather = () => {
    const on = !weather
    setWeather(on)
    // The forecast needs to know where you are.
    if (on && !location) {
      setLocation(true)
      toast('Weather uses your location, so Location is allowed too.')
    }
    mascot.play(on ? 'happy' : 'surprised', 800)
  }

  const toggleTime = () => {
    setTime(!time)
    mascot.play(!time ? 'happy' : 'surprised', 800)
  }

  const finish = (save: boolean) => {
    if (leaving) return
    setLeaving(true)
    if (save) update({ permissions: { location, weather, time } })
    mascot.play('cheer', 1400)
    timer.current = window.setTimeout(() => navigate('/home', { replace: true }), save ? 900 : 300)
  }

  return (
    <main className="screen screen--auth setup perms">
      <header className="perms__top">
        <img className="perms__logo" src={logoUrl} alt="Sprout" width={640} height={246} draggable={false} />
      </header>

      <div className="auth__banner">
        <SetupHero expression={mascot.reaction ?? 'idle'} pulse={mascot.pulse} location={location} weather={weather} time={time} />
      </div>

      <h1 className="auth__title setup__title">Set up Sprout</h1>
      <p className="auth__sub setup__sub">Choose what Sprout can use for your breaks.</p>

      <ul className="perm-list">
        <PermRow
          icon={<PinIcon />}
          tone="loc"
          title="Location"
          text="Use your approximate location to find nearby activities."
          control={
            <button
              type="button"
              className={`perm-btn ${location ? 'is-done' : ''}`}
              onClick={allowLocation}
              disabled={asking}
              aria-label={location ? 'Location allowed' : 'Allow location'}
            >
              {asking ? <span className="spinner spinner--purple" aria-hidden="true" /> : location ? <><Tick /> Allowed</> : 'Allow'}
            </button>
          }
        />
        <PermRow
          icon={<SunCloudIcon />}
          tone="sky"
          title="Weather"
          text="Match cards to your local forecast. Uses your location."
          control={<Switch on={weather} onChange={toggleWeather} label="Weather" />}
        />
        <PermRow
          icon={<ClockIcon />}
          tone="time"
          title="Time"
          text="Match cards to your local time of day."
          control={<Switch on={time} onChange={toggleTime} label="Time" />}
        />
        <PermRow
          icon={<ShieldIcon />}
          tone="block"
          title="App Blocking"
          text="Lock chosen apps after your daily limit until you take a break."
          control={
            <button type="button" className={`perm-btn ${blockOn ? 'is-done' : ''}`} onClick={() => navigate('/app-block', { state: { from: 'setup' } })} aria-label={blockOn ? 'App Blocking is on. Change it' : 'Set up App Blocking'}>
              {blockOn ? <><Tick /> On</> : 'Set up'}
            </button>
          }
        />
      </ul>

      <button type="button" className="btn btn--lime perms__cta" onClick={() => finish(true)} disabled={leaving}>
        Continue
      </button>
      <button type="button" className="link link--strong perms__later" onClick={() => finish(false)} disabled={leaving}>
        Set up later
      </button>
    </main>
  )
}

function PermRow({ icon, tone, title, text, control }: { icon: ReactNode; tone: string; title: string; text: string; control: ReactNode }) {
  return (
    <li className="perm">
      <span className={`perm__icon perm__icon--${tone}`}>{icon}</span>
      <div className="perm__text">
        <p className="perm__title">{title}</p>
        <p className="perm__desc">{text}</p>
      </div>
      {control}
    </li>
  )
}

function Switch({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={`switch ${on ? 'is-on' : ''}`} onClick={onChange}>
      <span className="switch__knob" />
    </button>
  )
}

const iconProps = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

function PinIcon() {
  return (
    <svg {...iconProps} stroke="#7B5BD6">
      <path d="M12 21c-4.5-5-7-8.4-7-11.5a7 7 0 0 1 14 0c0 3.1-2.5 6.5-7 11.5z" fill="#C9B6F3" />
      <circle cx="12" cy="9.5" r="2.5" fill="#fff" />
    </svg>
  )
}

function SunCloudIcon() {
  return (
    <svg {...iconProps} stroke="#E0791F">
      <circle cx="9" cy="9" r="3.5" fill="#FFC93C" />
      <path d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1" />
      <path d="M9 19.5a3.5 3.5 0 0 1 .4-7 5 5 0 0 1 9.3 1.6A3 3 0 0 1 18 20H9z" fill="#fff" stroke="#E9A83A" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg {...iconProps} stroke="#3F86DB">
      <circle cx="12" cy="12" r="8.5" fill="#fff" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg {...iconProps} stroke="#4E9A22">
      <rect x="5" y="2.5" width="11" height="19" rx="2.5" fill="#fff" />
      <path d="M15 11.5l4 1.5v3c0 2.5-1.8 4-4 5-2.2-1-4-2.5-4-5v-3z" fill="#9AD14A" />
      <path d="M13.4 16l1.2 1.2 2.2-2.4" stroke="#fff" />
    </svg>
  )
}

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
