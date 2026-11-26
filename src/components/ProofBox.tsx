import { useRef, useState } from 'react'
import { useProfile } from './Profile'
import { useToast } from './Toast'

/** Shrinks a photo to a small JPEG (kept in memory with the break). */
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 480 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * k)
      c.height = Math.round(img.height * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      resolve(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

/** Optional proof after a break: a one-line note and/or a photo, saved with that break. */
export default function ProofBox({ index }: { index: number }) {
  const { profile, update } = useProfile()
  const toast = useToast()
  const entry = profile.breakLog?.[index]
  const [note, setNote] = useState(entry?.note ?? '')
  const [photo, setPhoto] = useState(entry?.photo)
  const [saved, setSaved] = useState(!!(entry?.note || entry?.photo))
  const file = useRef<HTMLInputElement>(null)
  if (!entry) return null

  const save = (patch: { note?: string; photo?: string }) => {
    const log = [...(profile.breakLog ?? [])]
    log[index] = { ...log[index], ...patch }
    update({ breakLog: log })
  }
  const onFile = async (f?: File) => {
    if (!f) return
    try {
      const p = await shrink(f)
      setPhoto(p)
      save({ photo: p, note: note.trim() || undefined })
      setSaved(true)
      toast('Photo added 📸')
    } catch {
      toast('That photo couldn’t be read. Try another one.')
    }
  }

  return (
    <section className="proof" aria-labelledby="proof-h">
      <h2 id="proof-h" className="proof__h">📸 Add a moment <span>(optional)</span></h2>
      {photo && <img className="proof__photo" src={photo} alt={`Your photo from ${entry.title}`} />}
      <div className="proof__row">
        <input
          className="proof__note"
          value={note}
          maxLength={80}
          placeholder="What did you do? e.g. drew my cat"
          aria-label="A note about your break"
          onChange={(e) => {
            setNote(e.target.value)
            setSaved(false)
          }}
        />
        <button type="button" className="proof__cam" aria-label={photo ? 'Change photo' : 'Add a photo'} onClick={() => file.current?.click()}>📷</button>
        <input ref={file} type="file" accept="image/*" capture="environment" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      <button
        type="button"
        className={`proof__save ${saved ? 'is-saved' : ''}`}
        disabled={!note.trim() || saved}
        onClick={() => {
          save({ note: note.trim(), photo })
          setSaved(true)
          toast('Moment saved to your profile 🌱')
        }}
      >
        {saved ? '✓ Saved to your profile' : 'Save moment'}
      </button>
    </section>
  )
}
