import { useNavigate } from 'react-router-dom'
import { Mascot } from '../components/Illustrations'
import { useProfile } from '../components/Profile'
import { LOCK_LABEL, blockOf, namesText } from '../components/appBlock'

/**
 * What you see when you open a blocked app. On iPhone, Screen Time draws this "shield" over the
 * app, using Sprout's own icon, words, colours and buttons; here it's shown as a full screen.
 */
export default function Blocked() {
  const navigate = useNavigate()
  const { profile } = useProfile()
  const b = blockOf(profile)
  const unlocked = b.status === 'unlocked'
  return (
    <main className="screen shield">
      {/* the blocked app, blurred out behind the shield */}
      <div className="shield__app" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="shield__post"><span /><i /><b /></div>
        ))}
      </div>
      <div className="shield__card" role="alertdialog" aria-labelledby="shield-title" aria-describedby="shield-text">
        <span className="shield__lock" aria-hidden="true">🔒</span>
        <svg className="shield__buddy" viewBox="0 0 200 230" aria-hidden="true"><Mascot mood="excited" width={200} expression="cool" /></svg>
        <h1 id="shield-title" className="shield__title">{unlocked ? 'You earned it! 🌱' : 'Time for a Sprout break'}</h1>
        <p id="shield-text" className="shield__text">
          {unlocked
            ? 'You finished a break, so your apps are open for the rest of today.'
            : `It’s past ${LOCK_LABEL}, so ${namesText(b.names) || 'these apps'} are locked. Draw a card and finish one break to open them until tomorrow.`}
        </p>
        <button type="button" className="shield__primary" onClick={() => navigate(unlocked ? '/home' : '/draw', { replace: true })}>
          {unlocked ? 'Back to Sprout' : 'Draw a card'}
        </button>
        <button type="button" className="shield__secondary" onClick={() => navigate(-1)}>Close</button>
      </div>
      <p className="shield__note">On iPhone, Screen Time shows this over the blocked app · simulated here</p>
    </main>
  )
}
