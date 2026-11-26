import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

type Props = {
  length?: number
  value: string
  onChange: (value: string) => void
  error?: boolean
  labelId: string
  describedBy?: string
  autoFocus?: boolean
}

/**
 * One-time code entry as separate boxes. Typing moves forward, Backspace moves back,
 * arrow keys move between boxes, and pasting a whole code fills every box.
 */
export default function CodeInput({ length = 6, value, onChange, error, labelId, describedBy, autoFocus }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  const focus = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))]
    el?.focus()
    el?.select()
  }

  const setAt = (i: number, d: string) => {
    const next = digits.slice()
    next[i] = d
    onChange(next.join('').slice(0, length))
  }

  const fillFrom = (i: number, text: string) => {
    const clean = text.replace(/\D/g, '')
    if (!clean) return
    const next = digits.slice()
    for (let k = 0; k < clean.length && i + k < length; k++) next[i + k] = clean[k]
    onChange(next.join(''))
    focus(Math.min(i + clean.length, length - 1))
  }

  const onKeyDown = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits[i]) setAt(i, '')
      else if (i > 0) {
        setAt(i - 1, '')
        focus(i - 1)
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      focus(i - 1)
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      focus(i + 1)
    }
  }

  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    fillFrom(i, e.clipboardData.getData('text'))
  }

  return (
    <div className="otp" role="group" aria-labelledby={labelId} aria-describedby={describedBy}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el }}
          id={i === 0 ? 'reset-code' : undefined}
          className={`otp__cell ${error ? 'otp__cell--error' : ''}`}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          value={d}
          aria-label={`Digit ${i + 1} of ${length}`}
          aria-invalid={error || undefined}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => onKeyDown(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '')
            if (!typed) return setAt(i, '')
            // Autofill or fast typing can deliver several digits into one box.
            if (typed.length > 1) return fillFrom(i, typed)
            setAt(i, typed)
            if (i < length - 1) focus(i + 1)
          }}
        />
      ))}
    </div>
  )
}
