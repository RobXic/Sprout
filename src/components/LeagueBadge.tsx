import { useId, type ReactNode } from 'react'
import { SEED } from './SeedIcon'
import { LEAGUES, type LeagueId } from './league'

/*
 * League trophy: a glossy, faceted gem shaped like the league's plant, on a short stem and a
 * small silver pedestal. Locked leagues are dark slate. Drawn in an 80×100 box; the gem sits in
 * the top ~72 units, centred near (40, 38).
 */

const flower = (cx: number, cy: number, petals: number, dist: number, r: number) =>
  Array.from({ length: petals }, (_, i) => {
    const a = (i / petals) * Math.PI * 2 - Math.PI / 2
    const x = cx + Math.cos(a) * dist
    const y = cy + Math.sin(a) * dist
    return `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`
  }).join('')

/** The gem's outline for each league (one path, possibly several shapes). */
const GEM: Record<LeagueId, string> = {
  // the app's seed, scaled up
  seed: '',
  sprout: 'M40 66V44M40 46C38 30 26 20 10 22c2 16 14 26 30 24zM40 44c2-17 15-27 32-25-2 17-15 27-32 25z',
  leaf: 'M14 64C14 34 32 12 66 8c0 34-20 56-52 56z',
  clover: flower(40, 36, 3, 13, 15),
  bud: 'M40 8c14 10 22 24 18 38-3 10-10 16-18 18-8-2-15-8-18-18C18 32 26 18 40 8z',
  bloom: `${flower(40, 36, 5, 17, 13)}M28 36a12 12 0 1 0 24 0a12 12 0 1 0-24 0`,
  sunflower: `${flower(40, 36, 12, 22, 8)}M24 36a16 16 0 1 0 32 0a16 16 0 1 0-32 0`,
  grove: 'M40 6c12 0 20 8 20 16 8 2 12 8 12 16 0 10-8 18-18 18H26C16 56 8 48 8 38c0-8 4-14 12-16 0-8 8-16 20-16z',
  forest: 'M28 8l16 22h-7l13 18H6l13-18h-7zM54 16l15 20h-6l12 16H33l12-16h-6z',
  evergreen: 'M40 4l18 22h-9l15 18h-9l15 18H10l15-18h-9l15-18h-9z',
}

/** Bits drawn on top of the gem (centres, trunks, a star) for some leagues. */
function extras(league: LeagueId, dark: string, locked: boolean): ReactNode {
  switch (league) {
    case 'bloom':
      return <circle cx="40" cy="36" r="7" fill={locked ? '#9C98AE' : '#FFD45C'} stroke={dark} strokeWidth="1" />
    case 'sunflower':
      return (
        <g>
          <circle cx="40" cy="36" r="13" fill={locked ? '#4A4659' : '#7A4A12'} />
          {[[-5, -4], [3, -6], [6, 2], [-2, 4], [-7, 4], [1, -1]].map(([x, y], i) => (
            <circle key={i} cx={40 + x} cy={36 + y} r="1.6" fill={locked ? '#6E6A80' : '#B8792E'} />
          ))}
        </g>
      )
    case 'grove':
      return <rect x="36" y="54" width="8" height="14" rx="2" fill={locked ? '#4A4659' : '#8A5A2B'} />
    case 'forest':
      return (
        <g fill={locked ? '#4A4659' : '#7A4E28'}>
          <rect x="25" y="48" width="6" height="18" rx="1.5" />
          <rect x="48" y="52" width="6" height="14" rx="1.5" />
        </g>
      )
    case 'evergreen':
      return (
        <g>
          <rect x="36" y="62" width="8" height="6" rx="1.5" fill={locked ? '#4A4659' : '#7A4E28'} />
          <path d="M40 0l2.4 5 5.4.6-4 3.7 1.1 5.3L40 12l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" fill={locked ? '#9C98AE' : '#FFD45C'} stroke={dark} strokeWidth=".8" />
        </g>
      )
    case 'clover':
      return <path d="M40 48c2 8 6 14 12 18" stroke={dark} strokeWidth="4" strokeLinecap="round" fill="none" />
    default:
      return null
  }
}

export default function LeagueBadge({ league, size = 56, locked = false }: { league: LeagueId; size?: number; locked?: boolean }) {
  const id = useId().replace(/:/g, '')
  const l = LEAGUES.find((x) => x.id === league)!
  const c1 = locked ? '#55516A' : l.c1 // deep tone
  const c2 = locked ? '#8D89A3' : l.c2 // light tone
  const gem =
    league === 'seed' ? (
      <path d={SEED.outline} transform="translate(9 4) scale(2.6)" />
    ) : (
      <path d={GEM[league]} fillRule="nonzero" />
    )
  // Seed and sprout have strokes that also need to read as a gem.
  const sprout = league === 'sprout'

  return (
    <svg className={`lbadge ${locked ? 'is-locked' : ''}`} width={size} height={(size * 100) / 80} viewBox="0 0 80 100" aria-hidden="true" overflow="visible">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c2} />
          <stop offset=".55" stopColor={c2} stopOpacity=".95" />
          <stop offset="1" stopColor={c1} />
        </linearGradient>
        <clipPath id={`c-${id}`}>{gem}</clipPath>
      </defs>

      {/* pedestal */}
      <rect x="35.5" y="64" width="9" height="12" rx="2" fill={c1} />
      <rect x="27" y="75" width="26" height="5" rx="2" fill={locked ? '#9C98AE' : '#E3EEF8'} />
      <rect x="29" y="79" width="22" height="12" rx="2" fill={locked ? '#7E7A93' : '#C6D7E8'} />
      <rect x="31" y="81" width="4" height="8" rx="1.5" fill="#fff" opacity=".45" />
      <rect x="25" y="90" width="30" height="6" rx="2.5" fill={locked ? '#6E6A80' : '#AFC3D8'} />

      {/* gem */}
      <g fill={`url(#g-${id})`} stroke={c1} strokeWidth={sprout ? 0 : 2} strokeLinejoin="round">
        {sprout ? (
          <>
            <path d="M40 66V44" stroke={c1} strokeWidth="7" strokeLinecap="round" />
            <path d={GEM.sprout.slice(GEM.sprout.indexOf('M40 46'))} stroke={c1} strokeWidth="2" />
          </>
        ) : (
          gem
        )}
      </g>
      <g clipPath={`url(#c-${id})`}>
        {/* lower facet a little darker, a lighter inner facet and a shine streak */}
        <path d="M-10 46L40 30 90 46V110H-10z" fill={c1} opacity=".28" />
        <path d="M18 12L40 30 62 12" fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="2" />
        <path d="M40 30v40" stroke="#fff" strokeOpacity=".22" strokeWidth="2" />
        <ellipse cx="27" cy="20" rx="5" ry="12" fill="#fff" opacity=".5" transform="rotate(35 27 20)" />
      </g>
      {sprout && (
        <g opacity=".5">
          <ellipse cx="22" cy="28" rx="3" ry="8" fill="#fff" transform="rotate(-50 22 28)" />
          <ellipse cx="56" cy="26" rx="3" ry="8" fill="#fff" transform="rotate(50 56 26)" />
        </g>
      )}
      {extras(league, c1, locked)}
      {!locked && <path className="lbadge__glint" d="M62 10q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5z" fill="#fff" />}
    </svg>
  )
}
