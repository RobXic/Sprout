import { CategoryIcon, type CategoryId } from './categories'
import type { Rarity } from './chests'
import { SEED } from './SeedIcon'
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties } from 'react'

/** Four-point "twinkle" star with concave sides. */
const star4 = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`

/** Chubbier four-point star used for the yellow "star eyes". */
const star4Fat = (cx: number, cy: number, r: number) => {
  const k = r * 0.32
  return `M${cx} ${cy - r}Q${cx + k} ${cy - k} ${cx + r} ${cy}Q${cx + k} ${cy + k} ${cx} ${cy + r}Q${cx - k} ${cy + k} ${cx - r} ${cy}Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`
}

export function Sparkle({ x, y, r = 8, color = '#9B7BE8', delay = 0 }: { x: number; y: number; r?: number; color?: string; delay?: number }) {
  return <path className="twinkle" style={{ animationDelay: `${delay}s`, transformOrigin: `${x}px ${y}px` }} d={star4(x, y, r)} fill={color} />
}

export function SpeechBubble({ x, y, rotate = -6, scale = 1, text = 'LET\u2019S PLAY!' }: { x: number; y: number; rotate?: number; scale?: number; text?: string }) {
  // Poppins Bold 13 caps average about 8.4 units per character, plus side padding.
  const w = Math.max(64, Math.round(text.length * 8.4 + 18))
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <g key={text} className="bubble-svg">
        <rect x="3" y="4" width={w} height="34" rx="8" fill="#D9CCF7" />
        <path d="M22 37 L16 50 L34 37 Z" fill="#D9CCF7" transform="translate(2 2)" />
        <rect x="0" y="0" width={w} height="34" rx="8" fill="#fff" stroke="#B9A2EE" strokeWidth="2" />
        <path d="M20 33 L14 46 L32 33" fill="#fff" stroke="#B9A2EE" strokeWidth="2" strokeLinejoin="round" />
        <rect x="18" y="30" width="16" height="4" fill="#fff" />
        <text x={w / 2} y="22.5" textAnchor="middle" fontFamily="Poppins, sans-serif" fontWeight="700" fontSize="13" letterSpacing="0.3" fill="#5B3CC4">
          {text}
        </text>
      </g>
    </g>
  )
}

export function StarCard({ x, y, rotate = -14, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x="-30" y="-38" width="68" height="84" rx="12" fill="#A98BEB" />
      <rect x="-36" y="-44" width="68" height="84" rx="12" fill="#EEE6FD" stroke="#B49BF0" strokeWidth="3" />
      <rect x="-27" y="-35" width="50" height="66" rx="7" fill="#fff" stroke="#D6C8F8" strokeWidth="2" />
      <path d={star4Fat(-2, -2, 14)} fill="#8D69E0" />
    </g>
  )
}

export function SunCard({ x, y, rotate = 12, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4
    return <line key={i} x1={Math.cos(a) * 12} y1={Math.sin(a) * 12} x2={Math.cos(a) * 17} y2={Math.sin(a) * 17} stroke="#D9701B" strokeWidth="2.6" strokeLinecap="round" />
  })
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x="-30" y="-40" width="68" height="86" rx="12" fill="#E3A23A" />
      <rect x="-35" y="-45" width="68" height="86" rx="12" fill="#FFD66B" stroke="#E9A83A" strokeWidth="3" />
      <rect x="-26" y="-36" width="50" height="68" rx="7" fill="#FFE48F" stroke="#F3BE52" strokeWidth="2" />
      <g transform="translate(-1 -2)">
        <circle r="8.5" fill="#E0791F" />
        {rays}
      </g>
    </g>
  )
}

/**
 * Sprout, the mascot. Drawn in a 200×230 box; position it with a nested <svg>.
 */
/** Live reactions for the auth screens. "idle" shows the mascot's resting face. */
/** Gradient ids of the current mascot, so the face parts can use its glossy eye and soft blush. */
const FaceIds = createContext({ eye: '', cheek: '', tongue: '' })

export type Expression = 'idle' | 'watching' | 'shy' | 'peek' | 'worried' | 'happy' | 'sad' | 'cheer' | 'surprised' | 'cool'

export function Mascot({
  mood,
  x = 0,
  y = 0,
  width = 200,
  expression = 'idle',
  look = 0.5,
}: {
  mood: 'excited' | 'wink' | 'love'
  x?: number
  y?: number
  width?: number
  expression?: Expression
  /** 0 = looking left, 1 = looking right (follows the text being typed). */
  look?: number
}) {
  const id = useId().replace(/:/g, '')
  const body = `body-${id}`
  const leg = `leg-${id}`
  const leaf = `leaf-${id}`
  const ids = { eye: `eye-${id}`, cheek: `cheek-${id}`, tongue: `tongue-${id}` }
  const shade = `shade-${id}`
  const height = (width * 230) / 200
  // Each mascot blinks and glances at its own moments, so a screen full of them never moves in lockstep.
  const seed = [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7)
  const timing = { '--blink-delay': `${-(seed % 40) / 10}s`, '--glance-delay': `${-(seed % 70) / 10}s` } as CSSProperties

  return (
    <svg x={x} y={y} width={width} height={height} viewBox="0 0 200 230" overflow="visible" className="mascot" style={timing}>
      <defs>
        <radialGradient id={ids.eye} cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#3C3560" />
          <stop offset=".55" stopColor="#17142A" />
          <stop offset="1" stopColor="#0A0813" />
        </radialGradient>
        <radialGradient id={ids.cheek}>
          <stop offset="0" stopColor="#FF7A96" stopOpacity=".8" />
          <stop offset=".6" stopColor="#FF8FA6" stopOpacity=".35" />
          <stop offset="1" stopColor="#FF8FA6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={ids.tongue} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FF8C9C" />
          <stop offset="1" stopColor="#F2566F" />
        </linearGradient>
        <linearGradient id={shade} x1="0" y1="0" x2="0" y2="1">
          <stop offset=".5" stopColor="#2E7A12" stopOpacity="0" />
          <stop offset="1" stopColor="#2E7A12" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E2F84A" />
          <stop offset="0.55" stopColor="#B4EA31" />
          <stop offset="1" stopColor="#7FD027" />
        </linearGradient>
        <linearGradient id={leg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A6E22E" />
          <stop offset="1" stopColor="#E6F655" />
        </linearGradient>
        <linearGradient id={leaf} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#4FAE3B" />
          <stop offset="1" stopColor="#8FD85A" />
        </linearGradient>
      </defs>

      <ellipse className="mascot-shadow" cx="100" cy="211" rx="62" ry="7" fill="#1F1A3A" opacity=".1" />
      <g className="mascot-bob">
        {/* legs (each pivots at the hip) */}
        <g className="mascot-leg mascot-leg--l">
          <path d="M62 150 C60 176 54 192 40 204 C52 212 74 212 84 204 C86 188 88 170 90 150 Z" fill={`url(#${leg})`} />
          <ellipse className="mascot-foot" cx="62" cy="206" rx="24" ry="7" fill="#EAF85F" />
        </g>
        <g className="mascot-leg mascot-leg--r">
          <path d="M108 150 C112 170 118 186 128 200 C140 210 162 208 168 200 C150 190 138 172 134 150 Z" fill={`url(#${leg})`} />
          <ellipse className="mascot-foot" cx="148" cy="203" rx="22" ry="7" fill="#EAF85F" />
        </g>

        <g className="mascot-body">
        {/* body: back face for depth, then front */}
        <rect x="44" y="56" width="128" height="116" rx="34" fill="#5DB52B" />
        <rect x="30" y="48" width="128" height="116" rx="34" fill={`url(#${body})`} />
        {/* soft shading toward the bottom, a glossy highlight up top, and a rim of light on the right */}
        <rect x="30" y="48" width="128" height="116" rx="34" fill={`url(#${shade})`} />
        <ellipse cx="64" cy="66" rx="22" ry="9" fill="#fff" opacity=".22" transform="rotate(-18 64 66)" />
        <path d="M48 70 Q56 56 76 54" stroke="#fff" strokeOpacity="0.65" strokeWidth="6" strokeLinecap="round" fill="none" />
        <path d="M152 92 Q155 120 146 146" stroke="#F4FFB0" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* stem + leaf */}
        <path d="M94 50 Q95 36 103 27" stroke="#4E9E2E" strokeWidth="5" strokeLinecap="round" fill="none" />
        <g className="leaf-sway" style={{ transformOrigin: '103px 28px' }}>
          <path d="M102 29 C106 10 128 0 150 4 C146 24 126 38 102 29 Z" fill={`url(#${leaf})`} stroke="#3F8F2C" strokeWidth="2" strokeLinejoin="round" />
          <path d="M106 27 Q124 18 142 8" stroke="#2F7A24" strokeWidth="1.8" strokeLinecap="round" fill="none" />
          <path d="M118 21 L122 13 M128 16 L133 9 M118 21 L126 24" stroke="#2F7A24" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </g>

        <FaceIds.Provider value={ids}>
          <g key={`${expression}-${mood}`} className="mascot-face">
            {expression !== 'idle' ? (
              <ReactiveFace expr={expression} love={mood === 'love'} look={look} />
            ) : mood === 'excited' ? (
              <ExcitedFace />
            ) : mood === 'love' ? (
              <LoveFace />
            ) : (
              <WinkFace />
            )}
          </g>
        </FaceIds.Provider>
        </g>
      </g>
    </svg>
  )
}

function ExcitedFace() {
  return (
    <g>
      {/* yellow star sparkles by the eyes */}
      <path className="eye-star" d={star4Fat(40, 80, 15)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="2" strokeLinejoin="round" />
      <path className="eye-star eye-star--2" d={star4Fat(150, 84, 13)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="2" strokeLinejoin="round" />
      <path className="eye-star eye-star--3" d={star4Fat(52, 128, 8)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.6" strokeLinejoin="round" />

      <Brows d="M60 76 Q72 68 84 74 M104 72 Q116 66 128 72" />
      {/* eyes */}
      <g className="mascot-eyes">
        <g className="mascot-blink">
          <g className="mascot-glance">
            <GlossyEye cx={74} cy={96} r={14} star />
            <GlossyEye cx={116} cy={94} r={14} star />
          </g>
        </g>
      </g>

      {/* big open mouth */}
      <g className="mascot-mouth">
        <OpenMouth d="M68 118 Q96 114 126 112 Q124 150 98 152 Q72 152 68 118 Z" tongue="M82 144 Q97 132 114 142 Q106 152 97 152 Q88 151 82 144 Z" teeth="M72 119.5 Q96 116 123 114 L122 121 Q96 124 73.5 125.5 Z" />
      </g>
    </g>
  )
}

function WinkFace() {
  return (
    <g>
      {/* winking eye */}
      <path d="M62 86 L78 94 L62 101" stroke="#14121F" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Brows d="M58 78 Q68 74 80 78 M104 76 Q116 68 128 74" />
      {/* open eye */}
      <g className="mascot-blink"><g className="mascot-glance"><GlossyEye cx={114} cy={93} r={12} /></g></g>
      <Cheeks />
      {/* smile */}
      <OpenMouth d="M78 114 Q96 117 116 112 Q112 138 96 138 Q80 137 78 114 Z" tongue="M86 132 Q96 124 108 131 Q102 138 96 138 Q90 137 86 132 Z" teeth="M81 115.5 Q96 118 113.5 113.8 L112.5 119 Q96 123 82 120.5 Z" />
    </g>
  )
}

const heart = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + 9 * s}C${cx - 4 * s} ${cy + 5.5 * s} ${cx - 11 * s} ${cy + 1 * s} ${cx - 11 * s} ${cy - 4 * s}C${cx - 11 * s} ${cy - 8.5 * s} ${cx - 7.5 * s} ${cy - 11 * s} ${cx - 4.5 * s} ${cy - 11 * s}C${cx - 2.2 * s} ${cy - 11 * s} ${cx - 0.8 * s} ${cy - 9.6 * s} ${cx} ${cy - 8 * s}C${cx + 0.8 * s} ${cy - 9.6 * s} ${cx + 2.2 * s} ${cy - 11 * s} ${cx + 4.5 * s} ${cy - 11 * s}C${cx + 7.5 * s} ${cy - 11 * s} ${cx + 11 * s} ${cy - 8.5 * s} ${cx + 11 * s} ${cy - 4 * s}C${cx + 11 * s} ${cy + 1 * s} ${cx + 4 * s} ${cy + 5.5 * s} ${cx} ${cy + 9 * s}Z`

function LoveFace() {
  return (
    <g>
      {/* heart eyes */}
      <path className="heart-eye" d={heart(74, 96, 1.35)} fill="#FF4F6D" stroke="#D63452" strokeWidth="2" strokeLinejoin="round" />
      <path className="heart-eye" d={heart(116, 94, 1.35)} fill="#FF4F6D" stroke="#D63452" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx="67" cy="88" rx="3.5" ry="2.5" fill="#fff" opacity="0.85" transform="rotate(-30 67 88)" />
      <ellipse cx="109" cy="86" rx="3.5" ry="2.5" fill="#fff" opacity="0.85" transform="rotate(-30 109 86)" />
      <Cheeks strong />
      {/* puckered kiss */}
      <path d="M90 118 Q99 114 100 121 Q101 126 94 127 Q101 128 100 134 Q98 140 90 136" stroke="#14121F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  )
}

const EYE_L = { x: 74, y: 96 }
const EYE_R = { x: 116, y: 94 }
const INK = '#14121F'

function RoundEyes({ r = 11 }: { r?: number }) {
  return (
    <g className="mascot-blink">
      {[EYE_L, EYE_R].map((e, i) => (
        <GlossyEye key={i} cx={e.x} cy={e.y} r={r} />
      ))}
    </g>
  )
}

/** A glossy eye: deep gradient, a soft lower reflection, a big and a small highlight (or star-shaped ones). */
function GlossyEye({ cx, cy, r, star }: { cx: number; cy: number; r: number; star?: boolean }) {
  const { eye } = useContext(FaceIds)
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={eye ? `url(#${eye})` : INK} />
      <path d={`M${cx - r * 0.62} ${cy + r * 0.42} Q${cx} ${cy + r * 0.95} ${cx + r * 0.62} ${cy + r * 0.42}`} stroke="#6E66A8" strokeOpacity=".55" strokeWidth={r * 0.14} strokeLinecap="round" fill="none" />
      {star ? (
        <>
          <path d={star4Fat(cx - r * 0.28, cy - r * 0.28, r * 0.46)} fill="#fff" />
          <path d={star4Fat(cx + r * 0.32, cy + r * 0.36, r * 0.25)} fill="#fff" />
        </>
      ) : (
        <>
          <ellipse cx={cx - r * 0.33} cy={cy - r * 0.36} rx={r * 0.36} ry={r * 0.3} fill="#fff" transform={`rotate(-25 ${cx - r * 0.33} ${cy - r * 0.36})`} />
          <circle cx={cx + r * 0.34} cy={cy + r * 0.3} r={r * 0.15} fill="#fff" opacity=".9" />
        </>
      )}
    </g>
  )
}

/** Soft green eyebrows that lift now and then. */
function Brows({ d, worried }: { d: string; worried?: boolean }) {
  return <path className={`mascot-brow ${worried ? 'is-worried' : ''}`} d={d} stroke="#3D7E1E" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity=".85" />
}

/** An open smile: dark mouth with a hint of teeth and a gradient tongue. */
function OpenMouth({ d, tongue, teeth }: { d: string; tongue: string; teeth?: string }) {
  const ids = useContext(FaceIds)
  return (
    <g>
      <path d={d} fill={INK} />
      {teeth && <path d={teeth} fill="#fff" opacity=".95" />}
      <path d={tongue} fill={ids.tongue ? `url(#${ids.tongue})` : '#FF7E8E'} />
    </g>
  )
}

function HeartEyes({ s = 1.35 }: { s?: number }) {
  return (
    <>
      <path className="heart-eye" d={heart(EYE_L.x, EYE_L.y, s)} fill="#FF4F6D" stroke="#D63452" strokeWidth="2" strokeLinejoin="round" />
      <path className="heart-eye" d={heart(EYE_R.x, EYE_R.y, s)} fill="#FF4F6D" stroke="#D63452" strokeWidth="2" strokeLinejoin="round" />
      <ellipse cx={EYE_L.x - 7} cy={EYE_L.y - 8} rx="3.5" ry="2.5" fill="#fff" opacity="0.85" transform={`rotate(-30 ${EYE_L.x - 7} ${EYE_L.y - 8})`} />
      <ellipse cx={EYE_R.x - 7} cy={EYE_R.y - 8} rx="3.5" ry="2.5" fill="#fff" opacity="0.85" transform={`rotate(-30 ${EYE_R.x - 7} ${EYE_R.y - 8})`} />
    </>
  )
}

const stroke = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const

function Cheeks({ strong }: { strong?: boolean }) {
  const { cheek } = useContext(FaceIds)
  const fill = cheek ? `url(#${cheek})` : '#FF8FA0'
  return (
    <g className="mascot-cheeks" opacity={strong ? 1 : 0.7}>
      <ellipse cx="54" cy="118" rx="13" ry="8" fill={fill} />
      <ellipse cx="138" cy="116" rx="13" ry="8" fill={fill} />
    </g>
  )
}

/** Faces for the live reactions on the log in and create account screens. */
function ReactiveFace({ expr, love, look }: { expr: Exclude<Expression, 'idle'>; love: boolean; look: number }) {
  // Eyes drift left→right with the text being typed, and look down toward the form.
  const gaze = { transform: `translate(${(-6 + 12 * Math.min(1, Math.max(0, look))).toFixed(1)}px, 4px)` }

  switch (expr) {
    case 'cool':
      return (
        <g>
          {/* sunglasses, with a glint that sweeps across now and then */}
          <path {...stroke} strokeWidth={3.5} d="M54 89 L34 84 M136 87 L154 82 M90 90 Q95 86 100 89" />
          <path d="M54 85 H90 Q93 85 92 89 L89 101 Q87 108 80 108 H64 Q57 108 55 101 L52 89 Q52 85 54 85 Z" fill={INK} />
          <path d="M100 83 H136 Q139 83 138 87 L135 99 Q133 106 126 106 H110 Q103 106 101 99 L98 87 Q98 83 100 83 Z" fill={INK} />
          <path className="glint" d="M60 100 L70 88 M66 102 L74 92 M106 98 L116 86 M112 100 L120 90" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
          <Cheeks />
          <path d="M72 116 Q96 122 122 112 Q118 142 97 142 Q76 141 72 116 Z" fill={INK} />
          <path d="M76 117.5 Q96 123 119 114 L117.5 120.5 Q96 128 77.5 123.5 Z" fill="#fff" />
          <path d="M84 135 Q97 127 110 134 Q104 142 97 142 Q89 141 84 135 Z" fill="#FF7E8E" />
        </g>
      )
    case 'surprised':
      return (
        <g>
          <Brows d="M60 72 Q72 62 84 68 M106 66 Q118 60 130 68" />
          <g className="mascot-look" style={{ transform: 'translate(0px, -1px)' }}><RoundEyes r={12} /></g>
          <Cheeks />
          <g className="gasp">
            <ellipse cx="96" cy="128" rx="9" ry="12" fill={INK} />
            <ellipse cx="96" cy="135" rx="5.5" ry="3.5" fill="#FF7E8E" />
          </g>
        </g>
      )
    case 'watching':
      return (
        <g>
          <Brows d="M60 80 Q72 74 84 78 M106 76 Q118 72 130 78" />
          <g className="mascot-look" style={gaze}>{love ? <HeartEyes s={1.2} /> : <RoundEyes r={11} />}</g>
          <Cheeks />
          <path {...stroke} d="M84 122 Q96 132 108 121" />
        </g>
      )
    case 'shy':
      return (
        <g>
          <path {...stroke} strokeWidth={5.5} d="M62 88 L77 95 L62 102 M128 86 L113 93 L128 100" />
          <Cheeks strong />
          <path {...stroke} strokeWidth={4} d="M84 126 q4 -4 8 0 t8 0 t8 0" />
        </g>
      )
    case 'peek':
      return (
        <g>
          <g className="mascot-look" style={{ transform: 'translate(0px, 5px)' }}><RoundEyes r={10} /></g>
          <Cheeks strong />
          <ellipse cx="96" cy="128" rx="6" ry="7" fill={INK} />
        </g>
      )
    case 'worried':
      return (
        <g>
          <Brows worried d="M60 80 L84 74 M106 72 L130 78" />
          <g className="mascot-look" style={gaze}><RoundEyes r={9} /></g>
          <path {...stroke} strokeWidth={4} d="M80 128 q4 -5 8 0 t8 0 t8 0 t8 0" />
          <path className="sweat" d="M146 58 Q154 72 146 78 Q138 72 146 58 Z" fill="#9AD8F6" stroke="#4BA3D6" strokeWidth="1.8" />
        </g>
      )
    case 'happy':
      return (
        <g>
          <Brows d="M60 78 Q72 70 84 76 M106 74 Q118 68 130 74" />
          {love ? <HeartEyes s={1.55} /> : <path {...stroke} strokeWidth={5.5} d="M62 98 Q74 84 86 98 M104 96 Q116 82 128 96" />}
          <Cheeks strong />
          <OpenMouth d="M74 116 Q96 120 118 114 Q114 142 96 142 Q78 141 74 116 Z" tongue="M84 135 Q96 126 108 134 Q102 142 96 142 Q89 141 84 135 Z" teeth="M77 117.5 Q96 121 115.5 115.8 L114.5 121 Q96 126 78.5 122.5 Z" />
        </g>
      )
    case 'sad':
      return (
        <g>
          {/* inner ends raised = sad (inner ends lowered would read as angry) */}
          <path {...stroke} strokeWidth={4} d="M60 84 Q72 82 84 74 M106 72 Q118 80 130 82" />
          <RoundEyes r={10} />
          <path className="tear" d="M66 108 Q71 118 66 122 Q61 118 66 108 Z" fill="#9AD8F6" stroke="#4BA3D6" strokeWidth="1.5" />
          <path {...stroke} d="M80 136 Q96 122 112 136" />
        </g>
      )
    case 'cheer':
      return (
        <g>
          {love ? (
            <HeartEyes s={1.7} />
          ) : (
            <>
              <path d={star4Fat(EYE_L.x, EYE_L.y, 14)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="2" strokeLinejoin="round" />
              <path d={star4Fat(EYE_R.x, EYE_R.y, 14)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="2" strokeLinejoin="round" />
            </>
          )}
          <Cheeks strong />
          <OpenMouth d="M68 116 Q96 112 126 110 Q124 148 98 150 Q72 150 68 116 Z" tongue="M82 142 Q97 130 114 140 Q106 150 97 150 Q88 149 82 142 Z" teeth="M72 117.5 Q96 114 123 112 L122 119 Q96 122 73.5 123.5 Z" />
        </g>
      )
  }
}

export function ProfileCard({ x, y, rotate = -12, scale = 1 }: { x: number; y: number; rotate?: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x="-30" y="-40" width="68" height="86" rx="12" fill="#9DB4E6" />
      <rect x="-36" y="-46" width="68" height="86" rx="12" fill="#DCE7FA" stroke="#A4BAE8" strokeWidth="3" />
      <rect x="-27" y="-37" width="50" height="68" rx="7" fill="#F2F6FE" stroke="#C3D3F2" strokeWidth="2" />
      <circle cx="-2" cy="-10" r="8" fill="#7393D6" />
      <path d="M-15 14 Q-15 1 -2 1 Q11 1 11 14 Z" fill="#7393D6" />
    </g>
  )
}

const SMILE_CARD_MOUTH = {
  smile: 'M-11 -4 Q-1 8 9 -4',
  grin: 'M-13 -6 Q-1 14 11 -6',
  flat: 'M-10 0 Q-1 0 8 0',
  frown: 'M-11 4 Q-1 -7 9 4',
}

export function SmileCard({ x, y, rotate = 10, scale = 1, mouth = 'smile' }: { x: number; y: number; rotate?: number; scale?: number; mouth?: keyof typeof SMILE_CARD_MOUTH }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <rect x="-30" y="-40" width="68" height="86" rx="12" fill="#E3A23A" />
      <rect x="-35" y="-45" width="68" height="86" rx="12" fill="#FFD66B" stroke="#E9A83A" strokeWidth="3" />
      <rect x="-26" y="-36" width="50" height="68" rx="7" fill="#FFE48F" stroke="#F3BE52" strokeWidth="2" />
      <path className="card-mouth" d={SMILE_CARD_MOUTH[mouth]} style={{ d: `path("${SMILE_CARD_MOUTH[mouth]}")` } as CSSProperties} stroke="#D08A1C" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </g>
  )
}

/** Little hearts or stars that float up from the mascot's head. */
function Burst({ kind, cx, cy }: { kind: 'hearts' | 'stars'; cx: number; cy: number }) {
  const spots = [
    { dx: -26, dy: 6, s: 0.55, d: 0, drift: -14 },
    { dx: 24, dy: 2, s: 0.65, d: 0.08, drift: 16 },
    { dx: -8, dy: -6, s: 0.5, d: 0.16, drift: -4 },
    { dx: 10, dy: 10, s: 0.45, d: 0.24, drift: 8 },
  ]
  return (
    <g className="burst">
      {spots.map((p, i) => (
        <path
          key={i}
          className="burst__p"
          style={{ animationDelay: `${p.d}s`, ['--drift' as string]: `${p.drift}px` }}
          d={kind === 'hearts' ? heart(cx + p.dx, cy + p.dy, p.s) : star4Fat(cx + p.dx, cy + p.dy, 9 * p.s + 3)}
          fill={kind === 'hearts' ? '#FF4F6D' : '#FFC72C'}
          stroke={kind === 'hearts' ? '#D63452' : '#EE9B16'}
          strokeWidth="1.2"
        />
      ))}
    </g>
  )
}

type HeroReaction = {
  expression?: Expression
  look?: number
  /** Changes on every new submit reaction so the same reaction can replay. */
  pulse?: number
}

export function SignupHero({ expression = 'idle', look = 0.5, pulse = 0 }: HeroReaction) {
  const mouth = expression === 'worried' ? 'flat' : expression === 'sad' ? 'frown' : expression === 'happy' || expression === 'cheer' ? 'grin' : 'smile'
  return (
    <svg className="hero-art hero--auth" viewBox="0 0 310 136" role="img" aria-label="Sprout the mascot with heart eyes, between a profile card and a smiley card">
      <circle cx="44" cy="24" r="3.5" fill="#C9B6F3" />
      <circle cx="266" cy="38" r="5" fill="#C9B6F3" />
      <circle cx="74" cy="96" r="3" fill="#C9B6F3" />
      <circle cx="288" cy="120" r="4.5" fill="#C9B6F3" />
      <Sparkle x={40} y={62} r={9} delay={0} />
      <Sparkle x={24} y={124} r={6} delay={0.9} />
      <ellipse className="hero-shadow" cx="158" cy="108" rx="64" ry="6" fill="#DCCFF7" />
      <ProfileCard x={102} y={70} rotate={-12} scale={0.86} />
      <g className={`smile-card smile-card--${mouth}`}>
        <SmileCard x={214} y={80} rotate={10} scale={0.72} mouth={mouth} />
      </g>
      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="love" x={110} y={8} width={96} expression={expression} look={look} />
      </g>
      <path className="twinkle" style={{ transformOrigin: '128px 20px' }} d={star4Fat(128, 20, 11)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.6" strokeLinejoin="round" />
      {(expression === 'happy' || expression === 'cheer') && <Burst key={`burst-${expression}-${pulse}`} kind="hearts" cx={158} cy={22} />}
    </svg>
  )
}

/**
 * Welcome illustration. The mascot pops in, then hops, blinks and waves its cards.
 * Tapping it makes it jump and spin.
 */
export function WelcomeHero() {
  const [jumping, setJumping] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const jump = () => {
    if (jumping) return
    setJumping(true)
    timer.current = window.setTimeout(() => setJumping(false), 900)
  }

  return (
    <svg className={`hero-art hero--lively ${jumping ? 'is-jumping' : ''}`} viewBox="0 0 340 300" role="img" aria-label="Sprout the mascot hopping happily, holding a sun card and a star card">
      <circle className="hero-halo" cx="172" cy="152" r="118" fill="#EFE8FD" />
      <Sparkle x={40} y={62} r={10} delay={0} />
      <Sparkle x={290} y={78} r={9} delay={0.6} />
      <Sparkle x={24} y={176} r={6} delay={1.2} />
      <ellipse className="hero-shadow" cx="184" cy="264" rx="70" ry="8" fill="#E5DCF9" />
      <g className="enter-pop">
        <g className="mascot-tap" onClick={jump}>
          <Mascot mood="excited" x={74} y={44} width={210} />
        </g>
      </g>
      <g className="card-float card-float--sun">
        <SunCard x={268} y={150} rotate={14} />
      </g>
      <g className="card-float card-float--star">
        <StarCard x={74} y={238} rotate={-16} />
      </g>
    </svg>
  )
}

const LOGIN_BUBBLE: Record<Expression, string> = {
  idle: 'LET\u2019S PLAY!',
  watching: 'HI, FRIEND!',
  shy: 'NO PEEKING!',
  peek: 'JUST A PEEK!',
  worried: 'HMM\u2026',
  happy: 'NICE!',
  sad: 'OOPS! TRY AGAIN',
  cheer: 'YAY! HI AGAIN!',
  surprised: 'WOW!',
  cool: 'LET\u2019S GO!',
}

/** Where the star card sits: resting beside the mascot, over its eyes, or lowered to peek over. */
const LOGIN_CARD = {
  rest: 'translate(100px, 74px) rotate(-12deg) scale(.82)',
  cover: 'translate(153px, 52px) rotate(-4deg) scale(.8)',
  peek: 'translate(150px, 94px) rotate(-7deg) scale(.8)',
}

export function LoginHero({ expression = 'idle', look = 0.5, pulse = 0 }: HeroReaction) {
  const covering = expression === 'shy' || expression === 'peek'
  const card = expression === 'shy' ? LOGIN_CARD.cover : expression === 'peek' ? LOGIN_CARD.peek : LOGIN_CARD.rest
  return (
    <svg className={`hero-art hero--auth ${covering ? 'is-covering' : ''}`} viewBox="0 0 310 136" role="img" aria-label="Sprout the mascot winking next to a card">
      <Sparkle x={70} y={58} r={8} delay={0} />
      <Sparkle x={236} y={96} r={6} delay={0.8} />
      <ellipse className="hero-shadow" cx="154" cy="104" rx="64" ry="6" fill="#DCCFF7" />
      {/* the card rests behind the mascot; a twin in front of it moves up to cover its eyes */}
      <g className="cover-card cover-card--back" style={{ transform: LOGIN_CARD.rest }}>
        <StarCard x={0} y={0} rotate={0} />
      </g>
      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="wink" x={108} y={4} width={96} expression={expression} look={look} />
      </g>
      <g className="cover-card cover-card--front" style={{ transform: card }}>
        <StarCard x={0} y={0} rotate={0} />
      </g>
      <SpeechBubble x={180} y={14} rotate={-5} scale={0.86} text={LOGIN_BUBBLE[expression]} />
      {expression === 'cheer' && <Burst key={`burst-${pulse}`} kind="stars" cx={153} cy={20} />}
    </svg>
  )
}

type EnvelopeProps = {
  /** "send": waiting to be sent (Forgot password). "receive": arrives and opens (Check your email). */
  mode: 'send' | 'receive'
  /** Plays the send-off: card drops in, flap closes, envelope flies away. */
  sending?: boolean
  /** How many code dots are filled (receive mode follows the digits typed). */
  filled?: number
  complete?: boolean
  error?: boolean
  /** Change to replay the arrival (e.g. after "Resend code"). */
  delivery?: number
  /** Shows a green check badge (code verified). */
  verified?: boolean
}

/** Envelope with a code card, animated to match each forgot-password step. */
export function EnvelopeHero({ mode, sending, filled = 6, complete, error, delivery = 0, verified }: EnvelopeProps) {
  const clip = `env-clip-${useId().replace(/:/g, '')}`
  const state = [`env--${mode}`, sending && 'is-sending', complete && 'is-complete', error && 'is-error', verified && 'is-verified'].filter(Boolean).join(' ')
  const label = verified ? 'An envelope with a green check: your code is verified' : mode === 'send' ? 'An envelope ready to send a reset code' : 'An envelope that arrived with your reset code'

  return (
    <svg className="hero-art hero--envelope" viewBox="0 0 310 136" role="img" aria-label={label}>
      <defs>
        {/* keeps the card from poking out of the envelope's bottom while it is tucked inside */}
        <clipPath id={clip}>
          <rect x="60" y="-60" width="190" height="177" />
        </clipPath>
      </defs>
      <ellipse cx="152" cy="74" rx="74" ry="48" fill="#E6DCFA" />
      <Sparkle x={58} y={62} r={8} delay={0} />
      <Sparkle x={236} y={104} r={5} delay={0.8} />

      <g key={delivery} className={`env ${state}`}>
        <ellipse className="env-shadow" cx="152" cy="122" rx="74" ry="6" fill="#DCCFF7" />
        <g className="env-body">
          {/* envelope back and open flap (behind the card) */}
          <rect x="98" y="60" width="108" height="58" rx="8" fill="#BFD2F3" stroke="#9DB7EA" strokeWidth="2.5" />
          <path className="env-flap-back" d="M99 62 L152 32 L205 62 Z" fill="#CCDBF6" stroke="#9DB7EA" strokeWidth="2.5" strokeLinejoin="round" />

          {/* code card */}
          <g clipPath={`url(#${clip})`}>
            <g className="env-letter">
              <g className="env-letter-react">
                <g transform="rotate(-6 152 60)">
                  <rect x="120" y="18" width="64" height="72" rx="8" fill="#fff" stroke="#B49BF0" strokeWidth="2.5" />
                  <rect className="env-pill" x="127" y="34" width="50" height="16" rx="8" strokeWidth="1.5" />
                  {Array.from({ length: 6 }, (_, i) => (
                    <circle key={i} className={`env-dot ${i < filled ? 'is-on' : ''}`} cx={133 + i * 6.8} cy={42} r={1.9} />
                  ))}
                  <rect x="133" y="58" width="38" height="3.5" rx="1.75" fill="#E6DEF9" />
                  <rect x="139" y="66" width="26" height="3.5" rx="1.75" fill="#E6DEF9" />
                </g>
              </g>
            </g>
          </g>

          {/* front pocket and closed flap */}
          <path d="M98 68 L152 100 L206 68 L206 110 Q206 118 198 118 L106 118 Q98 118 98 110 Z" fill="#DCE8FB" stroke="#9DB7EA" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M101 116 L140 92 M203 116 L164 92" stroke="#B3C8EE" strokeWidth="2" strokeLinecap="round" />
          <path className="env-flap-front" d="M99 62 L152 96 L205 62 Z" fill="#E8F0FD" stroke="#9DB7EA" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
        {verified && (
          <g className="env-badge">
            <circle className="env-badge__ring" cx="200" cy="100" r="17" fill="none" stroke="#8CD25A" strokeWidth="3" />
            <circle cx="200" cy="103" r="17" fill="#4E9E2E" />
            <circle cx="200" cy="100" r="17" fill="#7ACB3E" stroke="#4E9E2E" strokeWidth="2" />
            <path className="env-badge__tick" d="M192 100.5 L198 106.5 L209 94" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
          </g>
        )}
      </g>

      <path className="twinkle" style={{ transformOrigin: '210px 30px' }} d={star4Fat(210, 30, 11)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

type LockProps = {
  /** Dots filled on the password card (0–6). */
  filled?: number
  /** Shackle closed: the new password is valid and confirmed. */
  locked?: boolean
  /** Shake: the passwords don't match. */
  error?: boolean
  /** Celebrate: the new password was saved. */
  done?: boolean
}

/** Password card and padlock (Set new password). The lock closes once both passwords match. */
export function LockHero({ filled = 0, locked, error, done }: LockProps) {
  const state = [locked && 'is-locked', error && 'is-error', done && 'is-done'].filter(Boolean).join(' ')
  return (
    <svg className={`hero-art hero--lock ${state}`} viewBox="0 0 310 136" role="img" aria-label={locked ? 'A padlock, locked: your new password is set' : 'A password card and an open padlock'}>
      <ellipse cx="155" cy="72" rx="80" ry="46" fill="#E6DCFA" />
      <Sparkle x={64} y={52} r={9} delay={0} />
      <Sparkle x={262} y={62} r={5} delay={0.6} />
      <Sparkle x={248} y={112} r={7} delay={1.1} />
      <path className="twinkle" style={{ transformOrigin: '244px 32px' }} d={star4Fat(244, 32, 12)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse className="lock-shadow" cx="160" cy="116" rx="74" ry="6" fill="#DCCFF7" />

      {/* password card */}
      <g className="pw-card">
        <g transform="rotate(-6 140 78)">
          <rect x="94" y="56" width="96" height="50" rx="10" fill="#A98BEB" />
          <rect x="90" y="51" width="96" height="50" rx="10" fill="#F4EEFE" stroke="#B49BF0" strokeWidth="2.5" />
          <rect x="100" y="64" width="76" height="20" rx="10" fill="#fff" stroke="#C9B6F3" strokeWidth="1.8" />
          {Array.from({ length: 6 }, (_, i) => (
            <circle key={i} className={`pw-dot ${i < filled ? 'is-on' : ''}`} cx={111 + i * 11} cy={74} r={2.8} />
          ))}
          <rect x="100" y="90" width="40" height="3.5" rx="1.75" fill="#E2D8F8" />
        </g>
      </g>

      {/* padlock */}
      <g className="lock">
        <path className="lock__shackle" d="M196 66 V52 a13 13 0 0 1 26 0 V66" fill="none" stroke="#C99A3A" strokeWidth="7" strokeLinecap="round" />
        <rect x="188" y="64" width="44" height="40" rx="9" fill="#E3A23A" transform="translate(2 3)" />
        <rect className="lock__body" x="188" y="64" width="44" height="40" rx="9" fill="#FFC94D" stroke="#E09A1E" strokeWidth="2.5" />
        <rect x="194" y="69" width="32" height="4" rx="2" fill="#FFE08C" />
        <circle cx="210" cy="82" r="5" fill="#8A5A12" />
        <path d="M207.6 84 L206.6 93 H213.4 L212.4 84 Z" fill="#8A5A12" />
      </g>
    </svg>
  )
}

type AgeProps = HeroReaction & {
  /** The age typed so far; the card shows it (or "123" while empty). */
  value?: string
  /** The typed age is outside the allowed range. */
  bad?: boolean
}

/** "How old are you?": Sprout holds a number card that shows the age as it's typed. */
export function AgeHero({ expression = 'surprised', look = 0.5, pulse = 0, value = '', bad }: AgeProps) {
  const shown = value || '123'
  const mark = expression === 'sad' || expression === 'cheer' ? null : expression === 'watching' || expression === 'worried' ? '?' : '!'
  const state = [bad && 'is-bad', expression === 'cheer' && 'is-done', !value && 'is-empty'].filter(Boolean).join(' ')
  return (
    <svg className={`hero-art hero--auth hero--age ${state}`} viewBox="0 0 310 136" role="img" aria-label={value ? `Sprout the mascot holding a card that says ${value}` : 'Sprout the mascot looking surprised, holding a number card'}>
      <circle className="age-halo" cx="150" cy="64" r="50" fill="#E6DCFA" />
      <Sparkle x={42} y={44} r={10} delay={0} />
      <Sparkle x={274} y={66} r={6} delay={0.7} />
      <Sparkle x={240} y={116} r={8} delay={1.3} />
      <path className="twinkle" style={{ transformOrigin: '240px 26px' }} d={star4Fat(240, 26, 14)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.6" strokeLinejoin="round" />
      <ellipse className="hero-shadow" cx="152" cy="107" rx="48" ry="6" fill="#D4C4F5" />

      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="excited" x={102} y={1} width={100} expression={expression} look={look} />
      </g>

      {mark && (
        <g key={mark} className={`age-mark age-mark--${mark === '!' ? 'bang' : 'ask'}`}>
          <text x="190" y="36" transform="rotate(14 190 26)">{mark}</text>
        </g>
      )}

      {/* the number card, held at the mascot's side */}
      <g transform="translate(212 72)">
        <g className="num-card">
          <g transform="rotate(-14)">
            <rect x="-24" y="-24" width="52" height="52" rx="10" fill="#E3A23A" />
            <rect x="-27" y="-28" width="52" height="52" rx="10" fill="#FFE08C" stroke="#E8A93A" strokeWidth="2.5" />
            <rect x="-21" y="-23" width="40" height="5" rx="2.5" fill="#FFF0BF" />
            <g key={shown} className="num-card__face">
              <text x="-1" y={shown.length > 2 ? 4 : 6} textAnchor="middle" fontSize={shown.length > 2 ? 18 : 23}>{shown}</text>
            </g>
          </g>
        </g>
      </g>

      {expression === 'cheer' && <Burst key={`burst-${pulse}`} kind="stars" cx={150} cy={16} />}
    </svg>
  )
}

type InterestsProps = HeroReaction & {
  /** The category picked most recently; the purple card shows its icon. */
  last?: CategoryId
  count?: number
  /** Tapped a fourth category: the cards wobble. */
  nope?: boolean
}

/** "What do you enjoy?": Sprout holds up the latest pick and a check card. */
export function InterestsHero({ expression = 'watching', look = 0.5, pulse = 0, last, count = 0, nope }: InterestsProps) {
  const state = [nope && 'is-nope', count > 0 && 'has-picks'].filter(Boolean).join(' ')
  return (
    <svg className={`hero-art hero--auth hero--interests ${state}`} viewBox="0 0 310 136" role="img" aria-label={`Sprout the mascot holding two cards; ${count} of 3 categories picked`}>
      <ellipse className="age-halo" cx="155" cy="70" rx="86" ry="48" fill="#E6DCFA" />
      <Sparkle x={52} y={40} r={9} delay={0} />
      <Sparkle x={66} y={104} r={6} delay={0.8} />
      <Sparkle x={258} y={104} r={8} delay={1.3} />
      <path className="twinkle" style={{ transformOrigin: '128px 22px' }} d={star4Fat(128, 22, 9)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.4" strokeLinejoin="round" />
      <path className="twinkle" style={{ transformOrigin: '236px 34px', animationDelay: '.9s' }} d={star4Fat(236, 34, 11)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse className="hero-shadow" cx="154" cy="108" rx="48" ry="6" fill="#D4C4F5" />

      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="excited" x={106} y={3} width={96} expression={expression} look={look} />
      </g>

      {/* left: the latest pick */}
      <g transform="translate(100 72)">
        <g className="held-card held-card--l">
          <g transform="rotate(-14)">
            <rect x="-21" y="-20" width="46" height="46" rx="10" fill="#B49BF0" />
            <rect x="-24" y="-24" width="46" height="46" rx="10" fill="#F6F1FF" stroke="#A98BEB" strokeWidth="2.4" />
            <g key={last ?? 'none'} className="held-card__face">
              {last ? (
                <CategoryIcon id={last} size={26} x={-14} y={-14} />
              ) : (
                <path d={star4Fat(-1, -1, 11)} fill="#9B7BE8" stroke="#7B5BD6" strokeWidth="1.4" strokeLinejoin="round" />
              )}
            </g>
          </g>
        </g>
      </g>

      {/* right: the check card, which turns green once something is picked */}
      <g transform="translate(210 72)">
        <g className="held-card held-card--r">
          <g transform="rotate(12)">
            <rect x="-21" y="-20" width="46" height="46" rx="10" fill="#A9D46A" />
            <rect x="-24" y="-24" width="46" height="46" rx="10" fill="#E8F7CB" stroke="#9ACB4E" strokeWidth="2.4" />
            <g key={count} className="held-card__face">
              <circle className="held-check" cx="-1" cy="-1" r="11" />
              <path d="M-6 -1 l3.6 3.6 L4 -5" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        </g>
      </g>

      {expression === 'cheer' && <Burst key={`burst-${pulse}`} kind="stars" cx={154} cy={14} />}
    </svg>
  )
}

/** Home "Break time" card: Sprout in sunglasses between a star card and a sun card. */
export function BreakHero({ expression = 'cool', pulse = 0, drawing }: HeroReaction & { drawing?: boolean }) {
  return (
    <svg className={`hero-art hero--auth hero--break ${drawing ? 'is-drawing' : ''}`} viewBox="0 0 180 140" role="img" aria-label="Sprout the mascot in sunglasses, holding a star card and a sun card">
      <Sparkle x={8} y={58} r={7} delay={0} />
      <Sparkle x={16} y={92} r={5} delay={0.7} />
      <Sparkle x={168} y={112} r={6} delay={1.2} />
      <path className="twinkle" style={{ transformOrigin: '170px 34px', animationDelay: '.4s' }} d={star4Fat(170, 34, 9)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse className="hero-shadow" cx="90" cy="118" rx="54" ry="7" fill="#DCCFF7" />
      <g className="break-card break-card--star">
        <StarCard x={40} y={68} rotate={-14} scale={0.6} />
      </g>
      <g className="break-card break-card--sun">
        <SunCard x={142} y={66} rotate={14} scale={0.6} />
      </g>
      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="excited" x={41} y={8} width={98} expression={expression} />
      </g>
      {expression === 'cheer' && <Burst key={`burst-${pulse}`} kind="stars" cx={90} cy={14} />}
    </svg>
  )
}

/** Chest colours for each rarity. */
export const CHEST_COLORS = {
  common: { body: '#C8824A', dark: '#83491F', lid: '#D99459', band: '#F2C14E', bandDark: '#C98A1E' },
  rare: { body: '#4A95DE', dark: '#245F9E', lid: '#62A8EC', band: '#F7C948', bandDark: '#C98A1E' },
  epic: { body: '#8A60DE', dark: '#5233A8', lid: '#9C76EA', band: '#F7C948', bandDark: '#C98A1E' },
  legendary: { body: '#E4574B', dark: '#97261F', lid: '#F06D5F', band: '#FFD45C', bandDark: '#C98A1E' },
} as const

export type ChestTier = Rarity

/** Treasure chest for a quest reward. The lid swings open and coins pop out when opened. */
export function Chest({ tier, open }: { tier: ChestTier; open?: boolean }) {
  const c = CHEST_COLORS[tier]
  return (
    <svg className={`chest ${open ? 'is-open' : ''}`} width="44" height="40" viewBox="0 0 44 40" overflow="visible" aria-hidden="true">
      {open && <ellipse className="chest__glow" cx="22" cy="18" rx="15" ry="5" fill="#FFE27A" />}
      {open &&
        [-9, 0, 9].map((dx, i) => (
          <circle key={i} className="chest__coin" style={{ animationDelay: `${i * 0.07}s`, ['--dx' as string]: `${dx}px` }} cx="22" cy="18" r="4" fill="#FFC72C" stroke="#D9921A" strokeWidth="1.5" />
        ))}
      <rect x="4" y="18" width="36" height="18" rx="3.5" fill={c.body} stroke={c.dark} strokeWidth="2" />
      <rect x="11" y="18" width="4" height="18" fill={c.band} />
      <rect x="29" y="18" width="4" height="18" fill={c.band} />
      <g className="chest__lid">
        <path d="M4 19 V13 Q4 5 12 5 H32 Q40 5 40 13 V19 Z" fill={c.lid} stroke={c.dark} strokeWidth="2" strokeLinejoin="round" />
        <rect x="11" y="5.5" width="4" height="13" fill={c.band} />
        <rect x="29" y="5.5" width="4" height="13" fill={c.band} />
        <path d="M8 10 Q10 7.5 14 7.5" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round" fill="none" />
      </g>
      <circle cx="22" cy="19" r="5" fill="#FFD45C" stroke="#D9921A" strokeWidth="1.6" />
      <path d="M22 17.5 v3" stroke="#9A5E12" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

/** A golden seed (the reward that bursts out of an opened chest). */
export function GoldSeed({ x, y, size = 40, rotate = 0, className }: { x: number; y: number; size?: number; rotate?: number; className?: string }) {
  return (
    <g className={className}>
      <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${size / 24}) translate(-12 -12)`}>
        <path d={SEED.outline} fill="#E2A43A" transform="translate(1 1.2)" />
        <path d={SEED.outline} fill="#F9CF62" stroke="#C4892B" strokeWidth="1.6" strokeLinejoin="round" />
        <path d={SEED.shine} fill="none" stroke="#FFEDB8" strokeWidth="1.4" strokeLinecap="round" />
        <path d={SEED.vein} fill="none" stroke="#C4892B" strokeWidth="1.4" strokeLinecap="round" />
      </g>
    </g>
  )
}

/** The big chest on the Seed Chest screen. `open` swings the lid up so the seeds can burst out. */
export function BigChest({ rarity, open, shadow = true }: { rarity: Rarity; open?: boolean; shadow?: boolean }) {
  const c = CHEST_COLORS[rarity]
  const id = useId().replace(/:/g, '')
  const hex = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${(100 + Math.cos(a) * 20).toFixed(1)},${(98 + Math.sin(a) * 20).toFixed(1)}`
  }).join(' ')
  return (
    <svg className={`big-chest ${open ? 'is-open' : ''}`} viewBox="0 0 200 180" overflow="visible" aria-hidden="true">
      <defs>
        <clipPath id={`lid-${id}`}>
          <path d="M36 92 V66 C36 40 54 30 80 30 H120 C146 30 164 40 164 66 V92 Z" />
        </clipPath>
        <linearGradient id={`bodyg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c.lid} />
          <stop offset="1" stopColor={c.body} />
        </linearGradient>
        <linearGradient id={`lidg-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`band-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFE08A" />
          <stop offset=".5" stopColor={c.band} />
          <stop offset="1" stopColor={c.bandDark} stopOpacity=".9" />
        </linearGradient>
        <linearGradient id={`rim-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFE68F" />
          <stop offset="1" stopColor={c.band} />
        </linearGradient>
        <radialGradient id={`glow-${id}`}>
          <stop offset="0" stopColor="#FFF6C8" />
          <stop offset=".6" stopColor="#FFD45C" stopOpacity=".7" />
          <stop offset="1" stopColor="#FFD45C" stopOpacity="0" />
        </radialGradient>
      </defs>
      {shadow && <ellipse cx="100" cy="160" rx="62" ry="8" fill="#000" opacity=".14" />}

      {open && <ellipse className="big-chest__glow" cx="100" cy="84" rx="80" ry="44" fill={`url(#glow-${id})`} />}
      {/* inside of the chest, seen once the lid is up */}
      {open && <path d="M38 88 Q100 66 162 88 V96 H38 Z" fill={c.dark} />}

      {/* body */}
      <rect x="36" y="90" width="128" height="62" rx="18" fill={`url(#bodyg-${id})`} stroke={c.dark} strokeWidth="3" />
      <path d="M50 143 H150" stroke="#000" strokeOpacity=".08" strokeWidth="7" strokeLinecap="round" />
      <rect x="55" y="94" width="16" height="56" rx="3" fill={`url(#band-${id})`} stroke={c.bandDark} strokeWidth="2" />
      <rect x="129" y="94" width="16" height="56" rx="3" fill={`url(#band-${id})`} stroke={c.bandDark} strokeWidth="2" />

      {/* lid: hinged at the back, swings up when opened */}
      <g className="big-chest__lid">
        <path d="M36 92 V66 C36 40 54 30 80 30 H120 C146 30 164 40 164 66 V92 Z" fill={c.lid} />
        <g clipPath={`url(#lid-${id})`}>
          <rect x="55" y="26" width="16" height="70" rx="3" fill={`url(#band-${id})`} stroke={c.bandDark} strokeWidth="2" />
          <rect x="129" y="26" width="16" height="70" rx="3" fill={`url(#band-${id})`} stroke={c.bandDark} strokeWidth="2" />
          <path d="M36 30 H164 V92 H36 Z" fill={`url(#lidg-${id})`} />
        </g>
        <path d="M36 92 V66 C36 40 54 30 80 30 H120 C146 30 164 40 164 66 V92 Z" fill="none" stroke={c.dark} strokeWidth="3" strokeLinejoin="round" />
        <path d="M48 66 Q50 47 70 42" stroke="#fff" strokeOpacity=".55" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>

      {/* rim and seed emblem */}
      <rect x="31" y="84" width="138" height="14" rx="7" fill={`url(#rim-${id})`} stroke={c.bandDark} strokeWidth="2.2" />
      <path d="M40 87.5 H160" stroke="#fff" strokeOpacity=".45" strokeWidth="2" strokeLinecap="round" />
      <g className="big-chest__emblem">
        <polygon points={hex} fill="#FFE18A" stroke={c.bandDark} strokeWidth="2.6" strokeLinejoin="round" />
        <polygon points={hex} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.4" strokeLinejoin="round" transform="translate(100 98) scale(.78) translate(-100 -98)" />
        <g transform="translate(88.6 86.6) scale(.95)">
          <path d={SEED.outline} fill="#F9CF62" stroke="#B9750E" strokeWidth="1.8" strokeLinejoin="round" />
          <path d={SEED.vein} fill="none" stroke="#B9750E" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}

/** "Set up Sprout": Sprout holds a location card and a weather card that light up as they're switched on. */
export function SetupHero({ expression = 'idle', pulse = 0, location, weather, time }: HeroReaction & { location?: boolean; weather?: boolean; time?: boolean }) {
  const state = [location && 'has-location', weather && 'has-weather', time && 'has-time'].filter(Boolean).join(' ')
  return (
    <svg className={`hero-art hero--auth hero--setup ${state}`} viewBox="0 0 310 136" role="img" aria-label="Sprout the mascot holding a location card and a weather card">
      <ellipse cx="155" cy="72" rx="92" ry="50" fill="#E6DCFA" />
      <Sparkle x={52} y={46} r={10} delay={0} />
      <Sparkle x={70} y={104} r={6} delay={0.8} />
      <Sparkle x={262} y={104} r={7} delay={1.3} />
      <path className="twinkle" style={{ transformOrigin: '256px 34px', animationDelay: '.4s' }} d={star4Fat(256, 34, 11)} fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.4" strokeLinejoin="round" />
      <ellipse className="hero-shadow" cx="155" cy="112" rx="52" ry="6" fill="#D4C4F5" />

      {/* location card */}
      <g transform="translate(104 70)">
        <g className="setup-card setup-card--loc">
          <g transform="rotate(-13)">
            <rect x="-26" y="-34" width="56" height="70" rx="11" fill="#A98BEB" />
            <rect x="-30" y="-38" width="56" height="70" rx="11" fill="#F3EEFE" stroke="#A98BEB" strokeWidth="2.6" />
            <rect x="-23" y="-31" width="42" height="56" rx="7" fill="#fff" stroke="#E3D9FA" strokeWidth="1.6" />
            <ellipse className="pin-ripple" cx="-2" cy="12" rx="12" ry="4" fill="none" stroke="#8A60DE" strokeWidth="2" />
            <g className="pin">
              <path d="M-2 13c-7-8-12-13-12-20a12 12 0 0 1 24 0c0 7-5 12-12 20z" fill="#8A60DE" />
              <circle cx="-2" cy="-7" r="4.5" fill="#fff" />
            </g>
          </g>
        </g>
      </g>

      {/* weather card */}
      <g transform="translate(208 70)">
        <g className="setup-card setup-card--sky">
          <g transform="rotate(13)">
            <rect x="-26" y="-34" width="56" height="70" rx="11" fill="#E3A23A" />
            <rect x="-30" y="-38" width="56" height="70" rx="11" fill="#FFD66B" stroke="#E9A83A" strokeWidth="2.6" />
            <rect x="-23" y="-31" width="42" height="56" rx="7" fill="#FFE48F" stroke="#F3BE52" strokeWidth="1.6" />
            <g transform="translate(-6 -8)">
              <g className="sun-rays">
                {Array.from({ length: 8 }, (_, i) => {
                  const a = (i * Math.PI) / 4
                  return <line key={i} x1={Math.cos(a) * 10} y1={Math.sin(a) * 10} x2={Math.cos(a) * 14} y2={Math.sin(a) * 14} stroke="#E0791F" strokeWidth="2.4" strokeLinecap="round" />
                })}
              </g>
              <circle r="7" fill="#F28C28" />
            </g>
            <g className="cloud">
              <path d="M-6 12a7 7 0 0 1 6-10 9 9 0 0 1 16 3 6 6 0 0 1 0 12H-4a6 6 0 0 1-2-5z" fill="#fff" stroke="#F3BE52" strokeWidth="1.4" />
            </g>
          </g>
        </g>
      </g>

      <g key={`react-${pulse}`} className={`react react--${expression}`}>
        <Mascot mood="excited" x={108} y={6} width={94} expression={expression} />
      </g>

      {/* a little clock pops up once Time is on */}
      <g className="setup-clock" transform="translate(196 22)">
        <circle r="11" fill="#fff" stroke="#3F86DB" strokeWidth="2.6" />
        <path d="M0-6V0l4 3" stroke="#3F86DB" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </g>

      {expression === 'cheer' && <Burst key={`burst-${pulse}`} kind="stars" cx={155} cy={14} />}
    </svg>
  )
}
