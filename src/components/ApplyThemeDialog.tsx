import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import ShopArt from './ShopArt'
import { themeFor } from './themes'
import type { ShopItem } from './shopData'

/**
 * Right after buying a theme: "Apply it now?" with a little preview of the app in that theme.
 * Escape or tapping outside means "Later".
 */
export default function ApplyThemeDialog({ item, onApply, onLater }: { item: ShopItem; onApply: () => void; onLater: () => void }) {
  const theme = themeFor(item)
  const applyBtn = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    applyBtn.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onLater()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onLater])

  // Rendered into the phone frame, so it sits above the app (and wears the current theme).
  const host = document.querySelector('.device') ?? document.body
  return createPortal(
    <div className="tdialog" onClick={(e) => e.target === e.currentTarget && onLater()}>
      <div className="tdialog__sheet" role="dialog" aria-modal="true" aria-labelledby="tdialog-title" aria-describedby="tdialog-desc">
        <div className="tdialog__art">
          <ShopArt art={item.art} />
        </div>
        <h2 id="tdialog-title" className="tdialog__title">{item.title} is yours! 🎉</h2>
        <p id="tdialog-desc" className="tdialog__text">Apply it now to give the whole app this look?</p>

        {/* mini preview of the app in the new theme */}
        <div className={`tpreview ${theme?.dark ? 'theme-dark' : ''}`} style={theme?.vars} aria-hidden="true">
          <div className="tpreview__top">
            <span className="tpreview__logo" />
            <span className="tpreview__chip" />
          </div>
          <span className="tpreview__line tpreview__line--title" />
          <span className="tpreview__line" />
          <div className="tpreview__card">
            <span className="tpreview__line tpreview__line--accent" />
            <span className="tpreview__btn" />
          </div>
          <div className="tpreview__tabs">
            <span className="is-on" />
            <span />
            <span className="tpreview__draw" />
            <span />
            <span />
          </div>
        </div>

        <button ref={applyBtn} type="button" className="btn btn--lime tdialog__apply" onClick={onApply}>
          Apply now
        </button>
        <button type="button" className="link link--strong tdialog__later" onClick={onLater}>
          Apply later
        </button>
        <p className="tdialog__note">You can switch themes any time in Shop → Themes.</p>
      </div>
    </div>,
    host,
  )
}
