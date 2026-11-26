import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { useProfile } from './Profile'
import { streakCheck, type StreakEvent } from './habits'

/** On app screens, checks for missed days (a Streak Freeze saves the streak) and Bloom's monthly free freeze. */
export default function StreakWatcher() {
  const { profile, update } = useProfile()
  const { pathname } = useLocation()
  const [event, setEvent] = useState<StreakEvent | null>(null)
  const inApp = !['/', '/login', '/signup'].includes(pathname) && !pathname.startsWith('/setup') && !pathname.startsWith('/forgot')
  useEffect(() => {
    if (!inApp) return
    const res = streakCheck(profile)
    if (!res) return
    update(res.patch)
    // Show the most important thing: saved or lost beats the monthly gift.
    setEvent(res.events.find((e) => e.kind !== 'gift') ?? res.events[0] ?? null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inApp, profile.streak.last, profile.bloom, profile.freezes])
  if (!event) return null
  const view = {
    saved: { icon: '🧊', title: 'Streak saved!', text: `You missed ${event.kind === 'saved' && event.used > 1 ? `${event.used} days` : 'a day'}, so a Streak Freeze kept your ${event.kind === 'saved' ? event.days : 0}-day streak alive.`, cls: 'is-saved' },
    lost: { icon: '💔', title: 'Your streak ended', text: `No Streak Freeze to cover the missed day, so your ${event.kind === 'lost' ? event.days : 0}-day streak reset. Take a break today to start again! Tip: keep a freeze from the Shop.`, cls: 'is-lost' },
    gift: { icon: '🎁', title: 'Free Streak Freeze', text: 'Your Bloom membership gives you one Streak Freeze every month. It’s ready if you miss a day.', cls: 'is-gift' },
  }[event.kind]
  return createPortal(
    <div className="tdialog" onClick={(e) => e.target === e.currentTarget && setEvent(null)}>
      <div className={`tdialog__sheet freezepop ${view.cls}`} role="dialog" aria-modal="true" aria-labelledby="freeze-title">
        <span className="freezepop__icon" aria-hidden="true">{view.icon}</span>
        {event.kind === 'saved' && Array.from({ length: 10 }, (_, i) => <i key={i} className="freezepop__flake" style={{ left: `${8 + i * 9}%`, animationDelay: `${(i % 5) * 0.2}s` }} />)}
        <h2 id="freeze-title" className="tdialog__title">{view.title}</h2>
        <p className="tdialog__text">{view.text}</p>
        <button type="button" className="btn btn--lime tdialog__apply" onClick={() => setEvent(null)} autoFocus>OK</button>
      </div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}
