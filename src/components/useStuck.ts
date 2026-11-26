import { useEffect, useRef, useState } from 'react'

/** For a pinned top bar: true once the page has scrolled past the sentinel element. */
export function useStuck() {
  const sentinel = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = sentinel.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [sentinel, stuck] as const
}
