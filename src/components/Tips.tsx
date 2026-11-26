import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Mascot } from './Illustrations'
import { useProfile } from './Profile'

/**
 * A first-run tip: a small card with Sprout that pops up the first time someone opens a screen,
 * and never again once they tap "Got it".
 */
export default function Tip({ id, title, text }: { id: string; title: string; text: string }) {
  const { profile, update } = useProfile()
  const seen = profile.tipsSeen?.includes(id)
  const [show, setShow] = useState(false)
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    if (seen) return
    const t = window.setTimeout(() => setShow(true), 700)
    return () => window.clearTimeout(t)
  }, [seen])
  if (seen || !show) return null
  const close = () => {
    setLeaving(true)
    window.setTimeout(() => update({ tipsSeen: [...(profile.tipsSeen ?? []), id] }), 220)
  }
  return createPortal(
    <div className={`tip ${leaving ? 'is-leaving' : ''}`} role="dialog" aria-labelledby={`tip-${id}`} aria-describedby={`tipt-${id}`}>
      <svg className="tip__buddy" viewBox="0 0 200 230" aria-hidden="true"><Mascot mood="excited" width={200} expression="happy" /></svg>
      <div className="tip__body">
        <p id={`tip-${id}`} className="tip__title">{title}</p>
        <p id={`tipt-${id}`} className="tip__text">{text}</p>
        <button type="button" className="tip__btn" onClick={close} autoFocus>Got it</button>
      </div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}
