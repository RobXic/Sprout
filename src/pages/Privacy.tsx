import BackButton from '../components/BackButton'

const CAN = [
  ['⏱️', 'When to lock', 'It knows the apps you picked should lock at 6:00 AM and opens them after your break.'],
  ['🛡️', 'Which apps to lock', 'Only the ones you picked in Apple’s own picker, as private tokens.'],
]
const CANNOT = [
  ['🙈', 'Which apps you picked', 'Apple gives Sprout anonymous tokens, never app names or icons.'],
  ['💬', 'What you do in apps', 'No messages, photos, posts, searches or browsing history.'],
  ['📍', 'Where you are', 'Screen Time shares no location. Weather cards only use location if you turn it on.'],
  ['📤', 'Sending it anywhere', 'Screen Time data stays on your iPhone and is never uploaded.'],
]

/** Plain-language privacy page: what Screen Time lets Sprout see, and what it never can. */
export default function Privacy() {
  return (
    <main className="screen privacy">
      <header className="screen__top settings__top">
        <BackButton fallback="/settings" />
        <h1 className="settings__title">Privacy</h1>
      </header>
      <section className="privacy__hero">
        <span aria-hidden="true">🔒</span>
        <h2>Your phone time stays yours</h2>
        <p>App Block uses Apple’s Screen Time. Apple built it so apps like Sprout can lock apps without seeing your private data.</p>
      </section>

      <h2 className="sgroup__title">What Sprout can do</h2>
      <ul className="privacy__list is-can">
        {CAN.map(([i, t, d]) => <li key={t}><span aria-hidden="true">{i}</span><div><strong>{t}</strong>{d}</div></li>)}
      </ul>

      <h2 className="sgroup__title">What Sprout can never see</h2>
      <ul className="privacy__list is-cannot">
        {CANNOT.map(([i, t, d]) => <li key={t}><span aria-hidden="true">{i}</span><div><strong>{t}</strong>{d}</div></li>)}
      </ul>

      <h2 className="sgroup__title">Your other data</h2>
      <div className="privacy__text">
        <p><strong>Break moments</strong> (notes and photos) are only shown on your profile, and only if you add them.</p>
        <p><strong>Location, weather and time</strong> are optional. Turn them off any time in Settings → Sprout can use.</p>
        <p><strong>Turning App Block off</strong> unlocks everything right away. You can also remove Sprout in iPhone Settings → Screen Time.</p>
        <p><strong>Deleting your account</strong> (Settings → Delete account) removes your streak, XP, Seeds and moments.</p>
      </div>
      <p className="settings__version">This prototype keeps everything in your browser while it’s open. Nothing is sent to a server.</p>
    </main>
  )
}
