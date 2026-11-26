import { LEAGUES, rivals, type LeagueId, type Player } from './league'
import type { CategoryId } from './categories'

/*
 * Public profiles for other players (sample data until there's a backend). Everything is worked
 * out from the player's id and name, so the same person always looks the same.
 */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CATS: CategoryId[] = ['drawing', 'music', 'writing', 'nature', 'exploring', 'organizing']

function rng(seedText: string) {
  let s = [...seedText].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 2166136261)
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

export type PublicProfile = Player & {
  handle: string
  joined: string
  league: LeagueId
  leagueIdx: number
  totalXp: number
  longest: number
  top5: number
  breaks: number
  minutes: number
  outdoor: number
  kinds: number
  items: number
  followers: number
  followingCount: number
  bloom: boolean
  interests: CategoryId[]
  badgeLuck: number[]
}

export function publicProfile(p: Player, league: LeagueId): PublicProfile {
  const r = rng(p.name + p.id)
  const leagueIdx = LEAGUES.findIndex((l) => l.id === league)
  const breaks = 20 + Math.floor(r() * 320)
  const others = CATS.filter((c) => c !== p.fav).sort(() => r() - 0.5)
  return {
    ...p,
    handle: `@${p.name.toLowerCase().replace(/[^a-z]/g, '')}${10 + Math.floor(r() * 89)}`,
    joined: `${MONTHS[Math.floor(r() * 12)]} ${2025 + (r() < 0.6 ? 0 : 1)}`,
    league,
    leagueIdx,
    totalXp: 600 + Math.floor(r() * 9000) + leagueIdx * 400,
    longest: Math.max(p.streak, p.streak + Math.floor(r() * 30)),
    top5: Math.floor(r() * (leagueIdx + 3)),
    breaks,
    minutes: breaks * (5 + Math.floor(r() * 6)),
    outdoor: Math.floor(breaks * (0.15 + r() * 0.3)),
    kinds: 2 + Math.floor(r() * 5),
    items: Math.floor(r() * 40),
    followers: 3 + Math.floor(r() * 120),
    followingCount: 2 + Math.floor(r() * 60),
    // About a third of players are Bloom members (Maya always is, for the demo).
    bloom: p.id === 'p0' || r() < 0.33,
    interests: [p.fav, ...others.slice(0, 1 + Math.floor(r() * 2))],
    badgeLuck: Array.from({ length: 12 }, () => r()),
  }
}

/** Find a player by id in a league's sample board. */
export const findPlayer = (id: string, league: LeagueId) => rivals(league).find((p) => p.id === id)
