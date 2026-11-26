import { useId, type ReactNode } from 'react'
import type { AchIcon } from './achievements'

/** White line icons, drawn in a 24×24 box. */
const ICONS: Record<AchIcon, ReactNode> = {
  flame: <path d="M12 3c1 3.5 5 5.6 5 10a5 5 0 0 1-10 0c0-2.2 1.2-3.6 2.4-4.6.2 1.6.9 2.6 2 3.1C11 9 11 6 12 3z" fill="#fff" stroke="none" />,
  bolt: <path d="M13.5 2.5L5.5 13.5h5.5l-1 8 8-11h-5.5z" fill="#fff" stroke="none" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  leaf: (
    <>
      <path d="M5 19C5 10.5 10.5 5 20 4c0 9.5-5.5 15-15 15z" fill="#fff" fillOpacity=".35" />
      <path d="M5 19l9-9" />
    </>
  ),
  cards: (
    <>
      <rect x="3.5" y="6" width="10" height="14" rx="2" transform="rotate(-12 8.5 13)" fill="#fff" fillOpacity=".35" />
      <rect x="10" y="4" width="10" height="14" rx="2" transform="rotate(8 15 11)" fill="#fff" stroke="none" />
    </>
  ),
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0z" fill="#fff" stroke="none" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v3.5M8.5 20h7" />
    </>
  ),
  bag: (
    <>
      <rect x="4" y="10" width="16" height="10" rx="2" fill="#fff" fillOpacity=".35" />
      <rect x="3" y="7" width="18" height="4" rx="1.5" fill="#fff" stroke="none" />
      <path d="M12 7v13M12 7c-2-4-6-4-6-1.5S10 7 12 7zM12 7c2-4 6-4 6-1.5S14 7 12 7z" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.6 8.4l-2 5.2-5.2 2 2-5.2z" fill="#fff" stroke="none" />
    </>
  ),
}

/**
 * An achievement badge: a faceted shield in the achievement's colours with its icon, and a
 * ribbon showing the level. Locked (level 0) badges are grey.
 */
export default function AchievementBadge({ icon, c1, c2, level, size = 64, max }: { icon: AchIcon; c1: string; c2: string; level: number; size?: number; max?: boolean }) {
  const id = useId().replace(/:/g, '')
  const locked = level === 0
  const deep = locked ? '#A9A6B8' : c1
  const light = locked ? '#D9D7E3' : c2
  const shield = 'M32 3l24 9.5v19c0 15-10.5 25.5-24 31-13.5-5.5-24-16-24-31v-19z'
  return (
    <svg className={`abadge ${locked ? 'is-locked' : ''}`} width={size} height={(size * 76) / 64} viewBox="0 0 64 76" aria-hidden="true">
      <defs>
        <linearGradient id={`ab-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="1" stopColor={deep} />
        </linearGradient>
        <clipPath id={`abc-${id}`}><path d={shield} /></clipPath>
      </defs>
      {/* thick rim, then the face */}
      <path d={shield} fill={deep} stroke={deep} strokeWidth="5" strokeLinejoin="round" />
      <path d={shield} fill={`url(#ab-${id})`} />
      <g clipPath={`url(#abc-${id})`}>
        <path d="M32 3v60L8 12z" fill="#fff" opacity=".18" />
        <ellipse cx="18" cy="16" rx="4" ry="10" fill="#fff" opacity=".35" transform="rotate(30 18 16)" />
      </g>
      <g transform="translate(18 18) scale(1.17)" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity={locked ? 0.85 : 1}>
        {ICONS[icon]}
      </g>
      {/* level ribbon */}
      <g transform="translate(0 54)">
        <path d="M6 4h52l-4 7 4 7H6l4-7z" fill={locked ? '#8E8AA3' : deep} />
        <rect x="10" y="2" width="44" height="14" rx="3" fill={locked ? '#B9B6C8' : '#fff'} stroke={locked ? '#8E8AA3' : deep} strokeWidth="1.6" />
        <text x="32" y="12.6" textAnchor="middle" fontSize="8.4" fontWeight="800" fill={locked ? '#fff' : deep} letterSpacing=".4">
          {max ? 'MAX' : `LEVEL ${level}`}
        </text>
      </g>
    </svg>
  )
}
