import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import SetupProgress from '../components/SetupProgress'
import { AgeHero, type Expression } from '../components/Illustrations'
import { useReaction } from '../components/useReaction'
import { useProfile } from '../components/Profile'

const MIN_AGE = 1
const MAX_AGE = 120

export default function Age() {
  const navigate = useNavigate()
  const { update } = useProfile()
  const location = useLocation()
  // Keep the answer when coming back from step 2.
  const [age, setAge] = useState((location.state as { age?: string } | null)?.age ?? '')
  const [error, setError] = useState<string>()
  const [focused, setFocused] = useState(false)
  const [saving, setSaving] = useState(false)
  const mascot = useReaction()

  const n = Number(age)
  const inRange = age !== '' && n >= MIN_AGE && n <= MAX_AGE
  const bad = age !== '' && !inRange

  // Mascot: surprised at rest, wonders "?" while you type, smiles at a real age,
  // gets nervous at an impossible one, and reacts to errors and success.
  const live: Expression = bad ? 'worried' : inRange ? 'happy' : focused ? 'watching' : 'surprised'
  const expression = mascot.reaction ?? live

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!age) {
      setError('Please enter your age.')
      return mascot.play('sad', 1900)
    }
    if (!inRange) {
      setError(`Please enter an age between ${MIN_AGE} and ${MAX_AGE}.`)
      return mascot.play('sad', 1900)
    }
    setSaving(true)
    mascot.play('cheer', 2400)
    // No backend yet: let the mascot cheer, remember the answer on this
    // screen's history entry, then move on to step 2.
    await new Promise((r) => setTimeout(r, 1100))
    setSaving(false)
    navigate(location.pathname, { replace: true, state: { ...(location.state as object | null), age } })
    update({ age: n })
    navigate('/setup/interests')
  }

  return (
    <main className="screen screen--auth setup">
      <SetupProgress step={2} steps={3} />

      <div className="auth__banner">
        <AgeHero expression={expression} pulse={mascot.pulse} value={age} bad={bad} />
      </div>

      <h1 className="auth__title setup__title">How old are you?</h1>
      <p className="auth__sub setup__sub">Enter your age to set up your profile.</p>

      <form className="form form--roomy" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="age" className="field__label">Age</label>
          <div className={`input ${error ? 'input--error' : ''}`}>
            <input
              id="age"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={3}
              autoComplete="off"
              placeholder="Type your answer"
              value={age}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                setAge(e.target.value.replace(/\D/g, '').slice(0, 3))
                mascot.clear()
                if (error) setError(undefined)
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'age-error age-unit' : 'age-unit'}
            />
            <span id="age-unit" className="input__suffix">years</span>
          </div>
          {error && <p id="age-error" className="field__error">{error}</p>}
        </div>

        <button type="submit" className="btn btn--lime" disabled={saving}>
          {saving ? <span className="spinner spinner--dark" aria-label="Saving" /> : 'Continue'}
        </button>
      </form>
    </main>
  )
}
