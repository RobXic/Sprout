import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import { EnvelopeHero } from '../components/Illustrations'
import { EMAIL_RE, EmailField } from '../components/AuthFields'

const SEND_ANIMATION_MS = 1300

export default function ForgotPassword() {
  const navigate = useNavigate()
  const location = useLocation()
  const entry = (location.state ?? {}) as { email?: string; from?: string }
  // Keep the address when coming back from the code screen.
  const [email, setEmail] = useState(entry.email ?? '')
  const [error, setError] = useState<string>()
  const [submitting, setSubmitting] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) return setError('Please enter your email.')
    if (!EMAIL_RE.test(value)) return setError('That email doesn’t look quite right.')
    setSubmitting(true)
    // No backend yet — simulate sending the code while the envelope flies off.
    await new Promise((r) => setTimeout(r, SEND_ANIMATION_MS))
    setSubmitting(false)
    // Remember the address on this screen's history entry, then move on.
    navigate(location.pathname, { replace: true, state: { ...entry, email: value } })
    navigate('/forgot-password/code', { state: { email: value } })
  }

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton fallback="/login" />
        <Logo />
      </header>

      <div className="auth__banner">
        <EnvelopeHero mode="send" sending={submitting} />
      </div>

      <h1 className="auth__title">Forgot Password?</h1>
      <p className="auth__sub">
        Enter the email you use for Sprout.
        <br /> We’ll send a 6-digit reset code.
      </p>

      <form className="form form--roomy" onSubmit={onSubmit} noValidate>
        <EmailField
          value={email}
          error={error}
          onChange={(v) => { setEmail(v); if (error) setError(undefined) }}
        />
        <button type="submit" className="btn btn--lime" disabled={submitting}>
          {submitting ? <span className="spinner spinner--dark" aria-label="Sending code" /> : 'Send reset code'}
        </button>
      </form>

      <p className="auth__center">
        <button type="button" className="link link--strong" onClick={() => (entry.from === 'login' ? navigate(-1) : navigate('/login', { replace: true }))}>
          Back to log in
        </button>
      </p>
    </main>
  )
}
