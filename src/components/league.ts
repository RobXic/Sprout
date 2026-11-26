import type { CategoryId } from './categories'

/** XP for a break: 10 per minute, plus 15 for finishing it. */
export const xpFor = (minutes: number, completed: boolean) => Math.max(0, Math.round(minutes)) * 10 + (completed ? 15 : 0)

/** The 10 leagues, lowest to highest. The top 5 of each week move up one league. */
export const LEAGUES = [
  { id: 'seed', name: 'Seed', c1: '#C8824A', c2: '#EDB27A' },
  { id: 'sprout', name: 'Sprout', c1: '#5DB52B', c2: '#A6E06A' },
  { id: 'leaf', name: 'Leaf', c1: '#2E9C6B', c2: '#7FD8B2' },
  { id: 'clover', name: 'Clover', c1: '#1F8A5B', c2: '#5FD39A' },
  { id: 'bud', name: 'Bud', c1: '#E0574A', c2: '#FFA996' },
  { id: 'bloom', name: 'Bloom', c1: '#E25A8E', c2: '#FBB3CB' },
  { id: 'sunflower', name: 'Sunflower', c1: '#E39B12', c2: '#FFD95C' },
  { id: 'grove', name: 'Grove', c1: '#6B45D1', c2: '#B49BF0' },
  { id: 'forest', name: 'Forest', c1: '#255C3A', c2: '#5FA878' },
  { id: 'evergreen', name: 'Evergreen', c1: '#2386C8', c2: '#9FE0F5' },
] as const
export type LeagueId = (typeof LEAGUES)[number]['id']

/** How many players move up / down when the week ends. */
export const PROMOTE = 5
export const DEMOTE = 3

export type Player = { id: string; name: string; xp: number; streak: number; color: string; fav: CategoryId; you?: boolean }

const NAMES = [
  'Maya R.', 'Leo K.', 'Priya S.', 'Noah T.', 'Hana M.', 'Sam W.', 'Ava P.', 'Omar B.', 'Zoe L.', 'Kai N.',
  'Ivy C.', 'Ben D.', 'Lila F.', 'Theo G.', 'Nina H.', 'Ezra J.', 'Ruby O.', 'Finn Q.', 'Mila V.',
]
const COLORS = ['#F27D8E', '#6FB8F0', '#FFB547', '#7CCB6B', '#9B7BE8', '#F5A3C7', '#4FC1B0', '#E8762E']
const FAVS: CategoryId[] = ['nature', 'music', 'drawing', 'writing', 'exploring', 'organizing']

/** A small seeded random number generator, so the board stays the same all week. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

/**
 * The other 19 players in your league this week (sample data until there's a backend).
 * Their XP grows as the week goes on; lower leagues earn less.
 */
export function rivals(league: LeagueId, today = new Date()): Player[] {
  const week = Math.floor(new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay()).getTime() / 6.048e8)
  const rand = rng(week * 31 + LEAGUES.findIndex((l) => l.id === league))
  const progress = (today.getDay() + 1) / 7
  // Higher leagues earn more: Seed players earn ~40% of what Bloom players do, Evergreen ~150%.
  const scale = 0.4 + LEAGUES.findIndex((l) => l.id === league) * 0.12
  return NAMES.map((name, i) => ({
    id: `p${i}`,
    name,
    xp: Math.round((80 + rand() * 820) * progress * scale),
    streak: 1 + Math.floor(rand() * 40),
    color: COLORS[i % COLORS.length],
    fav: FAVS[Math.floor(rand() * FAVS.length)],
  }))
}

/** Days until this week's league ends (it ends Saturday night). */
export const daysLeft = (today = new Date()) => 7 - today.getDay()
