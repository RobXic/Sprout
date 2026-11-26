import type { Rarity } from './chests'

export type Quest = {
  id: string
  title: string
  icon: 'check' | 'clock' | 'leaf'
  progress: number
  goal: number
  unit?: string
  /** The chest's starting rarity. */
  chest: Rarity
}

// Sample quests until there's a backend.
export const QUESTS: Quest[] = [
  { id: 'activity', title: 'Finish an activity', icon: 'check', progress: 1, goal: 1, chest: 'common' },
  { id: 'offline', title: 'Spend 10 min offline', icon: 'clock', progress: 6, goal: 10, unit: 'min', chest: 'rare' },
  { id: 'outdoor', title: 'Try an outdoor card', icon: 'leaf', progress: 0, goal: 1, chest: 'epic' },
]

export const isComplete = (q: Quest) => q.progress >= q.goal

/**
 * Today's quests for this profile. A new account starts every quest at zero;
 * a returning one starts from the sample progress. Finished breaks count toward them:
 * any finished break → "Finish an activity", break minutes → "Spend 10 min offline",
 * a finished Nature break → "Try an outdoor card".
 */
export const questsFor = (p: { fresh?: boolean; breakStats?: { count: number; minutes: number; outdoor?: number } }) => {
  const s = p.breakStats ?? { count: 0, minutes: 0 }
  const add: Record<string, number> = { activity: s.count, offline: s.minutes, outdoor: s.outdoor ?? 0 }
  return QUESTS.map((q) => ({ ...q, progress: Math.min(q.goal, (p.fresh ? 0 : q.progress) + (add[q.id] ?? 0)) }))
}
