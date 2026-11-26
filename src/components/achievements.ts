import type { Profile } from './Profile'
import { logFor } from './progressData'
import { LEAGUES } from './league'

/*
 * Achievements (levelled, like "reach a 7 / 14 / 30 day streak") and badges (one-offs, like
 * "finish your first break"). Everything is worked out from the profile, so it's always in sync.
 */

export type AchIcon = 'flame' | 'bolt' | 'clock' | 'leaf' | 'cards' | 'trophy' | 'bag' | 'compass'

export type Achievement = {
  id: string
  title: string
  icon: AchIcon
  /** Deep and light tone of the badge. */
  c1: string
  c2: string
  /** Goal for each level (level 1 = first goal). */
  goals: number[]
  /** "Reach a {n} day streak". */
  text: (n: number) => string
  unit: string
  value: number
}

export type Badge = { id: string; title: string; text: string; emoji: string; color: string; earned: boolean }

const OUTDOOR = new Set(['nature', 'exploring'])

/** Numbers the Profile shows (sample history for the returning account, real numbers for a new one). */
export function statsFor(p: Profile) {
  const log = logFor(p)
  const minutes = log.reduce((s, e) => s + e.minutes, 0)
  const leagueIdx = LEAGUES.findIndex((l) => l.id === (p.league ?? (p.fresh ? 'seed' : 'bloom')))
  return {
    log,
    breaks: log.length,
    minutes,
    outdoor: log.filter((e) => OUTDOOR.has(e.category)).length,
    categories: new Set(log.map((e) => e.category)).size,
    totalXp: (p.fresh ? 0 : 1560) + p.xp,
    longest: Math.max(p.streak.days, p.fresh ? 0 : 21),
    top5: p.fresh ? 0 : 3,
    leagueIdx,
    owned: p.owned.length,
    weekend: log.some((e) => [0, 6].includes(new Date(`${e.date}T12:00`).getDay())),
  }
}

export function achievementsFor(p: Profile): Achievement[] {
  const s = statsFor(p)
  return [
    { id: 'wildfire', title: 'Wildfire', icon: 'flame', c1: '#E8622E', c2: '#FFB36B', goals: [3, 7, 14, 30, 50, 100, 150, 250, 365, 500], text: (n) => `Reach a ${n} day streak`, unit: 'days', value: s.longest },
    { id: 'sage', title: 'Sage', icon: 'bolt', c1: '#E3A20E', c2: '#FFE07A', goals: [100, 250, 500, 1000, 2000, 4000, 7500, 12500, 20000, 30000], text: (n) => `Earn ${n.toLocaleString()} XP`, unit: 'XP', value: s.totalXp },
    { id: 'unplugged', title: 'Unplugged', icon: 'clock', c1: '#2E8FD6', c2: '#8FD3FF', goals: [30, 60, 120, 300, 600, 1200, 2400, 5000, 8000, 12000], text: (n) => `Spend ${n} minutes offline`, unit: 'min', value: s.minutes },
    { id: 'outdoorsy', title: 'Outdoorsy', icon: 'leaf', c1: '#3E9B3A', c2: '#A6E06A', goals: [1, 5, 10, 25, 50, 100, 200, 350, 500, 750], text: (n) => `Finish ${n} outdoor ${n === 1 ? 'break' : 'breaks'}`, unit: 'breaks', value: s.outdoor },
    { id: 'card-shark', title: 'Card Shark', icon: 'cards', c1: '#7B4FD9', c2: '#C8B0FF', goals: [5, 10, 25, 50, 100, 200, 350, 500, 750, 1000], text: (n) => `Finish ${n} breaks`, unit: 'breaks', value: s.breaks },
    { id: 'champion', title: 'Champion', icon: 'trophy', c1: '#C9862A', c2: '#FFD58A', goals: [2, 3, 4, 5, 6, 7, 8, 9, 10], text: (n) => `Reach the ${LEAGUES[n - 1].name} League`, unit: 'leagues', value: s.leagueIdx + 1 },
    { id: 'all-rounder', title: 'All-rounder', icon: 'compass', c1: '#D24E83', c2: '#FFA9CB', goals: [2, 3, 4, 5, 6], text: (n) => `Try ${n} kinds of activity`, unit: 'kinds', value: s.categories },
    { id: 'collector', title: 'Collector', icon: 'bag', c1: '#1F9C8F', c2: '#7FE3D2', goals: [1, 3, 5, 10, 20, 35, 50, 75, 100, 132], text: (n) => `Get ${n} ${n === 1 ? 'item' : 'items'} from the Shop`, unit: 'items', value: s.owned },
  ]
}

/** The level reached (0 = not started), the next goal, and progress towards it (0–1). */
export function levelOf(a: Achievement) {
  const level = a.goals.filter((g) => a.value >= g).length
  const max = level === a.goals.length
  const goal = a.goals[Math.min(level, a.goals.length - 1)]
  const from = level === 0 ? 0 : a.goals[level - 1]
  const progress = max ? 1 : Math.max(0, Math.min(1, (a.value - from) / (goal - from)))
  return { level, max, goal, progress }
}

export function badgesFor(p: Profile): Badge[] {
  const s = statsFor(p)
  const chestOpened = Object.values(p.chests).some((c) => c.opened)
  return [
    { id: 'first', title: 'First Break', text: 'Finish your very first break.', emoji: '🌱', color: '#7FCB4A', earned: s.breaks >= 1 },
    { id: 'spark', title: 'Spark', text: 'Keep a 3 day streak going.', emoji: '🔥', color: '#FF8A4C', earned: s.longest >= 3 },
    { id: 'sunlight', title: 'Fresh Air', text: 'Finish an outdoor break.', emoji: '🌤️', color: '#FFC93C', earned: s.outdoor >= 1 },
    { id: 'weekend', title: 'Weekend Wanderer', text: 'Take a break on a Saturday or Sunday.', emoji: '🎒', color: '#6FB8F0', earned: s.weekend },
    { id: 'chest', title: 'Treasure Hunter', text: 'Open a quest chest.', emoji: '🗝️', color: '#C9862A', earned: chestOpened },
    { id: 'promoted', title: 'Moving Up', text: 'Get promoted to a new league.', emoji: '🏆', color: '#9B7BE8', earned: s.leagueIdx >= 1 },
    { id: 'shopper', title: 'First Find', text: 'Buy something in the Shop.', emoji: '🛍️', color: '#F27D8E', earned: s.owned >= 1 },
    { id: 'theme', title: 'Makeover', text: 'Give the app a new theme.', emoji: '🎨', color: '#4FC1B0', earned: !!p.theme },
    { id: 'pocket', title: 'Saver', text: 'Keep a course code in your pocket.', emoji: '👝', color: '#E8762E', earned: (p.pocket?.length ?? 0) >= 1 },
    { id: 'seeds', title: 'Seed Stash', text: 'Hold 1,000 Seeds at once.', emoji: '💰', color: '#B8792E', earned: p.seeds >= 1000 },
  ]
}
