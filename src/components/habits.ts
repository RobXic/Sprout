import { ACTIVITIES, type Activity, type TimeRange } from './activities'
import type { CategoryId } from './categories'
import { todayKey, type Profile } from './Profile'
import { addDays, keyOf } from './progressData'
import type { Player } from './league'

/* ---------------- Streak Freeze ---------------- */

export const FREEZE_PRICE = 200
export const FREEZE_MAX = 2

const dayDiff = (a: string, b: string) => Math.round((new Date(`${b}T12:00`).getTime() - new Date(`${a}T12:00`).getTime()) / 864e5)
const monthKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}`

export type StreakEvent = { kind: 'saved'; used: number; days: number } | { kind: 'lost'; days: number } | { kind: 'gift' }

/**
 * Checks the streak when the app opens: a missed day uses a Streak Freeze (one per day missed);
 * without enough freezes the streak goes back to 0. Bloom members get one free freeze a month.
 */
export function streakCheck(p: Profile): { patch: Partial<Profile>; events: StreakEvent[] } | null {
  const patch: Partial<Profile> = {}
  const events: StreakEvent[] = []
  let freezes = p.freezes ?? 0
  if (p.bloom && p.bloomFreezeMonth !== monthKey()) {
    patch.bloomFreezeMonth = monthKey()
    if (freezes < FREEZE_MAX) {
      freezes += 1
      patch.freezes = freezes
      events.push({ kind: 'gift' })
    }
  }
  const last = p.streak.last
  if (last && p.streak.days > 0) {
    const missed = dayDiff(last, todayKey()) - 1
    if (missed > 0) {
      if (freezes >= missed) {
        const today = new Date()
        const days = Array.from({ length: missed }, (_, i) => keyOf(addDays(today, -1 - i)))
        patch.freezes = freezes - missed
        patch.freezeUsed = [...(p.freezeUsed ?? []), ...days]
        patch.streak = { days: p.streak.days, last: keyOf(addDays(today, -1)) }
        events.push({ kind: 'saved', used: missed, days: p.streak.days })
      } else {
        patch.streak = { days: 0 }
        events.push({ kind: 'lost', days: p.streak.days })
      }
    }
  }
  return Object.keys(patch).length ? { patch, events } : null
}

/* ---------------- Friend streaks & nudges ---------------- */

const rand = (seed: string) => {
  const x = Math.sin([...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) * 12.9898) * 43758.5453
  return x - Math.floor(x)
}

/** A shared streak with a friend: days in a row you both took a break (sample data for the friend's side). */
export function friendStreak(p: Profile, f: Player) {
  const youToday = p.streak.last === todayKey()
  const themToday = rand(f.id + todayKey()) < 0.6
  const base = 1 + Math.floor(rand(f.name) * 24)
  const days = base + (youToday && themToday ? 1 : 0)
  const nudged = p.nudged?.[f.id] === todayKey()
  return { days, youToday, themToday, nudged }
}

/* ---------------- Context-aware cards ---------------- */

export type Weather = 'sunny' | 'cloudy' | 'rainy'
export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night'

const WEATHERS: Weather[] = ['sunny', 'sunny', 'cloudy', 'rainy']
/** No weather service in the prototype: the day's weather is simulated (DEV can set it). */
export const weatherNow = (p: Profile): Weather => p.devWeather ?? WEATHERS[Math.floor(rand(todayKey()) * WEATHERS.length)]
export const dayPart = (h = new Date().getHours()): DayPart => (h >= 21 || h < 6 ? 'night' : h >= 17 ? 'evening' : h >= 12 ? 'afternoon' : 'morning')

const OUTDOOR = /\b(outside|outdoor|walk|garden|park|street|sky|sun|cloud|tree|leaf|leaves|bird|grass|flower|plant|hike|stroll|step out|balcony|fresh air|neighbou?rhood|pavement|chalk)/i
const CALM = /\b(breath|stretch|journal|read|tea|hum|quiet|calm|slow|gratitude|good things|haiku|poem|letter|note|doodle|list|tidy|fold|sort|sky|stars?|moon)/i
export const isOutdoor = (a: Activity) => a.category === 'nature' || a.category === 'exploring' ? !/\bwindow|indoor|book|shelf|page|map\b/i.test(a.title + a.text) || OUTDOOR.test(a.title + a.text) : OUTDOOR.test(a.title + a.text)
export const isCalm = (a: Activity) => CALM.test(a.title + a.text)

export type Context = { weather?: Weather; part?: DayPart }
export const contextOf = (p: Profile): Context => ({
  weather: p.permissions?.weather ? weatherNow(p) : undefined,
  part: p.permissions?.time ? dayPart() : undefined,
})

/** Why a card suits right now (shown on Your Card), or nothing. */
export function reasonFor(a: Activity, c: Context, favs: string[] = []) {
  if (favs.includes(a.id)) return '❤️ One of your favourites'
  if (c.weather === 'sunny' && isOutdoor(a)) return '☀️ Great for a sunny day'
  if (c.weather === 'rainy' && !isOutdoor(a)) return '🌧️ Cosy pick for a rainy day'
  if ((c.part === 'night' || c.part === 'evening') && isCalm(a)) return `🌙 Calm for the ${c.part}`
  if (c.part === 'morning' && isOutdoor(a)) return '🌅 A fresh start to the morning'
  return undefined
}

/** A fair random number in [0, 1), from the browser's crypto source when there is one. */
const fairRandom = () => {
  try {
    const u = new Uint32Array(1)
    crypto.getRandomValues(u)
    return u[0] / 2 ** 32
  } catch {
    return Math.random()
  }
}

/**
 * The cards already dealt from each deck (category + time range), saved on the phone so closing
 * the app doesn't reset it. Every card in a deck comes up once before any card repeats.
 */
const SEEN_KEY = 'sprout.seen.v1'
type Seen = Record<string, string[]>
const loadSeen = (): Seen => {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') as Seen
  } catch {
    return {}
  }
}
const saveSeen = (s: Seen) => {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(s))
  } catch {
    /* private mode: the deck just resets next time */
  }
}
let lastScene = ''

/**
 * Draws a card from a shuffled deck: no card repeats until the whole deck (26 cards) has been
 * dealt, and the same picture isn't shown twice in a row when it can be helped. Weather and time
 * of day only nudge the odds a little, so every card still has a real chance.
 */
export function drawSmart(category: CategoryId, range: TimeRange, p: Profile, avoid?: string): Activity {
  const skip = p.cardPrefs?.skip ?? []
  const c = contextOf(p)
  const key = `${category}:${range}`
  let deck = ACTIVITIES.filter((a) => a.category === category && a.range === range && !skip.includes(a.id))
  if (!deck.length) deck = ACTIVITIES.filter((a) => a.category === category && a.range === range)
  const seen = loadSeen()
  let used = (seen[key] ?? []).filter((id) => deck.some((a) => a.id === id))
  let pool = deck.filter((a) => !used.includes(a.id) && a.id !== avoid)
  if (!pool.length) {
    // The deck is used up: shuffle it back in, but never re-deal the card just shown.
    const last = avoid ?? used[used.length - 1]
    used = []
    pool = deck.filter((a) => a.id !== last)
    if (!pool.length) pool = deck
  }
  const fresh = pool.filter((a) => a.scene !== lastScene)
  if (fresh.length) pool = fresh
  const weight = (a: Activity) => {
    let w = 1
    const out = isOutdoor(a)
    if (c.weather === 'sunny' && out) w *= 1.4
    if (c.weather === 'rainy') w *= out ? 0.6 : 1.2
    if (c.part === 'night') w *= out ? 0.6 : isCalm(a) ? 1.3 : 1
    if (c.part === 'evening' && isCalm(a)) w *= 1.2
    return w
  }
  const ws = pool.map(weight)
  let r = fairRandom() * ws.reduce((s, w) => s + w, 0)
  let i = 0
  while (i < pool.length - 1 && (r -= ws[i]) > 0) i++
  const pick = pool[i]
  seen[key] = [...used, pick.id]
  saveSeen(seen)
  lastScene = pick.scene
  return pick
}
