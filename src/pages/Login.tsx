import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import { LoginHero, type Expression } from '../components/Illustrations'
import { lookAt, useReaction } from '../components/useReaction'
import { useToast } from '../components/Toast'
import { useProfile } from '../components/Profile'
import { EMAIL_RE, EmailField, GoogleIcon, OrDivider, PasswordField } from '../components/AuthFields'

type Errors = { email?: string; password?: string }

// No backend yet: in this prototype a password shorter than this counts as wrong.
const DEMO_MIN_PASSWORD = 8
// Let the mascot cheer before moving on.
const CHEER_MS = 1300

export default function Login() {
  const toast = useToast()
  const { reset } = useProfile()
  const navigate = useNavigate()
  // Prefilled when arriving from a password reset.
  const arrivedWith = useLocation().state as { email?: string } | null
  const [email, setEmail] = useState(arrivedWith?.email ?? '')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [focus, setFocus] = useState<'email' | 'password' | null>(null)
  const [showingPassword, setShowingPassword] = useState(false)
  const mascot = useReaction()

  // Mascot: watches the email being typed, covers its eyes for the password
  // (peeks when the password is shown), and reacts to errors and success.
  const live: Expression = focus === 'password' ? (showingPassword ? 'peek' : 'shy') : focus === 'email' ? 'watching' : 'idle'
  // While the login is being checked it waits nervously ("HMM…").
  const expression = mascot.reaction ?? (submitting ? 'worried' : live)
  const fieldFocus = (field: 'email' | 'password') => (on: boolean) => setFocus((cur) => (on ? field : cur === field ? null : cur))

  const validate = (): Errors => {
    const next: Errors = {}
    if (!email.trim()) next.email = 'Please enter your email.'
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.'
    if (!password) next.password = 'Please enter your password.'
    return next
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return mascot.play('sad', 1900)
    setSubmitting(true)
    // No backend yet — simulate a request.
    await new Promise((r) => setTimeout(r, 900))
    setSubmitting(false)
    if (password.length < DEMO_MIN_PASSWORD) {
      setErrors({ password: 'That password isn’t right. Try again.' })
      return mascot.play('sad', 1900)
    }
    mascot.play('cheer', 2400)
    toast(`Welcome back, ${email.split('@')[0]}! 🌱`)
    setSubmitting(true) // keep the button busy while the mascot cheers
    await new Promise((r) => setTimeout(r, CHEER_MS))
    // An existing account: load its progress (sample data until there's a backend).
    reset('returning', { email: email.trim() })
    // Returning users already set up their profile, so they go straight Home.
    navigate('/home', { replace: true })
  }

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton />
        <Logo />
      </header>

      <div className="auth__banner">
        <LoginHero expression={expression} look={lookAt(email)} pulse={mascot.pulse} />
      </div>

      <h1 className="auth__title">Welcome back</h1>
      <p className="auth__sub">Log in to pick up where you left off.</p>

      <form className="form" onSubmit={onSubmit} noValidate>
        <EmailField
          value={email}
          error={errors.email}
          onFocusChange={fieldFocus('email')}
          onChange={(v) => { setEmail(v); mascot.clear(); if (errors.email) setErrors((x) => ({ ...x, email: undefined })) }}
        />
        <PasswordField
          value={password}
          error={errors.password}
          autoComplete="current-password"
          onFocusChange={fieldFocus('password')}
          onVisibleChange={setShowingPassword}
          onChange={(v) => { setPassword(v); mascot.clear(); if (errors.password) setErrors((x) => ({ ...x, password: undefined })) }}
          labelAction={
            <button type="button" className="link link--strong" onClick={() => navigate('/forgot-password', { state: { from: 'login' } })}>
              Forgot password?
            </button>
          }
        />
        <button type="submit" className="btn btn--purple" disabled={submitting}>
          {submitting ? <span className="spinner" aria-label="Logging in" /> : 'Log in'}
        </button>
      </form>

      <OrDivider />

      <button type="button" className="btn btn--outline btn--google" onClick={() => toast('Google sign-in is coming soon!')}>
        <GoogleIcon /> Continue with Google
      </button>

      <p className="auth__footer">
        New to Sprout?{' '}
        <button type="button" className="link link--underline" onClick={() => navigate('/signup', { replace: true })}>
          Create an account
        </button>
      </p>
    </main>
  )
}
