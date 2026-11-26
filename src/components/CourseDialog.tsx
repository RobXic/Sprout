import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import ShopArt from './ShopArt'
import { ExternalIcon } from './ShopCard'
import { copyText } from './redeem'
import type { ShopItem } from './shopData'

/**
 * A bought course's redemption code: which website it's for, the code (revealed letter by
 * letter), Copy, "Redeem now" (copies the code and opens the site) or "Keep in pocket".
 */
export default function CourseDialog({
  item,
  code,
  fresh,
  inPocket,
  onRedeem,
  onPocket,
  onClose,
}: {
  item: ShopItem
  code: string
  /** Just bought (vs. opened again from the card). */
  fresh: boolean
  inPocket: boolean
  onRedeem: () => void
  onPocket: () => void
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)
  const redeem = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    redeem.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  if (!item.course) return null
  const { partner, url } = item.course

  const copy = async () => {
    setCopied(await copyText(code))
    window.setTimeout(() => setCopied(false), 1800)
  }

  const host = document.querySelector('.device') ?? document.body
  return createPortal(
    <div className="tdialog" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="tdialog__sheet cdialog" role="dialog" aria-modal="true" aria-labelledby="cdialog-title" aria-describedby="cdialog-desc">
        <div className="tdialog__art">
          <ShopArt art={item.art} />
          <span className="partner-tag">on {partner}</span>
        </div>
        <h2 id="cdialog-title" className="tdialog__title">{fresh ? `${item.title} is yours! 🎉` : `Your ${item.title} code`}</h2>
        <p id="cdialog-desc" className="tdialog__text">
          Use this code on <strong>{partner}</strong> to unlock the class.
        </p>

        <div className="code" aria-label={`Redemption code ${code.split('').join(' ')}`}>
          <span className="code__chars" aria-hidden="true">
            {code.split('').map((ch, i) => (
              <span key={i} className={ch === '-' ? 'code__dash' : 'code__ch'} style={{ animationDelay: `${0.25 + i * 0.05}s` }}>
                {ch}
              </span>
            ))}
          </span>
          <button type="button" className={`code__copy ${copied ? 'is-done' : ''}`} onClick={copy}>
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>

        <ol className="code-steps">
          <li>Copy the code</li>
          <li>Open {partner}</li>
          <li>Paste it where it asks for a code</li>
        </ol>

        <a
          ref={redeem}
          className="btn btn--lime tdialog__apply"
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            void copyText(code)
            onRedeem()
          }}
        >
          Redeem now <ExternalIcon />
        </a>
        <button type="button" className="btn btn--outline cdialog__pocket" onClick={onPocket} disabled={inPocket}>
          {inPocket ? '✓ In your pocket' : '👝 Keep in pocket'}
        </button>
        <p className="tdialog__note">“Redeem now” copies the code and opens {partner} in a new tab. Pocket codes will appear on your Profile.</p>
      </div>
    </div>,
    host,
  )
}
