import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import CodeInput from '../components/CodeInput'
import { EnvelopeHero } from '../components/Illustrations'

const CODE_LENGTH = 6
const RESEND_WAIT = 30 // seconds

export default function ResetCode() {
  const navigate = useNavigate()
  const email = (useLocation().state as { email?: string } | null)?.email
  const [code, setCode] = useState('')
  const [error, setError] = useState<string>()
  const [verifying, setVerifying] = useState(false)
  const [wait, setWait] = useState(0) // seconds left before another resend is allowed
  const [resending, setResending] = useState(false)
  const [delivery, setDelivery] = useState(0)

  useEffect(() => {
    if (wait <= 0) return
    const t = window.setTimeout(() => setWait((s) => s - 1), 1000)
    return () => window.clearTimeout(t)
  }, [wait])

  // The code screen only makes sense after an email was entered.
  if (!email) return <Navigate to="/forgot-password" replace />

  const complete = code.length === CODE_LENGTH

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!complete) return setError(`Enter all ${CODE_LENGTH} digits of the code.`)
    setVerifying(true)
    // No backend yet — any 6-digit code is accepted.
    await new Promise((r) => setTimeout(r, 800))
    setVerifying(false)
    navigate('/forgot-password/verified', { state: { email } })
  }

  const resend = async () => {
    if (wait > 0 || resending) return
    setResending(true)
    await new Promise((r) => setTimeout(r, 600))
    setResending(false)
    setCode('')
    setError(undefined)
    setWait(RESEND_WAIT)
    setDelivery((d) => d + 1)
    document.getElementById('reset-code')?.focus()
  }

  const mmss = `${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}`

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton fallback="/forgot-password" />
        <Logo />
      </header>

      <div className="auth__banner">
        <EnvelopeHero mode="receive" filled={code.length} complete={complete} error={!!error} delivery={delivery} />
      </div>

      <h1 className="auth__title">Check your email</h1>
      <p className="auth__sub">
        Enter the 6-digit code sent to
        <br />
        <strong className="auth__email">{email}</strong>
      </p>

      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <span id="reset-code-label" className="field__label">Reset code</span>
          <CodeInput
            length={CODE_LENGTH}
            value={code}
            onChange={(v) => { setCode(v); if (error) setError(undefined) }}
            error={!!error}
            labelId="reset-code-label"
            describedBy={error ? 'code-error' : undefined}
            autoFocus
          />
          {error && <p id="code-error" className="field__error">{error}</p>}
        </div>

        <button
          type="submit"
          className={`btn btn--lime ${complete ? '' : 'btn--soft'}`}
          disabled={verifying}
          aria-disabled={!complete || undefined}
        >
          {verifying ? <span className="spinner spinner--dark" aria-label="Verifying code" /> : 'Verify code'}
        </button>
      </form>

      <div className="resend">
        <p className="resend__q">Didn’t get the code?</p>
        {wait > 0 ? (
          <button type="button" className="resend__btn resend__btn--wait" disabled>
            <ClockIcon /> Resend in {mmss}
          </button>
        ) : (
          <button type="button" className="resend__btn" onClick={resend} disabled={resending}>
            {resending ? 'Sending…' : 'Resend code'}
          </button>
        )}
        <p className="resend__note" role="status">
          {wait > 0 && (
            <>
              <CheckIcon /> Code resent
            </>
          )}
        </p>
      </div>
    </main>
  )
}

function ClockIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#5DB52B" />
      <path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
