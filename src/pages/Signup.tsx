import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import { SignupHero, type Expression } from '../components/Illustrations'
import { lookAt, useReaction } from '../components/useReaction'
import { useToast } from '../components/Toast'
import { useProfile } from '../components/Profile'
import { EMAIL_RE, EmailField, GoogleIcon, OrDivider, PasswordField } from '../components/AuthFields'

const MIN_PASSWORD = 8
// Let the mascot cheer before moving on.
const CHEER_MS = 1300

type Errors = { email?: string; password?: string }

export default function Signup() {
  const toast = useToast()
  const { reset } = useProfile()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [focus, setFocus] = useState<'email' | 'password' | null>(null)
  const mascot = useReaction()

  // Mascot: follows the email being typed, worries while the password is too short,
  // hops with joy once it is long enough, and reacts to errors and success.
  const live: Expression =
    focus === 'password'
      ? password.length === 0 ? 'watching' : password.length < MIN_PASSWORD ? 'worried' : 'happy'
      : focus === 'email' ? 'watching' : 'idle'
  const expression = mascot.reaction ?? live
  const look = lookAt(focus === 'password' ? password : email)
  const fieldFocus = (field: 'email' | 'password') => (on: boolean) => setFocus((cur) => (on ? field : cur === field ? null : cur))

  const validate = (): Errors => {
    const next: Errors = {}
    if (!email.trim()) next.email = 'Please enter your email.'
    else if (!EMAIL_RE.test(email.trim())) next.email = 'That email doesn’t look quite right.'
    if (!password) next.password = 'Please choose a password.'
    else if (password.length < MIN_PASSWORD) next.password = `Use at least ${MIN_PASSWORD} characters.`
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
    mascot.play('cheer', 2400)
    toast('Account created! Welcome to Sprout 🌱')
    // Keep the button busy while the mascot cheers, then start profile setup.
    await new Promise((r) => setTimeout(r, CHEER_MS))
    // A brand-new account starts from zero: no Seeds, streak, quests or history yet.
    reset('new', { email: email.trim() })
    // New accounts answer the setup questions (nickname, age, interests) first.
    navigate('/setup/nickname', { replace: true })
  }

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton />
        <Logo />
      </header>

      <div className="auth__banner">
        <SignupHero expression={expression} look={look} pulse={mascot.pulse} />
      </div>

      <h1 className="auth__title">Create your account</h1>
      <p className="auth__sub">A little more offline time starts here.</p>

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
          autoComplete="new-password"
          hint={`Use at least ${MIN_PASSWORD} characters`}
          onFocusChange={fieldFocus('password')}
          onChange={(v) => { setPassword(v); mascot.clear(); if (errors.password) setErrors((x) => ({ ...x, password: undefined })) }}
          labelAction={
            <button type="button" className="link link--strong" onClick={() => navigate('/forgot-password')}>
              Forgot password?
            </button>
          }
        />
        <button type="submit" className="btn btn--lime btn--cased" disabled={submitting}>
          {submitting ? <span className="spinner spinner--dark" aria-label="Creating your account" /> : 'Create an account'}
        </button>
      </form>

      <OrDivider />

      <button type="button" className="btn btn--outline btn--google" onClick={() => toast('Google sign-in is coming soon!')}>
        <GoogleIcon /> Continue with Google
      </button>

      <p className="auth__footer">
        Already have an account?{' '}
        <button type="button" className="link link--underline" onClick={() => navigate('/login', { replace: true })}>
          Log in
        </button>
      </p>
    </main>
  )
}
