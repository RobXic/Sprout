import { useProfile } from './Profile'
import { useToast } from './Toast'
import SeedIcon from './SeedIcon'
import { FREEZE_MAX, FREEZE_PRICE } from './habits'

/** The Streak Freeze power-up in the Shop. */
export default function FreezeCard() {
  const { profile, update } = useProfile()
  const toast = useToast()
  const have = profile.freezes ?? 0
  const full = have >= FREEZE_MAX
  const buy = () => {
    if (full) return toast(`You can hold ${FREEZE_MAX} Streak Freezes at a time.`)
    if (profile.seeds < FREEZE_PRICE) return toast(`You need ${FREEZE_PRICE - profile.seeds} more Seeds for a Streak Freeze.`)
    update({ seeds: profile.seeds - FREEZE_PRICE, freezes: have + 1 })
    toast('Streak Freeze equipped 🧊 Your streak is safe for a missed day')
  }
  return (
    <section className="freezecard" aria-labelledby="freeze-h">
      <div className="freezecard__art" aria-hidden="true">
        <span className="freezecard__cube">🧊</span>
        <span className="freezecard__flame">🔥</span>
      </div>
      <div className="freezecard__text">
        <h2 id="freeze-h">Streak Freeze</h2>
        <p>Keeps your streak if you miss a day. Hold up to {FREEZE_MAX}.</p>
        <span className="freezecard__have" aria-label={`${have} of ${FREEZE_MAX} equipped`}>
          {Array.from({ length: FREEZE_MAX }, (_, i) => <i key={i} className={i < have ? 'is-on' : ''}>🧊</i>)}
          <small>{have} equipped{profile.bloom ? ' · 1 free monthly with Bloom' : ''}</small>
        </span>
      </div>
      <button type="button" className={`price ${full ? 'is-owned' : ''}`} onClick={buy}>
        {full ? 'Full' : <><SeedIcon size={16} /> {FREEZE_PRICE}</>}
      </button>
    </section>
  )
}
