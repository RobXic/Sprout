import SeedIcon from './SeedIcon'
import { useProfile } from './Profile'
import { useCountUp } from './useCountUp'

/** The "720 Seeds" balance chip; counts to the new total when it changes. */
export default function SeedsChip() {
  const { profile } = useProfile()
  const shown = useCountUp(profile.seeds)
  return (
    <span key={profile.seeds} className="stat stat--seeds" aria-label={`${profile.seeds} Seeds`}>
      <SeedIcon /> {shown} Seeds
    </span>
  )
}
