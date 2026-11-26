import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import SetupProgress from '../components/SetupProgress'
import { InterestsHero, type Expression } from '../components/Illustrations'
import { CATEGORIES, CategoryIcon, type CategoryId } from '../components/categories'
import { useReaction } from '../components/useReaction'
import { useNavigate } from 'react-router-dom'
import { useProfile } from '../components/Profile'

const MAX_PICKS = 3

export default function Interests() {
  const navigate = useNavigate()
  const { update } = useProfile()
  const [picked, setPicked] = useState<CategoryId[]>([])
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)
  // A fourth tap while 3 are picked: flash the hint and wobble the mascot's cards.
  const [nope, setNope] = useState(false)
  const nopeTimer = useRef<number | undefined>(undefined)
  const mascot = useReaction()
  useEffect(() => () => window.clearTimeout(nopeTimer.current), [])

  const count = picked.length
  const full = count === MAX_PICKS
  const last = picked[picked.length - 1]

  // Mascot: curious until you pick, happier with each pick, star-eyed at 3.
  const live: Expression = count === 0 ? 'watching' : full ? 'cheer' : 'happy'
  const expression = mascot.reaction ?? live

  const toggle = (id: CategoryId, card: HTMLElement) => {
    if (saving) return
    setError(undefined)
    if (picked.includes(id)) {
      setPicked(picked.filter((p) => p !== id))
      return mascot.play('surprised', 700)
    }
    if (full) {
      // Already 3: shake the card, point at the hint, and look worried.
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        card.animate(
          [{ transform: 'none' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }],
          { duration: 420, easing: 'ease-in-out' },
        )
      }
      window.clearTimeout(nopeTimer.current)
      setNope(true)
      nopeTimer.current = window.setTimeout(() => setNope(false), 1200)
      return mascot.play('worried', 1200)
    }
    setPicked([...picked, id])
    mascot.play(count + 1 === MAX_PICKS ? 'cheer' : 'happy', 900)
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (count === 0) {
      setError('Pick at least one category.')
      return mascot.play('sad', 1900)
    }
    setSaving(true)
    mascot.play('cheer', 2400)
    // No backend yet: let the mascot cheer, then move on to "Set up Sprout"
    // (replacing this step, so Back won't return to the questions).
    await new Promise((r) => setTimeout(r, 1100))
    update({ interests: picked })
    navigate('/setup/permissions', { replace: true })
  }

  return (
    <main className="screen screen--auth setup">
      <SetupProgress step={3} steps={3} />

      <div className="auth__banner">
        <InterestsHero expression={expression} pulse={mascot.pulse} last={last} count={count} nope={nope} />
      </div>

      <h1 className="auth__title setup__title">What do you enjoy?</h1>
      <p className="auth__sub setup__sub">Pick up to {MAX_PICKS} activity categories.</p>

      <form className="form interests" onSubmit={onSubmit} noValidate>
        <fieldset className="picks" aria-describedby={error ? 'picks-error' : 'picks-status'}>
          <legend className="sr-only">Activity categories, pick up to {MAX_PICKS}</legend>

          <div className="picks__bar">
            <span className={`picks__count ${count ? 'is-on' : ''}`} key={count}>
              <CheckDot /> {count} / {MAX_PICKS} selected
            </span>
            <span id="picks-status" className={`picks__hint ${nope ? 'is-flash' : ''}`} role="status">
              {full ? 'Deselect one to swap.' : ''}
            </span>
          </div>

          <div className="picks__grid">
            {CATEGORIES.map((c) => {
              const on = picked.includes(c.id)
              return (
                <button
                  key={c.id}
                  type="button"
                  className={`pick ${on ? 'is-on' : ''}`}
                  style={{ '--tile': c.tile } as CSSProperties}
                  aria-pressed={on}
                  onClick={(e) => toggle(c.id, e.currentTarget)}
                >
                  <span className="pick__icon"><CategoryIcon id={c.id} size={24} /></span>
                  <span className="pick__label">{c.label}</span>
                  <span className="pick__check" aria-hidden="true">
                    {on && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    )}
                  </span>
                </button>
              )
            })}
          </div>
          {error && <p id="picks-error" className="field__error">{error}</p>}
        </fieldset>

        <button
          type="submit"
          className={`btn btn--lime ${count ? '' : 'btn--soft'}`}
          disabled={saving}
          aria-disabled={!count || undefined}
        >
          {saving ? <span className="spinner spinner--dark" aria-label="Saving" /> : 'Continue'}
        </button>
      </form>
    </main>
  )
}

function CheckDot() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
