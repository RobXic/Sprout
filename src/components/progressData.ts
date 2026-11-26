import { ACTIVITIES } from './activities'
import type { CategoryId } from './categories'

/** One finished (or ended-early) break. */
export type LogEntry = { date: string; title: string; category: CategoryId; minutes: number; note?: string; photo?: string }

/** Daily goal, the same as the "Spend 10 min offline" quest. */
export const DAILY_GOAL = 10

export const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/**
 * Sample history for a returning account (until there's a backend).
 * This week matches Home's "This week" card: 3 breaks, 28 minutes, last one Sun Break.
 * Earlier days this month get a steady, made-up pattern.
 */
function sampleLog(today: Date): LogEntry[] {
  const dow = today.getDay()
  const out: LogEntry[] = []
  const recent: Omit<LogEntry, 'date'>[] = [
    { title: 'Six-word story', category: 'writing', minutes: 8 },
    { title: 'Desk drums', category: 'music', minutes: 12 },
    { title: 'Sun Break', category: 'nature', minutes: 8 },
  ]
  recent.forEach((e, i) => {
    const back = dow === 0 ? 0 : Math.max(1, Math.min(dow, recent.length - i))
    out.push({ ...e, date: keyOf(addDays(today, -back)) })
  })
  const weekStart = addDays(today, -dow)
  const pattern = [0, 6, 10, 14, 0, 8, 12, 5, 16, 0, 9]
  for (let d = new Date(today.getFullYear(), today.getMonth(), 1); d < weekStart; d = addDays(d, 1)) {
    const n = d.getDate()
    const minutes = pattern[(n * 7 + d.getMonth()) % pattern.length]
    if (!minutes) continue
    const parts = minutes > 10 ? [Math.ceil(minutes / 2), Math.floor(minutes / 2)] : [minutes]
    parts.forEach((m, i) => {
      const a = ACTIVITIES[(n * 53 + i * 97) % ACTIVITIES.length]
      out.push({ date: keyOf(d), title: a.title, category: a.category, minutes: m })
    })
  }
  return out
}

/** Every break we know about: sample history (returning accounts only) plus breaks finished in the app. */
export const logFor = (p: { fresh?: boolean; breakLog?: LogEntry[] }, today = new Date()) => [...(p.fresh ? [] : sampleLog(today)), ...(p.breakLog ?? [])]
