import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import SetupProgress from '../components/SetupProgress'
import { SignupHero, type Expression } from '../components/Illustrations'
import { useReaction } from '../components/useReaction'
import { nameFromEmail, useProfile } from '../components/Profile'

const MAX = 20

/** Setup step 1: "How should Sprout call you?" (the nickname shown on Home, Profile and Ranks). */
export default function Nickname() {
  const navigate = useNavigate()
  const { profile, update } = useProfile()
  const [nick, setNick] = useState(profile.name ?? '')
  const [error, setError] = useState<string>()
  const [focused, setFocused] = useState(false)
  const [saving, setSaving] = useState(false)
  const mascot = useReaction()
  const suggestion = nameFromEmail(profile.email)
  const clean = nick.trim()

  const live: Expression = clean ? 'happy' : focused ? 'watching' : 'idle'
  const expression = mascot.reaction ?? live
  // Sprout's eyes follow the name as it's typed.
  const look = Math.min(1, clean.length / 14)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!clean) {
      setError('Tell Sprout what to call you.')
      return mascot.play('sad', 1900)
    }
    if (clean.length < 2) {
      setError('Use at least 2 characters.')
      return mascot.play('worried', 1900)
    }
    setSaving(true)
    mascot.play('cheer', 2400)
    update({ name: clean })
    await new Promise((r) => setTimeout(r, 1100))
    navigate('/setup/age')
  }

  return (
    <main className="screen screen--auth setup">
      <SetupProgress step={1} steps={3} />

      <div className="auth__banner">
        <SignupHero expression={expression} look={look} pulse={mascot.pulse} />
      </div>

      <h1 className="auth__title setup__title">How should Sprout call you?</h1>
      <p className="auth__sub setup__sub">Pick a nickname. Friends see it on Ranks and your profile.</p>

      <form className="form form--roomy" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="nick" className="field__label">Nickname</label>
          <div className={`input ${error ? 'input--error' : ''}`}>
            <input
              id="nick"
              type="text"
              autoComplete="nickname"
              maxLength={MAX}
              placeholder="Type your nickname"
              value={nick}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onChange={(e) => {
                setNick(e.target.value)
                mascot.clear()
                if (error) setError(undefined)
              }}
              aria-invalid={!!error}
              aria-describedby={error ? 'nick-error' : undefined}
            />
            <span className="input__suffix">{clean.length}/{MAX}</span>
          </div>
          {error && <p id="nick-error" className="field__error">{error}</p>}
          {!clean && suggestion && (
            <button type="button" className="nick-suggest" onClick={() => setNick(suggestion)}>
              Use “{suggestion}”
            </button>
          )}
          {clean && <p className="nick-preview">Sprout will say: <strong>“Hi, {clean}!”</strong></p>}
        </div>

        <button type="submit" className="btn btn--lime" disabled={saving}>
          {saving ? <span className="spinner spinner--dark" aria-label="Saving" /> : 'Continue'}
        </button>
      </form>
    </main>
  )
}
