import { useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import { WelcomeHero } from '../components/Illustrations'

export default function Welcome() {
  const navigate = useNavigate()

  return (
    <main className="screen screen--welcome">
      <header className="screen__top">
        <Logo />
      </header>

      <div className="welcome__hero">
        <WelcomeHero />
        {/* Real text (not part of the scaled drawing) so it stays at its exact type size. */}
        <span className="bubble" aria-hidden="true">LET&rsquo;S PLAY!</span>
      </div>

      <section className="welcome__copy">
        <h1 className="welcome__title">
          Your next break
          <span className="welcome__accent">is one card away.</span>
        </h1>
        <p className="welcome__sub">
          Draw a card and find a fun way
          <br /> to spend time offline.
        </p>
      </section>

      <div className="welcome__actions">
        <button type="button" className="btn btn--lime" onClick={() => navigate('/signup')}>
          Get started
        </button>
        <button type="button" className="btn btn--outline" onClick={() => navigate('/login')}>
          Log in
        </button>
      </div>
    </main>
  )
}
