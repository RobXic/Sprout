import type { CSSProperties } from 'react'
import { SHOP_ITEMS, type ShopItem } from './shopData'

/*
 * App themes. Each Shop theme becomes a full set of the app's colour tokens, worked out
 * from the theme's own picture colours. Night themes (dark skies) become dark mode.
 */

const hex2hsl = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  let h = 0
  let s = 0
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
    h *= 60
  }
  return { h, s: s * 100, l: l * 100 }
}
const hsl = (h: number, s: number, l: number) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/* contrast (WCAG): text must reach 4.5:1 against the background it sits on */
const rgbOf = (h: number, s: number, l: number) => {
  s /= 100
  l /= 100
  const k = (n: number) => (n + h / 30) % 12
  const a = s * Math.min(l, 1 - l)
  return [0, 8, 4].map((n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))))
}
const lum = (rgb: number[]) => {
  const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
export const contrast = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
type HSL = [number, number, number]
/** Darkens a text colour until it reads on every given background (4.5:1). */
const readable = ([h, s, l]: HSL, bgs: HSL[], min = 4.7): HSL => {
  while (l > 5 && bgs.some((bg) => contrast(rgbOf(h, s, l), rgbOf(...bg)) < min)) l -= 2
  return [h, s, l]
}
/** Lightens a text colour until it reads on every given (dark) background. */
const bright = ([h, s, l]: HSL, bgs: HSL[], min = 4.7): HSL => {
  while (l < 95 && bgs.some((bg) => contrast(rgbOf(h, s, l), rgbOf(...bg)) < min)) l += 2
  return [h, s, l]
}
const css = ([h, s, l]: HSL) => hsl(h, s, l)

export type ThemeVars = CSSProperties & Record<`--${string}`, string>

export function themeFor(item: ShopItem): { vars: ThemeVars; dark: boolean } | null {
  if (item.art.kind !== 'theme') return null
  const { sky, hill1, hill2, color } = item.art
  const skyC = hex2hsl(sky)
  const dark = skyC.l < 40 // night skies (Moonlit Garden's is the lightest, ~33%)
  // The theme's key colour: its symbol, unless that's (nearly) white.
  let key = hex2hsl(color)
  if (key.l > 88) key = hex2hsl(dark ? hill1 : hill2)
  if (dark && key.l < 40) key = { h: skyC.h, s: 70, l: 70 }
  const { h } = key
  const s = clamp(key.s, 40, 80)
  const yellowish = h >= 38 && h <= 75

  if (!dark) {
    // The whole app takes the theme's sky colour (not just a hint of it), so themes look clearly different.
    const sh = skyC.h
    const ss = clamp(skyC.s, 35, 85)
    const bg: HSL = [sh, ss, 92]
    const surface: HSL = [sh, ss, 99]
    const lavender: HSL = [h, 75, 89]
    const on = [bg, surface, lavender]
    return {
      dark,
      vars: {
        '--bg': css(bg),
        '--surface': css(surface),
        '--ink': css(readable([h, 35, 13], on, 7)),
        '--ink-2': css(readable([h, 20, 28], on)),
        '--muted': css(readable([h, 14, 38], on)),
        '--purple': css(readable([h, s, yellowish ? 30 : 42], on)),
        '--purple-dark': css(readable([h, s, yellowish ? 22 : 30], on)),
        '--purple-accent': hsl(h, s, 60),
        '--lavender': css(lavender),
        '--lavender-line': hsl(h, 55, 80),
        '--line-strong': hsl(h, 50, 70),
        '--lime': hsl(h, 85, yellowish ? 58 : 68),
        '--lime-dark': hsl(h, 60, yellowish ? 38 : 48),
        '--lime-ink': css(readable([h, 60, 13], [[h, 85, yellowish ? 58 : 68]])),
      },
    }
  }
  const hs = skyC.h
  const dk: HSL[] = [[hs, 35, 13], [hs, 30, 19], [hs, 28, 24]]
  return {
    dark,
    vars: {
      '--bg': hsl(hs, 35, 13),
      '--surface': hsl(hs, 30, 19),
      '--ink': '#F3F1FA',
      '--ink-2': css(bright([hs, 20, 84], dk)),
      '--muted': css(bright([hs, 15, 68], dk)),
      '--purple': css(bright([h, 70, 62], dk)),
      '--purple-dark': hsl(h, 60, 46),
      '--purple-accent': hsl(h, 80, 74),
      '--lavender': hsl(hs, 28, 24),
      '--lavender-line': hsl(hs, 25, 32),
      '--line-strong': hsl(hs, 25, 44),
      '--lime': hsl(h, 85, 66),
      '--lime-dark': hsl(h, 60, 46),
      '--lime-ink': hsl(h, 60, 13),
      colorScheme: 'dark',
    },
  }
}

export const themeById = (id?: string) => (id ? SHOP_ITEMS.find((i) => i.id === id && i.category === 'themes') : undefined)
