import { useId, type CSSProperties, type ReactNode } from 'react'
import { Mascot, type Expression } from './Illustrations'
import { ACCESSORIES } from './ShopArtCosmetic'

/**
 * Animated scenes of Sprout doing an activity, drawn in a 220×140 box (ground at y≈118).
 * Used on the drawn card and, bigger, on the break screen while the timer runs.
 */

export type SceneId =
  // nature
  | 'sunbathe' | 'clouds' | 'birds' | 'water' | 'walk' | 'leaves' | 'stars' | 'breathe' | 'rain' | 'flowers'
  // drawing
  | 'easel' | 'paint' | 'doodle' | 'shapes' | 'comic' | 'chalk'
  // music
  | 'guitar' | 'drums' | 'sing' | 'headphones' | 'piano' | 'shaker' | 'hum'
  // writing
  | 'notebook' | 'letter' | 'read' | 'poem' | 'list' | 'postcard' | 'journal'
  // exploring
  | 'map' | 'magnifier' | 'hike' | 'compass' | 'books' | 'camera' | 'lookout'
  // organizing
  | 'boxes' | 'shelf' | 'fold' | 'plan' | 'sweep' | 'sort' | 'desk'

/** Where a scene happens: outdoors, indoors (wall and floor) or at night. */
export const SCENE_PLACE: Partial<Record<SceneId, 'in' | 'night'>> = {
  stars: 'night',
  easel: 'in', paint: 'in', comic: 'in', chalk: 'in', piano: 'in',
  notebook: 'in', letter: 'in', read: 'in', list: 'in', postcard: 'in', journal: 'in',
  books: 'in', boxes: 'in', shelf: 'in', fold: 'in', plan: 'in', sweep: 'in', sort: 'in', desk: 'in',
}

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties
const INK = '#2F2B45'

/** Sprout at (x, y), 64 wide: eyes ≈ (x+24, y+31), body x+10…x+51, feet at y+66. */
function Buddy({ x = 118, y = 52, face = 'idle', className, extra }: { x?: number; y?: number; face?: Expression; className?: string; extra?: ReactNode }) {
  return (
    <g className={className}>
      <Mascot mood="excited" x={x} y={y} width={64} expression={face} />
      {extra && (
        <svg x={x} y={y} width="64" height="73.6" viewBox="0 0 200 230" overflow="visible">
          {extra}
        </svg>
      )}
    </g>
  )
}

const Hand = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r="5.5" fill="#B4EA31" stroke="#5DB52B" strokeWidth="1.8" />

const note = (x: number, y: number, c: string, delay: number) => (
  <g key={`${x}-${y}`} className="a-note" style={d(delay)}>
    <g fill={c}>
      <ellipse cx={x} cy={y + 9} rx="4" ry="3" />
      <rect x={x + 2.6} y={y - 3} width="2" height="12" />
      <path d={`M${x + 2.6} ${y - 3}q6 2 7 7q-2-3-7-3z`} />
    </g>
  </g>
)

const cloudPath = (x: number, y: number, s = 1) =>
  `M${x - 14 * s} ${y + 6 * s}a${8 * s} ${8 * s} 0 0 1 ${5 * s}-${14 * s}a${10 * s} ${10 * s} 0 0 1 ${19 * s} ${1 * s}a${7 * s} ${7 * s} 0 0 1 ${3 * s} ${13 * s}z`

const sparkle = (x: number, y: number, r: number, c: string, delay = 0) => (
  <path
    key={`${x}-${y}`}
    className="twinkle"
    style={{ transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}s` }}
    d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
    fill={c}
  />
)

const tree = (x: number, c = '#7CB342') => (
  <g key={x}>
    <rect x={x - 2} y="96" width="4" height="22" fill="#8A5A2B" />
    <circle cx={x} cy="90" r="12" fill={c} />
    <circle cx={x - 6} cy="96" r="8" fill={c} />
    <circle cx={x + 6} cy="96" r="8" fill={c} />
  </g>
)

const pencil = (len = 26) => (
  <g>
    <rect x="-3" y={-len} width="6" height={len} rx="1.5" fill="#F7B84B" />
    <rect x="-3" y={-len - 4} width="6" height="5" rx="1.5" fill="#F28CA8" />
    <path d="M-3 0h6l-3 7z" fill="#F6D7A8" />
    <path d="M-1 4.6h2L0 7z" fill={INK} />
  </g>
)

export const SCENES: Record<SceneId, ReactNode> = {
  /* ---------------- nature ---------------- */
  sunbathe: (
    <g>
      <circle className="a-glow" cx="52" cy="40" r="28" fill="#FFE6A3" opacity=".7" />
      <g transform="translate(52 40)">
        <g className="a-spin">
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i * Math.PI) / 5
            return <path key={i} d={`M${Math.cos(a) * 17} ${Math.sin(a) * 17}L${Math.cos(a) * 24} ${Math.sin(a) * 24}`} stroke="#FFC93C" strokeWidth="3" strokeLinecap="round" />
          })}
        </g>
      </g>
      <circle cx="52" cy="40" r="13" fill="#FFC93C" />
      <rect x="108" y="116" width="74" height="5" rx="2.5" fill="#F27D8E" />
      <path className="a-rise" style={d(0)} d="M112 70q3-4 0-8t0-8" stroke="#FFB547" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path className="a-rise" style={d(0.8)} d="M184 74q3-4 0-8t0-8" stroke="#FFB547" strokeWidth="2" fill="none" strokeLinecap="round" />
      <g className="actor">
      <Buddy className="a-lean" face="cool" />
      </g>
    </g>
  ),
  clouds: (
    <g>
      <g className="a-cloud" style={d(-2)}><path d={cloudPath(40, 34, 1.1)} fill="#fff" /></g>
      <g className="a-cloud" style={d(-9)}><path d={cloudPath(20, 60, 0.8)} fill="#fff" /></g>
      <g className="a-cloud a-cloud--slow" style={d(-4)}>
        {/* a bunny-shaped cloud */}
        <g fill="#fff">
          <ellipse cx="74" cy="22" rx="4" ry="10" transform="rotate(-12 74 22)" />
          <ellipse cx="84" cy="22" rx="4" ry="10" transform="rotate(10 84 22)" />
          <circle cx="80" cy="36" r="11" />
          <circle cx="96" cy="44" r="13" />
          <circle cx="108" cy="46" r="6" />
        </g>
      </g>
      <g className="actor">
      <Buddy x={124} face="surprised" />
      {sparkle(184, 40, 5, '#fff', 0.4)}
      </g>
    </g>
  ),
  birds: (
    <g>
      {[0, 2.2, 4.4].map((delay, i) => (
        <g key={i} className="a-fly" style={d(-delay)}>
          <g transform={`translate(0 ${24 + i * 12})`}>
            <path className="a-flap" d="M-9 0q4.5-6 9 0q4.5-6 9 0" stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
          </g>
        </g>
      ))}
      {tree(40, '#8FCF5A')}
      <g className="actor">
      <Buddy
        className="a-look"
        face="idle"
        extra={
          <g>
            <rect x="64" y="80" width="20" height="30" rx="8" fill="#3A3D55" />
            <rect x="106" y="78" width="20" height="30" rx="8" fill="#3A3D55" />
            <rect x="82" y="88" width="26" height="10" rx="4" fill="#3A3D55" />
            <circle cx="74" cy="82" r="8" fill="#9FD4F5" />
            <circle cx="116" cy="80" r="8" fill="#9FD4F5" />
            <circle cx="56" cy="114" r="14" fill="#B4EA31" stroke="#5DB52B" strokeWidth="5" />
            <circle cx="134" cy="112" r="14" fill="#B4EA31" stroke="#5DB52B" strokeWidth="5" />
          </g>
        }
      />
      </g>
    </g>
  ),
  water: (
    <g>
      <path d="M58 102h26l-3 16H61z" fill="#E58A5A" />
      <rect x="55" y="98" width="32" height="6" rx="2.5" fill="#F0A274" />
      <g className="a-grow">
        <path d="M71 99V82" stroke="#4E9A2E" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M71 86c-1-8-8-11-13-9 1 6 6 10 13 9zM71 84c0-9 7-12 13-10-1 7-6 11-13 10z" fill="#7CCB6B" />
      </g>
      {[0, 0.35, 0.7].map((delay, i) => (
        <circle key={i} className="a-drip" style={d(delay)} cx={80 + i * 4} cy="70" r="2.2" fill="#6FB8F0" />
      ))}
      <g transform="translate(104 78)">
        <g className="a-tilt">
          <rect x="-10" y="-8" width="22" height="18" rx="4" fill="#6FB8F0" stroke="#3F86DB" strokeWidth="2" />
          <path d="M-10 -2L-24 -10" stroke="#3F86DB" strokeWidth="4" strokeLinecap="round" />
          <path d="M8 -8q8-6 8 6" stroke="#3F86DB" strokeWidth="2.6" fill="none" />
        </g>
      </g>
      <Buddy face="happy" />
      <Hand x={122} y={92} />
    </g>
  ),
  walk: (
    <g>
      <g className="a-scroll">{[20, 100, 180, 260].map((x) => tree(x, '#8FCF5A'))}</g>
      <g className="a-scroll a-scroll--fast">
        {[10, 90, 170, 250].map((x) => (
          <g key={x}>
            <circle cx={x} cy="116" r="6" fill="#6DBB4A" />
            <circle cx={x + 8} cy="117" r="5" fill="#7CCB6B" />
          </g>
        ))}
      </g>
      <Buddy x={84} className="a-walk" face="idle" />
    </g>
  ),
  leaves: (
    <g>
      {tree(36, '#E8A23E')}
      {[0, 0.9, 1.8, 2.6, 3.4].map((delay, i) => (
        <g key={i} className="a-fall" style={d(delay)}>
          <path d={`M${60 + i * 26} 6c6 2 8 8 4 12-6-2-8-8-4-12z`} fill={i % 2 ? '#E8762E' : '#F5B342'} />
        </g>
      ))}
      <g className="actor">
      <Buddy className="a-hop" face="cheer" />
      </g>
    </g>
  ),
  stars: (
    <g>
      <circle cx="44" cy="30" r="14" fill="#FFF4C8" />
      <circle cx="51" cy="25" r="12" fill="#2A2F66" />
      {[
        [80, 20, 4], [104, 40, 3], [30, 64, 3], [190, 22, 4], [170, 50, 3], [130, 14, 3],
      ].map(([x, y, r], i) => sparkle(x, y, r, '#FFE08A', i * 0.4))}
      <g className="a-shoot">
        <path d="M150 10l-34 14" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="150" cy="10" r="2.6" fill="#fff" />
      </g>
      <g className="actor">
      <Buddy x={120} face="surprised" />
      </g>
    </g>
  ),
  breathe: (
    <g>
      <circle className="a-breathe" cx="150" cy="84" r="42" fill="#fff" opacity=".35" />
      <circle className="a-breathe a-breathe--2" cx="150" cy="84" r="30" fill="#fff" opacity=".35" />
      <path d="M40 118c0-14 8-22 20-24-2 12-8 20-20 24zM70 118c2-10 8-16 18-16-2 9-8 15-18 16z" fill="#7CCB6B" />
      <Buddy className="a-breathe-body" face="happy" />
      {sparkle(104, 50, 5, '#fff', 0)}
      {sparkle(196, 60, 4, '#fff', 0.8)}
    </g>
  ),
  rain: (
    <g>
      <g className="a-rain">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={`M${(i * 29) % 220} ${(i * 17) % 60 - 10}l-4 10`} stroke="#6FB8F0" strokeWidth="2" strokeLinecap="round" />
        ))}
      </g>
      <ellipse className="a-ripple" style={d(0)} cx="50" cy="118" rx="14" ry="3" fill="none" stroke="#6FB8F0" strokeWidth="1.6" />
      <ellipse className="a-ripple" style={d(0.8)} cx="84" cy="120" rx="10" ry="2.4" fill="none" stroke="#6FB8F0" strokeWidth="1.6" />
      <g className="actor">
      <Buddy face="happy" />
      <path d="M118 62c4-22 58-22 62 0-6-4-10-4-15 0-5-4-11-4-16 0-5-4-11-4-16 0-5-4-10-4-15 0z" fill="#F27D8E" stroke="#D24E6A" strokeWidth="2" />
      <path d="M149 50V96" stroke={INK} strokeWidth="2.4" />
      <Hand x={150} y={98} />
      </g>
    </g>
  ),
  flowers: (
    <g>
      {[30, 56, 82].map((x, i) => (
        <g key={x} className="a-pop" style={d(i * 0.5)}>
          <path d={`M${x} 118V100`} stroke="#4E9A2E" strokeWidth="2.4" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * 5} cy={96 + Math.sin((a * Math.PI) / 180) * 5} r="4" fill={['#F7A7C4', '#FFC93C', '#9B7BE8'][i]} />
          ))}
          <circle cx={x} cy="96" r="3" fill="#fff" />
        </g>
      ))}
      <g className="a-flutter">
        <g transform="translate(100 50)">
          <ellipse className="a-wing" cx="-4" cy="0" rx="5" ry="7" fill="#9B7BE8" />
          <ellipse className="a-wing" cx="4" cy="0" rx="5" ry="7" fill="#B49BF0" />
          <rect x="-1" y="-6" width="2" height="12" rx="1" fill={INK} />
        </g>
      </g>
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),

  /* ---------------- drawing ---------------- */
  easel: (
    <g>
      <path d="M48 118l12-70M92 118L80 48M70 52v66" stroke="#A8724A" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="40" y="34" width="60" height="46" rx="3" fill="#fff" stroke="#C9B6F3" strokeWidth="2.5" />
      <path className="a-draw" d="M48 72l12-14 10 10 8-8 14 12M84 46a6 6 0 1 0 0.1 0" stroke="#6B45D1" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <g className="actor">
      <Buddy face="watching" />
      <g transform="translate(108 76)">
        <g className="a-scribble">{pencil()}</g>
      </g>
      <Hand x={110} y={82} />
      </g>
    </g>
  ),
  paint: (
    <g>
      <rect x="34" y="30" width="66" height="52" rx="3" fill="#fff" stroke="#C9B6F3" strokeWidth="2.5" />
      <path d="M46 118l8-36M88 118l-8-36" stroke="#A8724A" strokeWidth="3.5" strokeLinecap="round" />
      {[
        [50, 46, '#F27D8E'], [66, 58, '#6FB8F0'], [82, 44, '#FFC93C'], [58, 70, '#7CCB6B'], [86, 68, '#9B7BE8'],
      ].map(([x, y, c], i) => <circle key={i} className="a-blob" style={d(i * 0.45)} cx={x as number} cy={y as number} r="8" fill={c as string} />)}
      <g className="actor">
      <Buddy face="happy" />
      <g transform="translate(110 72)">
        <g className="a-dab">
          <rect x="-2.5" y="-4" width="5" height="26" rx="2" fill="#8A5BD6" transform="rotate(-50)" />
          <circle cx="-4" cy="-4" r="3.6" fill="#F27D8E" />
        </g>
      </g>
      <Hand x={116} y={86} />
      </g>
    </g>
  ),
  doodle: (
    <g>
      <path d="M26 112l14-14h60l-10 14z" fill="#fff" stroke="#C9B6F3" strokeWidth="2" />
      <path d="M38 104l60 0" stroke="#E3D9FA" strokeWidth="1.5" />
      <path className="a-draw" d="M54 106c-6-6 4-12 10-6s-2 14-10 8m22-6q4-8 8 0t8 0" stroke="#9B7BE8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <g className="actor">
      <Buddy face="happy" />
      <g transform="translate(100 104)">
        <g className="a-scribble">{pencil(22)}</g>
      </g>
      <Hand x={110} y={96} />
      {sparkle(40, 60, 6, '#fff', 0.3)}
      </g>
    </g>
  ),
  shapes: (
    <g>
      <rect x="30" y="34" width="72" height="56" rx="4" fill="#fff" stroke="#C9B6F3" strokeWidth="2.5" transform="rotate(-4 66 62)" />
      <circle className="a-pop" style={d(0)} cx="50" cy="52" r="9" fill="#F27D8E" />
      <path className="a-pop" style={d(0.6)} d="M66 74l10-18 10 18z" fill="#FFC93C" />
      <rect className="a-pop" style={d(1.2)} x="78" y="40" width="16" height="16" rx="2" fill="#6FB8F0" />
      <g className="actor">
      <Buddy className="a-hop" face="cheer" />
      </g>
    </g>
  ),
  comic: (
    <g>
      <rect x="28" y="28" width="76" height="66" rx="4" fill="#fff" stroke={INK} strokeWidth="2" />
      {[
        [32, 32], [68, 32], [32, 62], [68, 62],
      ].map(([x, y], i) => (
        <g key={i} className="a-pop" style={d(i * 0.55)}>
          <rect x={x} y={y} width="32" height="28" rx="2" fill={['#FFF1C2', '#E2EEFC', '#FCE2EC', '#E5F4D2'][i]} stroke={INK} strokeWidth="1.4" />
          {i === 0 && <circle cx={x + 16} cy={y + 14} r="6" fill="#FFC93C" />}
          {i === 1 && <path d={`M${x + 8} ${y + 12}a3 3 0 1 1 .1 0M${x + 22} ${y + 12}a3 3 0 1 1 .1 0M${x + 9} ${y + 18}q7 6 14 0`} stroke={INK} strokeWidth="1.8" fill="none" />}
          {i === 2 && <path d={`M${x + 16} ${y + 6}l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z`} fill="#F27D8E" />}
          {i === 3 && <text x={x + 16} y={y + 21} textAnchor="middle" fontSize="16" fontWeight="700" fontFamily="Poppins, sans-serif" fill="#58A12B">!</text>}
        </g>
      ))}
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  chalk: (
    <g>
      <rect x="22" y="26" width="86" height="58" rx="4" fill="#3E6B52" stroke="#A8724A" strokeWidth="4" />
      <path className="a-draw" d="M34 66q10-24 20 0t20 0M84 44l8 8m0-8l-8 8M36 42h22" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <circle className="a-puff" style={d(0.4)} cx="96" cy="72" r="4" fill="#fff" />
      <circle className="a-puff" style={d(1.4)} cx="70" cy="60" r="3" fill="#fff" />
      <g className="actor">
      <Buddy face="watching" />
      <g transform="translate(112 70)">
        <g className="a-scribble">
          <rect x="-2.5" y="-10" width="5" height="12" rx="2" fill="#fff" />
        </g>
      </g>
      <Hand x={114} y={78} />
      </g>
    </g>
  ),

  /* ---------------- music ---------------- */
  guitar: (
    <g>
      {note(96, 40, '#6B45D1', 0)}
      {note(80, 58, '#3F86DB', 0.8)}
      {note(104, 66, '#F27D8E', 1.6)}
      <g className="actor">
      <g className="a-bop">
        <Buddy face="happy" />
        <g transform="translate(148 104) rotate(-28)">
          <rect x="-3" y="-42" width="6" height="30" fill="#8A5226" />
          <rect x="-5" y="-48" width="10" height="8" rx="2" fill="#6B3A1A" />
          <circle cx="0" cy="-10" r="10" fill="#E8964A" />
          <circle cx="0" cy="6" r="13" fill="#E8964A" />
          <circle cx="0" cy="0" r="4" fill="#6B3A1A" />
        </g>
        <g className="a-strum">
          <Hand x={156} y={104} />
        </g>
        <Hand x={128} y={78} />
      </g>
      </g>
    </g>
  ),
  drums: (
    <g>
      <path className="a-ping" style={d(0)} d="M60 70q-8 10 0 20M54 64q-14 16 0 32" stroke="#F27D8E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path d="M68 92v18c0 4 12 8 26 8s26-4 26-8V92z" fill="#E9455A" />
      <path d="M68 98l9 14 8-14 9 14 8-14 9 14 9-14" stroke="#FFD45C" strokeWidth="2.4" fill="none" />
      <ellipse className="a-skin" cx="94" cy="92" rx="26" ry="7" fill="#FFF4E0" stroke="#C9C2D6" strokeWidth="2" />
      <Buddy x={122} face="cheer" />
      <g transform="translate(130 92)">
        <g className="a-hit">
          <path d="M0 0L-30 -2" stroke="#C9A06A" strokeWidth="4" strokeLinecap="round" />
          <Hand x={0} y={0} />
        </g>
      </g>
      <g transform="translate(172 92)">
        <g className="a-hit a-hit--2">
          <path d="M0 0L-58 4" stroke="#C9A06A" strokeWidth="4" strokeLinecap="round" />
          <Hand x={0} y={0} />
        </g>
      </g>
    </g>
  ),
  sing: (
    <g>
      {note(96, 34, '#F27D8E', 0)}
      {note(76, 50, '#6B45D1', 0.7)}
      {note(100, 60, '#3F86DB', 1.4)}
      {sparkle(40, 40, 6, '#FFC93C', 0.2)}
      <g className="actor">
      <g className="a-sway">
        <Buddy face="cheer" />
        <rect x="124" y="90" width="5" height="18" rx="2" fill="#3A3D55" transform="rotate(-20 126 99)" />
        <circle cx="132" cy="86" r="7" fill="#9AA3B5" stroke="#6B7488" strokeWidth="1.6" />
        <Hand x={124} y={104} />
      </g>
      </g>
    </g>
  ),
  headphones: (
    <g>
      {note(80, 40, '#6B45D1', 0)}
      {note(64, 66, '#F27D8E', 1)}
      <path className="a-ping" style={d(0)} d="M110 86q-6 8 0 16M104 80q-10 14 0 28" stroke="#9B7BE8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path className="a-ping" style={d(0.5)} d="M186 84q6 8 0 16M192 78q10 14 0 28" stroke="#9B7BE8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <g className="actor">
      <Buddy className="a-bop" face="happy" extra={ACCESSORIES.headphones} />
      </g>
    </g>
  ),
  piano: (
    <g>
      {note(60, 30, '#3F86DB', 0)}
      {note(84, 22, '#6B45D1', 0.9)}
      <Buddy x={124} face="happy" />
      <rect x="30" y="94" width="104" height="24" rx="4" fill="#fff" stroke={INK} strokeWidth="2.4" />
      {Array.from({ length: 8 }, (_, k) => (
        <rect key={k} className="a-key" style={d(k * 0.18)} x={31 + k * 12.8} y="95" width="12.2" height="22" fill="#fff" stroke="#CFC8DE" strokeWidth="1" />
      ))}
      {[1, 2, 4, 5, 6].map((k) => <rect key={k} x={31 + k * 12.8 - 3.5} y="95" width="7" height="13" rx="1.5" fill={INK} />)}
      <g className="a-hands">
        <Hand x={104} y={94} />
        <Hand x={124} y={96} />
      </g>
    </g>
  ),
  shaker: (
    <g>
      {note(70, 46, '#E8762E', 0.2)}
      {note(92, 30, '#6B45D1', 1.1)}
      {[0, 0.2, 0.4].map((delay, i) => <circle key={i} className="a-puff" style={d(delay)} cx={110 - i * 8} cy={64 + i * 6} r="2" fill="#F5B342" />)}
      <g className="actor">
      <Buddy face="cheer" className="a-sway" />
      <g transform="translate(120 92)">
        <g className="a-shake">
          <rect x="-8" y="-24" width="16" height="22" rx="5" fill="#BFE6FF" stroke="#6FB8F0" strokeWidth="2" />
          <rect x="-9" y="-28" width="18" height="6" rx="2" fill="#F27D8E" />
          <circle cx="-3" cy="-8" r="1.6" fill="#E8A23E" />
          <circle cx="3" cy="-12" r="1.6" fill="#E8A23E" />
          <Hand x={0} y={0} />
        </g>
      </g>
      </g>
    </g>
  ),
  hum: (
    <g>
      <g className="a-wave">
        {[40, 48, 56, 64, 72].map((y) => <path key={y} d={`M10 ${y}q25-8 50 0t50 0`} stroke="#C9B6F3" strokeWidth="1.4" fill="none" />)}
      </g>
      {note(30, 44, '#6B45D1', 0)}
      {note(60, 52, '#F27D8E', 0.6)}
      {note(90, 40, '#3F86DB', 1.2)}
      <g className="actor">
      <Buddy className="a-sway" face="happy" />
      </g>
    </g>
  ),

  /* ---------------- writing ---------------- */
  notebook: (
    <g>
      <rect x="20" y="104" width="180" height="14" rx="3" fill="#D9A06A" />
      <path d="M36 104l8-22h62l-6 22z" fill="#fff" stroke="#EBA866" strokeWidth="2" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} className="a-line" style={d(i * 0.6)} x={46 + i * 1.6} y={88 + i * 4} width={42 - i * 6} height="2.2" rx="1.1" fill="#9B7BE8" />
      ))}
      <g className="actor">
      <Buddy x={120} y={40} face="watching" />
      <g transform="translate(102 98)">
        <g className="a-scribble">{pencil(22)}</g>
      </g>
      <Hand x={110} y={92} />
      </g>
    </g>
  ),
  letter: (
    <g>
      <rect x="34" y="70" width="60" height="40" rx="3" fill="#F7E3C0" stroke="#E2C08A" strokeWidth="2" />
      <g className="a-slide-up">
        <rect x="40" y="56" width="48" height="40" rx="2" fill="#fff" stroke="#E3D9FA" strokeWidth="1.6" />
        <path d="M46 66h30M46 74h36M46 82h24" stroke="#C9B6F3" strokeWidth="2" strokeLinecap="round" />
      </g>
      <path d="M34 72l30 22 30-22v38H34z" fill="#FCEBD0" stroke="#E2C08A" strokeWidth="2" />
      <path className="a-pop" style={d(1)} d="M64 96c-3-3-8-1-8 3 0 4 8 9 8 9s8-5 8-9c0-4-5-6-8-3z" fill="#F27D8E" />
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  read: (
    <g>
      <g className="actor">
      <Buddy x={120} y={44} face="watching" />
      <path d="M152 100c-10-6-24-6-34-2v18c10-4 24-4 34 2 10-6 24-6 34-2V98c-10-4-24-4-34 2z" fill="#7B5BD6" />
      <path d="M152 98c-8-5-20-5-30-2v16c10-3 22-3 30 2z" fill="#fff" />
      <path d="M152 98c8-5 20-5 30-2v16c-10-3-22-3-30 2z" fill="#F6F1FF" />
      <g transform="translate(152 98)">
        <path className="a-flip" d="M0 0c8-5 20-5 30-2v16c-10-3-22-3-30 2z" fill="#fff" stroke="#E3D9FA" strokeWidth="1" />
      </g>
      <Hand x={120} y={108} />
      <Hand x={184} y={108} />
      {sparkle(60, 50, 7, '#fff', 0)}
      {sparkle(84, 80, 5, '#fff', 0.7)}
      </g>
    </g>
  ),
  poem: (
    <g>
      <path className="a-draw" d="M20 70q15-16 30 0t30 0t30 0" stroke="#9B7BE8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <path className="a-draw a-draw--late" d="M30 90q12-12 24 0t24 0" stroke="#F27D8E" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <g className="a-float">
        <path d="M104 40c10-14 22-18 28-18-2 10-10 22-26 26z" fill="#fff" stroke="#C9B6F3" strokeWidth="1.6" />
        <path d="M106 46l-6 10" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      </g>
      {sparkle(60, 36, 5, '#FFC93C', 0.3)}
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  list: (
    <g>
      <rect x="32" y="28" width="62" height="80" rx="5" fill="#fff" stroke="#EBA866" strokeWidth="2.4" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="40" y={40 + i * 16} width="10" height="10" rx="2.5" fill="none" stroke="#EBA866" strokeWidth="1.8" />
          <path className="a-check" style={d(i * 0.5)} d={`M41.6 ${45 + i * 16}l3 3 5-6`} stroke="#58A12B" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="56" y={43 + i * 16} width={28 - (i % 2) * 8} height="3" rx="1.5" fill="#F2C08E" />
        </g>
      ))}
      <g className="actor">
      <Buddy className="a-hop" face="cheer" />
      </g>
    </g>
  ),
  postcard: (
    <g>
      <rect x="28" y="56" width="78" height="52" rx="4" fill="#fff" stroke="#EBA866" strokeWidth="2.2" transform="rotate(-4 67 82)" />
      <path d="M38 74h30M38 82h34M38 90h22" stroke="#F2C08E" strokeWidth="2" strokeLinecap="round" />
      <g className="a-stamp">
        <rect x="80" y="62" width="18" height="22" rx="2" fill="#F27D8E" stroke="#fff" strokeWidth="2" strokeDasharray="2 2" />
        <circle cx="89" cy="73" r="4" fill="#FFC93C" />
      </g>
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  journal: (
    <g>
      <rect x="34" y="40" width="64" height="76" rx="6" fill="#F28C5E" />
      <rect x="38" y="40" width="60" height="76" rx="5" fill="#F7A57C" />
      <rect x="84" y="40" width="7" height="34" fill="#9B7BE8" />
      <path d="M84 74l3.5-5 3.5 5z" fill="#F7A57C" />
      <path className="a-draw" d="M66 98c-8-8-18-2-14 6 3 6 14 10 14 10s11-4 14-10c4-8-6-14-14-6z" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinejoin="round" />
      <g className="actor">
      <Buddy face="idle" />
      </g>
    </g>
  ),

  /* ---------------- exploring ---------------- */
  map: (
    <g>
      {sparkle(40, 40, 6, '#fff', 0)}
      <g className="actor">
      <Buddy x={120} y={40} face="surprised" />
      <g transform="translate(112 88)">
        <path d="M0 0l22 6 22-6 22 6v30l-22-6-22 6L0 30z" fill="#FFF4DC" stroke="#C9A06A" strokeWidth="2" />
        <path d="M22 6v30M44 0v30" stroke="#E2C08A" strokeWidth="1.6" />
        <path className="a-dash" d="M8 26q10-16 20-6t24-12" stroke="#E9455A" strokeWidth="2" strokeDasharray="3 3" fill="none" />
        <g className="a-bounce">
          <path d="M54 12c-4-4-6-7-6-10a6 6 0 0 1 12 0c0 3-2 6-6 10z" fill="#5868D2" />
        </g>
      </g>
      <Hand x={112} y={104} />
      <Hand x={178} y={104} />
      </g>
    </g>
  ),
  magnifier: (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} className="a-pop" style={d(i * 0.6)}>
          <ellipse cx={40 + i * 18} cy={114 - (i % 2) * 4} rx="3" ry="4.5" fill="#8C96E3" />
          <ellipse cx={46 + i * 18} cy={110 - (i % 2) * 4} rx="3" ry="4.5" fill="#8C96E3" />
        </g>
      ))}
      <g className="actor">
      <Buddy face="watching" />
      <g className="a-sweep">
        <path d="M118 96l-12 12" stroke="#8A5A2B" strokeWidth="6" strokeLinecap="round" />
        <circle cx="96" cy="86" r="14" fill="#DDEFFB" fillOpacity=".8" stroke="#5E6B8C" strokeWidth="4" />
        <circle cx="96" cy="88" r="5" fill="#E9455A" />
        <circle cx="96" cy="83" r="2.4" fill={INK} />
        <Hand x={120} y={96} />
      </g>
      </g>
    </g>
  ),
  hike: (
    <g>
      <g className="a-scroll">
        {[30, 110, 190, 270].map((x) => (
          <g key={x}>
            <path d={`M${x - 20} 118l20-34 20 34z`} fill="#B3BAF0" />
            <path d={`M${x} 84l-6 10 6-2 6 2z`} fill="#fff" />
          </g>
        ))}
      </g>
      <g className="a-scroll a-scroll--fast">
        {[40, 120, 200, 280].map((x) => (
          <g key={x}>
            <rect x={x} y="96" width="3" height="22" fill="#8A5A2B" />
            <path d={`M${x + 3} 98h16l4 4-4 4H${x + 3}z`} fill="#F5B342" />
          </g>
        ))}
      </g>
      <g className="a-walk">
        <rect x="136" y="70" width="18" height="28" rx="6" fill="#E8762E" stroke="#B9541A" strokeWidth="2" />
        <Buddy x={84} face="idle" />
      </g>
    </g>
  ),
  compass: (
    <g>
      {sparkle(40, 40, 7, '#fff', 0)}
      {sparkle(70, 76, 5, '#FFC93C', 0.6)}
      <g className="actor">
      <Buddy face="surprised" />
      <g transform="translate(106 92)">
        <circle r="16" fill="#fff" stroke="#8C96E3" strokeWidth="3.5" />
        <circle r="2" fill={INK} />
        <g className="a-needle">
          <path d="M0-12l4 12-4 12-4-12z" fill="#E9455A" />
          <path d="M0 0l4 0-4 12-4-12z" fill="#9AA3B5" />
        </g>
      </g>
      <Hand x={120} y={98} />
      </g>
    </g>
  ),
  books: (
    <g>
      <rect x="20" y="30" width="78" height="88" rx="3" fill="#C48A52" />
      <rect x="24" y="34" width="70" height="38" fill="#8A5A2B" />
      <rect x="24" y="76" width="70" height="38" fill="#8A5A2B" />
      {[
        [26, '#6FB8F0', 30], [36, '#F27D8E', 34], [46, '#FFC93C', 28], [56, '#7CCB6B', 32], [74, '#9B7BE8', 30], [84, '#F5B342', 34],
        [28, '#9B7BE8', 32], [40, '#6FB8F0', 28], [52, '#F27D8E', 34], [66, '#7CCB6B', 30], [80, '#FFC93C', 32],
      ].map(([x, c, h], i) => {
        const shelf = i < 6 ? 72 : 114
        return <rect key={i} x={x as number} y={shelf - (h as number)} width="9" height={h as number} rx="1.5" fill={c as string} />
      })}
      <g className="a-float-out">
        <rect x="64" y="40" width="9" height="32" rx="1.5" fill="#E9455A" />
      </g>
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  camera: (
    <g>
      {tree(40, '#9FD8B0')}
      <circle className="a-flash" cx="110" cy="76" r="26" fill="#fff" />
      <g className="actor">
      <Buddy face="cheer" />
      <g transform="translate(96 66)">
        <g className="a-print">
          <rect x="-8" y="-20" width="20" height="22" rx="2" fill="#fff" stroke="#DCD6E4" strokeWidth="1.5" />
          <rect x="-5" y="-17" width="14" height="12" fill="#9FD4F5" />
        </g>
        <rect x="-14" y="0" width="34" height="22" rx="5" fill="#5E6B8C" />
        <circle cx="3" cy="11" r="7" fill="#DDE6F5" stroke="#2F3A55" strokeWidth="3" />
        <rect x="10" y="-3" width="7" height="4" rx="1.5" fill="#FFD45C" />
      </g>
      <Hand x={120} y={84} />
      </g>
    </g>
  ),
  lookout: (
    <g>
      <path d="M20 118l14-44h12l14 44z" fill="#fff" stroke="#E9455A" strokeWidth="2" />
      <path d="M26 102h28M30 88h20" stroke="#E9455A" strokeWidth="5" />
      <rect x="32" y="66" width="16" height="10" rx="2" fill="#FFD45C" className="a-glow" />
      <path d="M30 66h20l-10-8z" fill="#E9455A" />
      <g className="actor">
      <Buddy
        className="a-look"
        face="idle"
        extra={
          <g>
            <rect x="64" y="80" width="20" height="30" rx="8" fill="#5868D2" />
            <rect x="106" y="78" width="20" height="30" rx="8" fill="#5868D2" />
            <rect x="82" y="88" width="26" height="10" rx="4" fill="#5868D2" />
            <circle cx="74" cy="82" r="8" fill="#DDE6F5" />
            <circle cx="116" cy="80" r="8" fill="#DDE6F5" />
            <circle cx="56" cy="114" r="14" fill="#B4EA31" stroke="#5DB52B" strokeWidth="5" />
            <circle cx="134" cy="112" r="14" fill="#B4EA31" stroke="#5DB52B" strokeWidth="5" />
          </g>
        }
      />
      </g>
    </g>
  ),

  /* ---------------- organizing ---------------- */
  boxes: (
    <g>
      {[
        [30, 96, 34, '#E2B07A'], [66, 96, 30, '#F2C99A'], [38, 72, 28, '#F2C99A'], [62, 52, 26, '#E2B07A'],
      ].map(([x, y, s, c], i) => (
        <g key={i} className="a-drop" style={d(i * 0.6)}>
          <rect x={x as number} y={(y as number) + 22 - (s as number)} width={s as number} height={s as number} rx="3" fill={c as string} stroke="#C48A52" strokeWidth="2" />
          <path d={`M${(x as number) + 6} ${(y as number) + 30 - (s as number)}h${(s as number) - 12}`} stroke="#C48A52" strokeWidth="2" />
        </g>
      ))}
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  shelf: (
    <g>
      <rect x="20" y="58" width="90" height="6" rx="2" fill="#C48A52" />
      <rect x="20" y="96" width="90" height="6" rx="2" fill="#C48A52" />
      {[
        [26, '#6FB8F0'], [36, '#F27D8E'], [46, '#FFC93C'], [56, '#7CCB6B'], [66, '#9B7BE8'],
      ].map(([x, c], i) => (
        <g key={i} className="a-slide-in" style={d(i * 0.35)}>
          <rect x={x as number} y="30" width="9" height="28" rx="1.5" fill={c as string} />
        </g>
      ))}
      <path d="M30 96c0-10 10-14 14-10M44 96V82" stroke="#4E9A2E" strokeWidth="2" fill="none" />
      <path d="M26 96h22l-2-8H28z" fill="#E58CB0" />
      {sparkle(96, 40, 6, '#FFC93C', 0.4)}
      <g className="actor">
      <Buddy className="a-hop" face="cheer" />
      </g>
    </g>
  ),
  fold: (
    <g>
      <rect x="20" y="104" width="100" height="14" rx="3" fill="#D9A06A" />
      <g transform="translate(60 84)">
        <path d="M-12-14h24l12 8-6 8-6-4v20h-24V-2l-6 4-6-8z" fill="#6FB8F0" />
        <g className="a-fold">
          <path d="M12-14l12 8-6 8-6-4z" fill="#3F86DB" />
        </g>
        <g className="a-fold a-fold--l">
          <path d="M-12-14l-12 8 6 8 6-4z" fill="#3F86DB" />
        </g>
      </g>
      {[0, 1, 2].map((i) => (
        <rect key={i} className="a-pop" style={d(i * 0.6)} x="90" y={96 - i * 7} width="24" height="7" rx="2" fill={['#F27D8E', '#FFC93C', '#7CCB6B'][i]} />
      ))}
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
  plan: (
    <g>
      <rect x="30" y="30" width="70" height="72" rx="5" fill="#fff" stroke="#E58CB0" strokeWidth="2.4" />
      <rect x="30" y="30" width="70" height="14" rx="5" fill="#E58CB0" />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} x={36 + (i % 4) * 15} y={50 + Math.floor(i / 4) * 16} width="11" height="11" rx="2" fill="#FCE2EC" />
      ))}
      {[1, 6, 9].map((i, k) => (
        <path key={i} className="a-check" style={d(k * 0.5)} d={`M${37.5 + (i % 4) * 15} ${56 + Math.floor(i / 4) * 16}l3 3 5-6`} stroke="#D24E83" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      ))}
      <g className="actor">
      <Buddy face="watching" />
      <g transform="translate(110 92)">
        <g className="a-scribble">{pencil(22)}</g>
      </g>
      <Hand x={116} y={90} />
      </g>
    </g>
  ),
  sweep: (
    <g>
      {[0, 0.5, 1].map((delay, i) => <circle key={i} className="a-puff" style={d(delay)} cx={70 + i * 10} cy={114 - i * 3} r="5" fill="#E6DCCB" />)}
      <g className="actor">
      <Buddy face="happy" />
      <g transform="translate(124 88)">
        <g className="a-broom">
          <path d="M0 0L-24 26" stroke="#A8724A" strokeWidth="4" strokeLinecap="round" />
          <path d="M-30 22l14 10-8 6-14-6z" fill="#F5B342" stroke="#D9922A" strokeWidth="1.6" />
          <Hand x={0} y={0} />
        </g>
      </g>
      </g>
    </g>
  ),
  sort: (
    <g>
      {[
        ['#F27D8E', 30, 104, -6, -20], ['#F27D8E', 44, 104, 14, -36],
        ['#FFC93C', 58, 104, -30, -6], ['#FFC93C', 72, 104, 8, -30],
        ['#6FB8F0', 86, 104, -40, -14], ['#6FB8F0', 100, 104, -12, -40],
      ].map(([c, x, y, dx, dy], i) => (
        <rect
          key={i}
          className="a-sort"
          style={{ '--dx': `${dx}px`, '--dy': `${dy}px`, '--d': `${i * 0.1}s` } as CSSProperties}
          x={x as number}
          y={y as number}
          width="12"
          height="12"
          rx="3"
          fill={c as string}
        />
      ))}
      <g className="actor">
      <Buddy face="cheer" />
      </g>
    </g>
  ),
  desk: (
    <g>
      <rect x="20" y="96" width="110" height="8" rx="2" fill="#C48A52" />
      <path d="M28 104v14M122 104v14" stroke="#A8724A" strokeWidth="4" />
      <path className="a-glow" d="M48 52l-18 42h40z" fill="#FFF1C2" opacity=".8" />
      <path d="M40 96h16M48 96V58" stroke="#5E6B8C" strokeWidth="3" />
      <path d="M38 58h20l-4-10H42z" fill="#E58CB0" />
      <g className="a-pop" style={d(0.4)}><rect x="76" y="82" width="22" height="14" rx="2" fill="#6FB8F0" /></g>
      <g className="a-pop" style={d(0.9)}><rect x="100" y="86" width="14" height="10" rx="2" fill="#FFC93C" /></g>
      {sparkle(88, 64, 6, '#FFC93C', 0.3)}
      <g className="actor">
      <Buddy face="happy" />
      </g>
    </g>
  ),
}

/** Background for a scene: sky and hills, a room, or a night sky, in the category's colours — with a little life in it. */
export function SceneBackdrop({ place, sky, hill, hill2 }: { place?: 'in' | 'night'; sky: string; hill: string; hill2: string }) {
  const clip = `win-${useId().replace(/:/g, '')}`
  const tufts = (
    <g fill="none" stroke={hill2} strokeWidth="2" strokeLinecap="round">
      {[12, 64, 104, 196].map((x, i) => (
        <path key={x} className="amb-grass" style={d(i * 0.4)} d={`M${x} 120l-2-7M${x + 4} 120v-9M${x + 8} 120l2-7`} />
      ))}
    </g>
  )
  if (place === 'night') {
    return (
      <>
        <rect x="-40" y="-40" width="300" height="220" fill="#2A2F66" />
        <g className="a-cloud a-cloud--slow" style={d(-6)}><path d={cloudPath(60, 52, 1)} fill="#3B4290" /></g>
        {[[20, 14], [64, 8], [100, 30], [148, 12], [206, 40], [180, 70], [12, 80]].map(([x, y], i) => (
          <circle key={i} className="amb-twinkle" style={d(i * 0.35)} cx={x} cy={y} r="1.3" fill="#fff" />
        ))}
        <path d="M0 96c40-12 80-4 120-8s76 4 100-2v54H0z" fill="#3B4290" />
        <path d="M0 112c50-8 100 2 150-4 30-4 50 0 70-2v34H0z" fill="#232858" />
      </>
    )
  }
  if (place === 'in') {
    return (
      <>
        <rect x="-40" y="-40" width="300" height="220" fill={sky} />
        {/* window with a cloud passing by */}
        <defs>
          <clipPath id={clip}><rect x="150" y="10" width="44" height="40" rx="4" /></clipPath>
        </defs>
        <rect x="150" y="10" width="44" height="40" rx="4" fill="#DDF0FF" />
        <g clipPath={`url(#${clip})`}>
          <g className="amb-window-cloud"><path d={cloudPath(150, 30, 0.7)} fill="#fff" /></g>
        </g>
        <path d="M172 10v40M150 30h44" stroke={hill} strokeWidth="3" />
        <rect x="150" y="10" width="44" height="40" rx="4" fill="none" stroke={hill2} strokeWidth="2" />
        {/* wall clock */}
        <g transform="translate(120 22)">
          <circle r="9" fill="#fff" stroke={hill2} strokeWidth="2" />
          <path d="M0 0v-5" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
          <g className="amb-tick"><path d="M0 0h6" stroke="#E9455A" strokeWidth="1.4" strokeLinecap="round" /></g>
        </g>
        {/* hanging plant */}
        <g className="amb-hang">
          <path d="M210 -4v18" stroke="#A8724A" strokeWidth="1.4" />
          <path d="M202 14h16l-2 9h-12z" fill="#F0A274" />
          <path d="M204 22c-6 4-8 10-6 16M210 22c0 6 2 12 0 18M216 22c6 4 6 10 4 14" stroke="#6DBB4A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
        <rect x="-40" y="116" width="300" height="60" fill={hill} />
        <rect x="-40" y="116" width="300" height="4" fill={hill2} />
      </>
    )
  }
  return (
    <>
      <rect x="-40" y="-40" width="300" height="220" fill={sky} />
      <circle className="a-glow" cx="196" cy="16" r="9" fill="#FFE08A" opacity=".9" />
      <g className="a-cloud" style={d(-3)}><path d={cloudPath(30, 22, 0.8)} fill="#fff" opacity=".9" /></g>
      <g className="a-cloud a-cloud--slow" style={d(-14)}><path d={cloudPath(60, 40, 0.6)} fill="#fff" opacity=".8" /></g>
      <g className="amb-bird"><path className="a-flap" d="M-6 0q3-4 6 0q3-4 6 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" transform="translate(0 30)" /></g>
      <path d="M0 96c40-14 80-4 120-10s76 2 100-4v58H0z" fill={hill} />
      <path d="M0 114c50-10 100 2 150-4 30-4 50 0 70-2v32H0z" fill={hill2} />
      {tufts}
    </>
  )
}
