import { useEffect, useRef, useState } from 'react'
import type { Expression } from './Illustrations'

/**
 * A reaction that plays for a while (sad after an error, cheer after success),
 * then hands back to whatever live pose the form is in.
 */
export function useReaction() {
  const [reaction, setReaction] = useState<Expression | null>(null)
  const [pulse, setPulse] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const play = (expr: Expression, ms: number) => {
    window.clearTimeout(timer.current)
    setReaction(expr)
    setPulse((p) => p + 1)
    timer.current = window.setTimeout(() => setReaction(null), ms)
  }

  const clear = () => {
    window.clearTimeout(timer.current)
    setReaction(null)
  }

  return { reaction, pulse, play, clear }
}

/** How far right the mascot looks, from the length of the text being typed. */
export const lookAt = (text: string) => Math.min(1, text.length / 26)
