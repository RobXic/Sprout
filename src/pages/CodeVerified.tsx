import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import BackButton from '../components/BackButton'
import { EnvelopeHero } from '../components/Illustrations'

export default function CodeVerified() {
  const navigate = useNavigate()
  const email = (useLocation().state as { email?: string } | null)?.email

  // Only reachable by verifying a code.
  if (!email) return <Navigate to="/forgot-password" replace />

  return (
    <main className="screen screen--auth">
      <header className="screen__top">
        <BackButton fallback="/forgot-password" />
        <Logo />
      </header>

      <div className="auth__banner">
        <EnvelopeHero mode="send" verified />
      </div>

      <div className="screen__fill">
        <div className="auth__lead">
          <h1 className="auth__title">Code verified!</h1>
          <p className="auth__sub">
            Choose a new password
            <br /> for your Sprout account.
          </p>
        </div>

        <button type="button" className="btn btn--lime btn--pinned" onClick={() => navigate('/forgot-password/new', { state: { email } })}>
          Set new password
        </button>
      </div>
    </main>
  )
}
