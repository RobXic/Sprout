import type { Profile } from './Profile'
import { todayKey } from './Profile'

/*
 * App Block: every morning at 6:00 AM the apps you picked lock, and they stay locked until you
 * draw a card and finish one Sprout break that day. Then they're open until 6:00 AM tomorrow.
 *
 * On iPhone this is Apple's Screen Time API (FamilyControls + DeviceActivity + ManagedSettings);
 * see ios/ScreenTime. In this web prototype the clock can be faked from DEV.
 */

/** The hour the apps lock every day (24-hour clock). */
export const LOCK_HOUR = 6
export const LOCK_LABEL = '6:00 AM'

export type AppBlock = {
  /** Screen Time access was allowed in the iPhone prompt. */
  authorized: boolean
  enabled: boolean
  /** App categories to block (ids from BLOCK_CATEGORIES). */
  selection: string[]
  /** The day a finished break unlocked the apps. */
  unlockedDay?: string
  /** DEV only: pretend it's this hour of the day. */
  devHour?: number
}

/** The categories Apple's app picker shows. */
export const BLOCK_CATEGORIES = [
  { id: 'social', label: 'Social', emoji: '💬', color: '#3E8BF0', apps: 14 },
  { id: 'games', label: 'Games', emoji: '🎮', color: '#8B5CF6', apps: 23 },
  { id: 'entertainment', label: 'Entertainment', emoji: '🍿', color: '#F25C8A', apps: 11 },
  { id: 'creativity', label: 'Creativity', emoji: '🎨', color: '#F5A524', apps: 6 },
  { id: 'shopping', label: 'Shopping & Food', emoji: '🛍️', color: '#F2763A', apps: 9 },
  { id: 'reading', label: 'Information & Reading', emoji: '📰', color: '#4DA8B8', apps: 7 },
  { id: 'productivity', label: 'Productivity & Finance', emoji: '📈', color: '#4FA35B', apps: 12 },
  { id: 'travel', label: 'Travel', emoji: '✈️', color: '#2FA3D6', apps: 4 },
  { id: 'websites', label: 'Websites', emoji: '🌐', color: '#6B7280', apps: 0 },
] as const

export const BLOCK_DEFAULT: AppBlock = { authorized: false, enabled: false, selection: ['social', 'games'] }

/** off · waiting (before 6:00 AM) · blocked (6:00 AM until a break) · unlocked (break done today). */
export type BlockStatus = 'off' | 'waiting' | 'blocked' | 'unlocked'

/** "2 h 14 min" / "35 min". */
export const fmtLeft = (ms: number) => {
  const m = Math.max(1, Math.ceil(ms / 60000))
  return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`
}

/** Today's App Block state. */
export function blockOf(p: Profile, now = new Date()) {
  const b = { ...BLOCK_DEFAULT, ...p.appBlock }
  const today = todayKey()
  const hour = b.devHour ?? now.getHours()
  const minute = b.devHour !== undefined ? 0 : now.getMinutes()
  const status: BlockStatus = !b.enabled ? 'off' : b.unlockedDay === today ? 'unlocked' : hour < LOCK_HOUR ? 'waiting' : 'blocked'
  // Time until the next 6:00 AM (today if it's still early, otherwise tomorrow).
  const minsNow = hour * 60 + minute
  const minsToLock = minsNow < LOCK_HOUR * 60 ? LOCK_HOUR * 60 - minsNow : 24 * 60 - minsNow + LOCK_HOUR * 60
  const names = b.selection.map((id) => BLOCK_CATEGORIES.find((c) => c.id === id)?.label).filter(Boolean) as string[]
  return { ...b, status, names, untilLock: fmtLeft(minsToLock * 60000), hour }
}

/** "Social, Games and 1 more". */
export const namesText = (names: string[]) => (names.length <= 2 ? names.join(' and ') : `${names.slice(0, 2).join(', ')} and ${names.length - 2} more`)
