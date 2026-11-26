import logoUrl from '../assets/sprout-logo.webp'
import SeedsChip from './SeedsChip'
import { useProfile } from './Profile'

/** Logo, streak and Seeds: the top bar of the main tabs. Pins with a divider once the page scrolls. */
export default function AppHeader({ stuck }: { stuck: boolean }) {
  const STREAK_DAYS = useProfile().profile.streak.days
  return (
    <header className={`home__top ${stuck ? 'is-stuck' : ''}`}>
      <img className="home__logo" src={logoUrl} alt="Sprout" width={640} height={246} draggable={false} />
      <div className="home__stats">
        <span className="stat stat--streak" aria-label={`${STREAK_DAYS}-day streak`}>
          <FlameIcon /> {STREAK_DAYS}
        </span>
        <SeedsChip />
      </div>
    </header>
  )
}

export function FlameIcon() {
  return (
    <svg className="flame" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2c1 4.5 6.5 6.5 6.5 12.5a6.5 6.5 0 0 1-13 0c0-3.2 2-5.3 3.2-6.4 0 2.2.9 3.4 2.2 3.4C11 8.5 11.4 5 12 2z" fill="#FF7A2F" />
      <path d="M12 12.5c1.2 2 3.3 2.7 3.3 5.2a3.3 3.3 0 0 1-6.6 0c0-2 1.7-3.2 3.3-5.2z" fill="#FFC53D" />
    </svg>
  )
}
