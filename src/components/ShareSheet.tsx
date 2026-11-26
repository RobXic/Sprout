import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { copyText } from './redeem'
import { useToast } from './Toast'

/**
 * A phone-style share sheet for a streak milestone: a card preview you can save as an image,
 * a row of places to share, and copy link / save / more (the phone's own share menu when it has one).
 */
/** What the shared card shows (defaults to a streak milestone). */
export type ShareCard = { big: string; label: string; emoji: string; by?: string; text: string; file: string }

export default function ShareSheet({ days = 0, name, onClose, card }: { days?: number; name?: string; onClose: () => void; card?: ShareCard }) {
  const sc: ShareCard = card ?? {
    big: String(days),
    label: 'day streak',
    emoji: '🔥',
    by: name ? `${name} takes a break offline every day` : 'Taking a break offline every day',
    text: `🔥 I'm on a ${days}-day streak on Sprout, taking real breaks offline every day! 🌱`,
    file: `sprout-${days}-day-streak`,
  }
  const toast = useToast()
  const [closing, setClosing] = useState(false)
  const canvas = useRef<HTMLCanvasElement | null>(null)
  const text = sc.text
  const link = 'https://sprout.app/streak'

  const close = () => {
    setClosing(true)
    window.setTimeout(onClose, 220)
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Draws the milestone card to a canvas (used for Save image and native sharing). */
  const drawCard = () => {
    const c = canvas.current ?? document.createElement('canvas')
    canvas.current = c
    c.width = 1080
    c.height = 1350
    const g = c.getContext('2d')!
    const bg = g.createLinearGradient(0, 0, 0, 1350)
    bg.addColorStop(0, '#2B2450')
    bg.addColorStop(1, '#14112A')
    g.fillStyle = bg
    g.fillRect(0, 0, 1080, 1350)
    const glow = g.createRadialGradient(540, 520, 20, 540, 520, 420)
    glow.addColorStop(0, 'rgba(255,170,60,.55)')
    glow.addColorStop(1, 'rgba(255,170,60,0)')
    g.fillStyle = glow
    g.fillRect(0, 0, 1080, 1350)
    g.font = '320px serif'
    g.textAlign = 'center'
    g.fillText(sc.emoji, 540, 640)
    g.fillStyle = '#fff'
    g.font = 'bold 200px Poppins, sans-serif'
    g.fillText(sc.big, 540, 900)
    g.font = '600 64px Poppins, sans-serif'
    g.fillStyle = '#FFB547'
    g.fillText(sc.label, 540, 990)
    g.fillStyle = 'rgba(255,255,255,.75)'
    g.font = '500 44px Poppins, sans-serif'
    g.fillText(sc.by ?? '', 540, 1100)
    g.fillStyle = '#C3EA3B'
    g.font = 'bold 56px Poppins, sans-serif'
    g.fillText('Sprout 🌱', 540, 1250)
    return c
  }

  const saveImage = async () => {
    const filename = `${sc.file}.png`
    const blob: Blob | null = await new Promise((res) => drawCard().toBlob(res, 'image/png'))
    if (!blob) return
    // Inside the published artifact, files go through the viewer's own save prompt.
    const host = (window as unknown as { claude?: { use: (n: string) => Promise<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null> } }).claude
    const downloads = host ? await host.use('downloads') : null
    if (downloads) {
      try {
        await downloads.save({ filename, data: blob })
        toast('Image saved 📸')
      } catch (e) {
        const code = (e as { code?: string }).code
        if (code !== 'declined') toast('Saving isn’t available here. Try “More” instead.')
      }
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = filename
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    toast('Image saved 📸')
  }
  const copy = async () => {
    await copyText(`${text} ${link}`)
    toast('Copied! Paste it anywhere 🔗')
  }
  const more = async () => {
    try {
      const blob: Blob | null = await new Promise((res) => drawCard().toBlob(res, 'image/png'))
      const file = blob ? new File([blob], 'sprout-streak.png', { type: 'image/png' }) : null
      if (file && navigator.canShare?.({ files: [file] })) return await navigator.share({ files: [file], text })
      if (navigator.share) return await navigator.share({ title: 'My Sprout streak', text, url: link })
      await copy()
    } catch {
      /* the person closed the share menu */
    }
  }
  // Places to share open the app/site with the message (in the real app these use each app's share link).
  const target = (label: string, href?: string) => () => {
    if (href) window.open(href, '_blank', 'noopener')
    else void copy()
    toast(`Sharing to ${label}…`)
  }
  const enc = encodeURIComponent(`${text} ${link}`)
  const TARGETS = [
    { label: 'Messages', bg: '#34C759', icon: '💬', go: target('Messages', `sms:?&body=${enc}`) },
    { label: 'Stories', bg: 'linear-gradient(135deg,#F9CE34,#EE2A7B,#6228D7)', icon: '📸', go: target('Stories') },
    { label: 'Chat', bg: '#25D366', icon: '🗨️', go: target('Chat', `https://wa.me/?text=${enc}`) },
    { label: 'Post', bg: '#111', icon: '✖', go: target('Post', `https://twitter.com/intent/tweet?text=${enc}`) },
    { label: 'Email', bg: '#3E8BF0', icon: '✉️', go: target('Email', `mailto:?subject=${encodeURIComponent('My Sprout streak')}&body=${enc}`) },
  ]

  return createPortal(
    <div className={`share ${closing ? 'is-closing' : ''}`} onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="share__sheet" role="dialog" aria-modal="true" aria-labelledby="share-title">
        <span className="share__grab" aria-hidden="true" />
        <h2 id="share-title" className="share__title">{card ? 'Share your week' : 'Share your milestone'}</h2>

        <div className="share__card" aria-label={`${sc.big} ${sc.label} card`}>
          <span className="share__flame" aria-hidden="true">{sc.emoji}</span>
          <strong className="share__days">{sc.big}</strong>
          <span className="share__label">{sc.label}</span>
          {sc.by && <span className="share__by">{sc.by}</span>}
          <span className="share__brand">Sprout 🌱</span>
          {Array.from({ length: 8 }, (_, i) => <i key={i} className="share__spark" style={{ left: `${10 + i * 11}%`, animationDelay: `${i * 0.3}s` }} />)}
        </div>

        <div className="share__targets">
          {TARGETS.map((t, i) => (
            <button key={t.label} type="button" className="share__target" onClick={t.go} style={{ animationDelay: `${0.15 + i * 0.05}s` }}>
              <span className="share__icon" style={{ background: t.bg }} aria-hidden="true">{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>

        <div className="share__actions">
          <button type="button" onClick={copy}><span aria-hidden="true">🔗</span> Copy link</button>
          <button type="button" onClick={() => void saveImage()}><span aria-hidden="true">⬇️</span> Save image</button>
          <button type="button" onClick={more}><span aria-hidden="true">⋯</span> More</button>
        </div>
        <button type="button" className="share__cancel" onClick={close}>Cancel</button>
      </div>
    </div>,
    document.querySelector('.device') ?? document.body,
  )
}
