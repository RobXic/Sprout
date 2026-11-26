import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { CategoryId } from './categories'
import type { ChestState } from './chests'
import type { LogEntry } from './progressData'
import type { LeagueId } from './league'
import type { AppBlock } from './appBlock'
import type { BloomMembership } from './bloom'
import type { Weather } from './habits'

/** A redemption code kept for later. */
export type PocketItem = { id: string; title: string; partner: string; url: string; code: string; added: string; used?: boolean }

/** Settings (all optional, with defaults in SETTINGS_DEFAULT). */
export type Settings = {
  dailyGoal: number
  breakRange: '3-10' | '10-20' | '20-30' | '30+'
  reduceMotion: boolean
  textSize: 'normal' | 'large' | 'xl'
  breakReminder: boolean
  reminderTime: string
  streakReminder: boolean
  leagueNews: boolean
  leaderboard: boolean
  privateProfile: boolean
}
// eslint-disable-next-line react-refresh/only-export-components
export const SETTINGS_DEFAULT: Settings = {
  dailyGoal: 10, breakRange: '3-10', reduceMotion: false, textSize: 'normal', breakReminder: true, reminderTime: '15:00',
  streakReminder: true, leagueNews: true, leaderboard: true, privateProfile: false,
}
// eslint-disable-next-line react-refresh/only-export-components
export const settingsOf = (p: Profile): Settings => ({ ...SETTINGS_DEFAULT, ...p.settings })

/** What the app knows about the person so far. Kept in memory only (no backend yet). */
export type Profile = {
  /** A brand-new account: everything starts at zero (no sample progress). */
  fresh?: boolean
  email?: string
  age?: number
  interests?: CategoryId[]
  seeds: number
  /** Quest chests by quest id (upgrade tries and whether they've been opened). */
  chests: Record<string, ChestState>
  /** Shop items bought (ids from shopData). */
  owned: string[]
  /** Seeds just won, so Home can count its total up from the old balance. */
  lastGain?: number
  /** What Sprout may use for breaks (chosen on "Set up Sprout"). */
  permissions?: { location: boolean; weather: boolean; time: boolean }
  /** The card from the most recent break (shown on Home's "This week"). */
  lastBreak?: { title: string; category: CategoryId }
  /** Breaks finished in this session and minutes spent on breaks (added to the sample weekly numbers). */
  breakStats?: { count: number; minutes: number; outdoor?: number }
  /** League XP this week (breaks earn it) and the rank you last saw on Ranks. */
  xp: number
  rankSeen?: number
  /** Your league, if set (otherwise Seed for a new account, Bloom for the sample account). */
  league?: LeagueId
  /** The Shop theme in use (an item id), or none for the default look. */
  theme?: string
  /** Redemption codes for bought courses (by Shop item id). */
  courseCodes?: Record<string, string>
  /** Name and username chosen in Settings (otherwise worked out from the email). */
  name?: string
  username?: string
  /** "Draw a different card" uses today (the allowance resets each day). */
  redraws?: { day: string; used: number }
  /** Streak Freezes held (max 2), the days they covered, and the month Bloom last gave a free one. */
  freezes?: number
  freezeUsed?: string[]
  bloomFreezeMonth?: string
  /** Friends nudged, by player id → the day. */
  nudged?: Record<string, string>
  /** Cards you liked or said "not for me" to (activity ids). */
  cardPrefs?: { fav: string[]; skip: string[] }
  /** First-run tips already dismissed. */
  tipsSeen?: string[]
  /** DEV only: pretend weather for context-aware cards. */
  devWeather?: Weather
  /** How many times the shortest break length (3–10 min) was picked this week. */
  shortPicks?: { week: string; n: number }
  /** Sprout Bloom membership, if any. */
  bloom?: BloomMembership
  /** People you follow (player ids). */
  following?: string[]
  /** App Block (Screen Time limits that a break unlocks). */
  appBlock?: AppBlock
  /** Choices made in Settings. */
  settings?: Settings
  /** Achievement levels as last seen on Profile (to mark new ones). */
  achSeen?: Record<string, number>
  /** Codes kept for later (listed on Profile). */
  pocket?: PocketItem[]
  /** Breaks finished in the app (for the progress charts). */
  breakLog?: LogEntry[]
  /** Days in a row with a finished break; `last` is the date (YYYY-MM-DD) it last grew. */
  streak: { days: number; last?: string }
}

type ProfileApi = {
  profile: Profile
  update: (patch: Partial<Profile>) => void
  /** Start over as a returning account (sample progress) or a brand-new one (all zeros). */
  reset: (kind?: 'returning' | 'new', patch?: Partial<Profile>) => void
}

// A returning account, with sample progress: 720 Seeds and a 6-day streak ending yesterday.
const START: Profile = { seeds: 720, chests: {}, owned: [], streak: { days: 6 }, xp: 325 }
// A brand-new account: nothing yet.
const NEW_ACCOUNT: Profile = { fresh: true, seeds: 0, chests: {}, owned: [], streak: { days: 0 }, xp: 0, breakStats: { count: 0, minutes: 0, outdoor: 0 } }
const ProfileContext = createContext<ProfileApi>({ profile: START, update: () => {}, reset: () => {} })

/** Progress is kept on this device, so a refresh or a later visit picks up where you left off. */
const STORE = 'sprout.profile.v1'
// eslint-disable-next-line react-refresh/only-export-components
export function savedProfile(): Profile | null {
  try {
    const raw = localStorage.getItem(STORE)
    return raw ? ({ ...START, ...JSON.parse(raw) } as Profile) : null
  } catch {
    return null
  }
}
function save(p: Profile) {
  try {
    localStorage.setItem(STORE, JSON.stringify(p))
  } catch {
    // Full (usually photos): keep everything except the photos.
    try {
      localStorage.setItem(STORE, JSON.stringify({ ...p, breakLog: p.breakLog?.map(({ photo: _photo, ...e }) => e) }))
    } catch {
      /* storage unavailable (private mode): the app still works, just without saving */
    }
  }
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile>(() => savedProfile() ?? START)
  useEffect(() => {
    const t = window.setTimeout(() => save(profile), 250)
    return () => window.clearTimeout(t)
  }, [profile])
  const update = useCallback((patch: Partial<Profile>) => setProfile((p) => ({ ...p, ...patch })), [])
  const reset = useCallback((kind: 'returning' | 'new' = 'returning', patch: Partial<Profile> = {}) => setProfile({ ...(kind === 'new' ? NEW_ACCOUNT : START), ...patch }), [])
  const value = useMemo(() => ({ profile, update, reset }), [profile, update, reset])
  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useProfile = () => useContext(ProfileContext)

/** A first name from the email ("sam.lee@…" → "Sam"), or nothing if there isn't a usable one. */
// eslint-disable-next-line react-refresh/only-export-components
export function nameFromEmail(email?: string) {
  const word = email?.split('@')[0].split(/[^a-zA-Z]+/).find((w) => w.length > 1)
  return word ? word[0].toUpperCase() + word.slice(1).toLowerCase() : undefined
}

/** Today's date as YYYY-MM-DD (local time). */
// eslint-disable-next-line react-refresh/only-export-components
export const todayKey = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** The name to show: the one set in Settings, else one from the email. */
// eslint-disable-next-line react-refresh/only-export-components
export const displayName = (p: Profile) => p.name?.trim() || nameFromEmail(p.email)

/** Free "Draw a different card" redraws per day. */
// eslint-disable-next-line react-refresh/only-export-components
export const REDRAWS_PER_DAY = 3
/** Redraws left today. */
// eslint-disable-next-line react-refresh/only-export-components
export const redrawsLeft = (p: Profile) => (p.bloom ? Infinity : REDRAWS_PER_DAY) - (p.redraws?.day === todayKey() ? p.redraws.used : 0)

/** The shortest break length, and how many times a week it can be picked at full rewards. */
// eslint-disable-next-line react-refresh/only-export-components
export const SHORT_RANGE = '3-10'
// eslint-disable-next-line react-refresh/only-export-components
export const SHORT_FREE_PER_WEEK = 3
/** This week's key (weeks start on Sunday, like the leagues). */
// eslint-disable-next-line react-refresh/only-export-components
export const weekKey = (d = new Date()) => {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay())
  return `${s.getFullYear()}-${String(s.getMonth() + 1).padStart(2, '0')}-${String(s.getDate()).padStart(2, '0')}`
}
/** Short breaks picked so far this week. */
// eslint-disable-next-line react-refresh/only-export-components
export const shortPicksThisWeek = (p: Profile) => (p.shortPicks?.week === weekKey() ? p.shortPicks.n : 0)
