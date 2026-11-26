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

let lastSmart = ''
/**
 * Draws a card that fits: favourites come up more, "not for me" cards never; outdoor cards are
 * likelier when it's sunny and rarer when it rains or at night; calm cards are likelier at night.
 */
export function drawSmart(category: CategoryId, range: TimeRange, p: Profile): Activity {
  const prefs = p.cardPrefs ?? { fav: [], skip: [] }
  const c = contextOf(p)
  let pool = ACTIVITIES.filter((a) => a.category === category && a.range === range && !prefs.skip.includes(a.id))
  if (!pool.length) pool = ACTIVITIES.filter((a) => a.category === category && a.range === range)
  const weight = (a: Activity) => {
    let w = a.id === lastSmart ? 0.05 : 1
    if (prefs.fav.includes(a.id)) w *= 3
    const out = isOutdoor(a)
    if (c.weather === 'sunny' && out) w *= 2.5
    if (c.weather === 'rainy') w *= out ? 0.15 : 1.6
    if (c.part === 'night') w *= out ? 0.25 : isCalm(a) ? 2.5 : 1
    if (c.part === 'evening' && isCalm(a)) w *= 1.6
    return w
  }
  const ws = pool.map(weight)
  let r = Math.random() * ws.reduce((s, w) => s + w, 0)
  let i = 0
  while (i < pool.length - 1 && (r -= ws[i]) > 0) i++
  lastSmart = pool[i].id
  return pool[i]
}
