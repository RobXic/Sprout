import { useEffect, useRef, useState } from 'react'
import ShopArt from './ShopArt'
import SeedIcon from './SeedIcon'
import { useProfile } from './Profile'
import { useToast } from './Toast'
import type { ShopItem } from './shopData'
import ApplyThemeDialog from './ApplyThemeDialog'
import CourseDialog from './CourseDialog'
import { newCode } from './redeem'
import { todayKey } from './Profile'

/**
 * One Shop item. Tap the price once to see "Buy for …?", tap again to buy.
 * Bloom items need a membership. Buying a theme asks "Apply now?"; owned themes
 * show Apply (or ✓ In use).
 */
export default function ShopCard({ item }: { item: ShopItem }) {
  const { profile, update } = useProfile()
  const toast = useToast()
  const owned = profile.owned.includes(item.id)
  const isTheme = item.category === 'themes'
  const inUse = isTheme && profile.theme === item.id
  const [askApply, setAskApply] = useState(false)
  const [askOpen, setAskOpen] = useState<null | 'fresh' | 'view'>(null)
  const code = profile.courseCodes?.[item.id]
  const inPocket = !!profile.pocket?.some((p) => p.id === item.id)
  const apply = () => {
    update({ theme: item.id })
    toast(`${item.title} theme applied 🎨`)
  }
  const [confirming, setConfirming] = useState(false)
  const [justBought, setJustBought] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const shake = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    btn.current?.animate(
      [{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(-2px)' }, { transform: 'none' }],
      { duration: 380, easing: 'ease-in-out' },
    )
  }

  const onPrice = () => {
    if (owned && isTheme) return inUse ? toast(`${item.title} is your theme. Switch back any time in Shop → Themes.`) : apply()
    if (owned) return toast(`You already own ${item.title}.`)
    if (item.bloom && !profile.bloom) return toast(`Join Sprout Bloom to unlock ${item.title}.`)
    if (!confirming) {
      if (profile.seeds < item.price) {
        shake()
        return toast(`You need ${item.price - profile.seeds} more Seeds for ${item.title}.`)
      }
      setConfirming(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setConfirming(false), 3000)
      return
    }
    window.clearTimeout(timer.current)
    setConfirming(false)
    update({
      seeds: profile.seeds - item.price,
      owned: [...profile.owned, item.id],
      // A course comes with a redemption code for its partner site.
      ...(item.course ? { courseCodes: { ...profile.courseCodes, [item.id]: newCode(item.course.partner) } } : {}),
    })
    setJustBought(true)
    timer.current = window.setTimeout(() => setJustBought(false), 900)
    if (isTheme) setAskApply(true)
    else if (item.course) setAskOpen('fresh')
    else toast(`${item.title} is yours! 🌱`)
  }

  const state = inUse ? 'is-owned' : owned && isTheme ? 'is-apply' : owned ? 'is-owned' : item.bloom && !profile.bloom ? 'is-bloom' : confirming ? 'is-confirm' : ''
  const label = inUse
    ? `${item.title}: theme in use`
    : owned && isTheme
      ? `Apply the ${item.title} theme`
      : owned
    ? `${item.title}: owned`
    : item.bloom && !profile.bloom
      ? `${item.title}: ${item.price} Seeds, needs Sprout Bloom`
      : confirming
        ? `Confirm: buy ${item.title} for ${item.price} Seeds`
        : `Buy ${item.title} for ${item.price} Seeds`

  return (
    <article className={`shop-card ${justBought ? 'just-bought' : ''}`}>
      <div className="shop-card__art">
        <ShopArt art={item.art} />
        {item.bloom && (
          <span className="bloom-badge">
            <BloomIcon /> Bloom
          </span>
        )}
        {item.course && <span className="partner-tag">on {item.course.partner}</span>}
      </div>
      <h3 className="shop-card__title">{item.title}</h3>
      <p className="shop-card__sub">{item.sub}</p>
      {owned && item.course ? (
        // Bought courses show their redemption code again (and the Redeem / Pocket choice).
        <button type="button" className="price is-open" onClick={() => setAskOpen('view')} aria-label={`View the ${item.title} redemption code for ${item.course.partner}`}>
          🎟️ View code{inPocket ? ' · in pocket' : ''}
        </button>
      ) : (
      <button ref={btn} type="button" className={`price ${state}`} onClick={onPrice} onBlur={() => setConfirming(false)} aria-label={label}>
        {inUse ? (
          <>
            <CheckIcon /> In use
          </>
        ) : owned && isTheme ? (
          <>🎨 Apply</>
        ) : owned ? (
          <>
            <CheckIcon /> Owned
          </>
        ) : confirming ? (
          <>Buy for {item.price}?</>
        ) : (
          <>
            <SeedIcon size={17} /> {item.price} Seeds
            {item.bloom && !profile.bloom && <LockIcon />}
          </>
        )}
      </button>
      )}
      {askOpen && item.course && code && (
        <CourseDialog
          item={item}
          code={code}
          fresh={askOpen === 'fresh'}
          inPocket={inPocket}
          onRedeem={() => {
            setAskOpen(null)
            const pocket = profile.pocket ?? []
            update({ pocket: inPocket ? pocket.map((p) => (p.id === item.id ? { ...p, used: true } : p)) : pocket })
            toast(`Code copied — paste it on ${item.course!.partner} 🎟️`)
          }}
          onPocket={() => {
            setAskOpen(null)
            update({
              pocket: [
                ...(profile.pocket ?? []),
                { id: item.id, title: item.title, partner: item.course!.partner, url: item.course!.url, code, added: todayKey() },
              ],
            })
            toast(`${item.title} code saved in your pocket 👝`)
          }}
          onClose={() => setAskOpen(null)}
        />
      )}
      {askApply && (
        <ApplyThemeDialog
          item={item}
          onApply={() => {
            setAskApply(false)
            apply()
          }}
          onLater={() => {
            setAskApply(false)
            toast(`${item.title} saved. Apply it any time from Shop → Themes.`)
          }}
        />
      )}
    </article>
  )
}

export function BloomIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={12 + Math.cos(((a - 90) * Math.PI) / 180) * 6} cy={12 + Math.sin(((a - 90) * Math.PI) / 180) * 6} r="4.6" fill="#F7B8D2" />
      ))}
      <circle cx="12" cy="12" r="3.4" fill="#FFD45C" />
    </svg>
  )
}

export function ExternalIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg className="price__lock" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}
