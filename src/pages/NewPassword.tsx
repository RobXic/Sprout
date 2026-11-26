import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import { LockHero } from '../components/Illustrations'
import { PasswordField } from '../components/AuthFields'
import { useToast } from '../components/Toast'

const MIN_PASSWORD = 8

type Errors = { password?: string; confirm?: string }

export default function NewPassword() {
  const navigate = useNavigate()
  const toast = useToast()
  const email = (useLocation().state as { email?: string } | null)?.email
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  // Only reachable after verifying a code.
  if (!email) return <Navigate to="/forgot-password" replace />

  // The card's dots fill as the new password grows (full at 8 characters);
  // the padlock snaps shut once both fields match.
  const filled = Math.min(6, Math.ceil((password.length * 6) / MIN_PASSWORD))
  const matches = password.length >= MIN_PASSWORD && confirm === password

  const validate = (): Errors => {
    const next: Errors = {}
    if (!password) next.password = 'Please enter a new password.'
    else if (password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters.`
    if (!confirm) next.confirm = 'Please re-enter your new password.'
    else if (confirm !== password) next.confirm = 'Passwords don’t match.'
    return next
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return
    setSaving(true)
    // No backend yet — simulate saving while the padlock celebrates.
    await new Promise((r) => setTimeout(r, 1000))
    toast('Password updated! Log in with your new password.')
    // Back from Log in should not return into the reset flow.
    navigate('/login', { replace: true, state: { email, backTo: '/' } })
  }

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton fallback="/forgot-password" />
        <Logo />
      </header>

      <div className="auth__banner">
        <LockHero filled={filled} locked={matches} error={!!errors.confirm || !!errors.password} done={saving} />
      </div>

      <h1 className="auth__title">Set new password</h1>
      <p className="auth__sub">Enter and confirm your new password.</p>

      <form className="form form--fill" onSubmit={onSubmit} noValidate>
        <PasswordField
          id="new-password"
          label="New password"
          placeholder="Enter a new password"
          autoComplete="new-password"
          hint={`Use at least ${MIN_PASSWORD} characters`}
          value={password}
          error={errors.password}
          onChange={(v) => { setPassword(v); if (errors.password || errors.confirm) setErrors({}) }}
        />
        <div className="field-stack">
          <PasswordField
            id="confirm-password"
            label="Confirm new password"
            placeholder="Re-enter your new password"
            autoComplete="new-password"
            value={confirm}
            error={errors.confirm}
            onChange={(v) => { setConfirm(v); if (errors.confirm) setErrors((x) => ({ ...x, confirm: undefined })) }}
          />
          {matches && !errors.confirm && (
            <p className="field__ok" role="status">
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="#5DB52B" />
                <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Passwords match
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--lime btn--pinned" disabled={saving}>
          {saving ? <span className="spinner spinner--dark" aria-label="Saving your new password" /> : 'Set new password'}
        </button>
      </form>
    </main>
  )
}
