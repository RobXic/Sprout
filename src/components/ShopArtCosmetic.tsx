import type { ReactNode } from 'react'
import type { Accessory } from './shopData'

/**
 * Accessories for Sprout, in the mascot's own 200×230 drawing box
 * (head: x 30–158, top at y 48; eyes at 74,96 and 116,94; mouth around y 115–150).
 */
const INK = '#2F2B45'

const star5 = (cx: number, cy: number, r: number) => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.48 : r
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`
  })
  return `M${pts.join('L')}Z`
}

export const heartPath = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + 9 * s}C${cx - 4 * s} ${cy + 5.5 * s} ${cx - 11 * s} ${cy + s} ${cx - 11 * s} ${cy - 4 * s}C${cx - 11 * s} ${cy - 8.5 * s} ${cx - 7.5 * s} ${cy - 11 * s} ${cx - 4.5 * s} ${cy - 11 * s}C${cx - 2.2 * s} ${cy - 11 * s} ${cx - 0.8 * s} ${cy - 9.6 * s} ${cx} ${cy - 8 * s}C${cx + 0.8 * s} ${cy - 9.6 * s} ${cx + 2.2 * s} ${cy - 11 * s} ${cx + 4.5 * s} ${cy - 11 * s}C${cx + 7.5 * s} ${cy - 11 * s} ${cx + 11 * s} ${cy - 8.5 * s} ${cx + 11 * s} ${cy - 4 * s}C${cx + 11 * s} ${cy + s} ${cx + 4 * s} ${cy + 5.5 * s} ${cx} ${cy + 9 * s}Z`

const flower = (x: number, y: number, petal: string, r = 7) => (
  <g>
    {[0, 72, 144, 216, 288].map((a) => (
      <circle key={a} cx={x + Math.cos((a * Math.PI) / 180) * r} cy={y + Math.sin((a * Math.PI) / 180) * r} r={r * 0.75} fill={petal} />
    ))}
    <circle cx={x} cy={y} r={r * 0.6} fill="#FFC93C" />
  </g>
)

const glassesBridge = <path d="M90 94q6-5 12 0M50 92H36M140 90h14" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />

export const ACCESSORIES: Record<Accessory, ReactNode> = {
  sunhat: (
    <g>
      <ellipse cx="94" cy="54" rx="74" ry="14" fill="#F2C46B" stroke="#C98A2E" strokeWidth="3" />
      <path d="M54 54c0-32 80-32 80 0z" fill="#F7D27E" stroke="#C98A2E" strokeWidth="3" />
      <path d="M55 46c16-5 62-5 78 0l1 8H54z" fill="#F27D8E" />
      {flower(122, 46, '#fff', 6)}
    </g>
  ),
  party: (
    <g>
      <path d="M72-14l26 66H46z" fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" strokeLinejoin="round" />
      <path d="M58 22l24 10M52 38l38 12M66 8l14 6" stroke="#FFD45C" strokeWidth="5" strokeLinecap="round" />
      <circle cx="72" cy="-14" r="8" fill="#F27D8E" />
    </g>
  ),
  crown: (
    <g>
      <path d="M46 56l4-36 22 18 22-26 22 26 22-18 4 36z" fill="#FFC93C" stroke="#D9921A" strokeWidth="3" strokeLinejoin="round" />
      <rect x="46" y="46" width="96" height="10" fill="#F5B32E" />
      <circle cx="72" cy="40" r="4" fill="#E9455A" />
      <circle cx="94" cy="34" r="5" fill="#6FB8F0" />
      <circle cx="116" cy="40" r="4" fill="#7CCB6B" />
    </g>
  ),
  beanie: (
    <g>
      <path d="M36 64c0-46 116-46 116 0z" fill="#5BA8E8" />
      <path d="M60 30v30M80 22v38M100 20v40M120 24v36M138 36v24" stroke="#3F86DB" strokeWidth="3" />
      <rect x="32" y="54" width="124" height="16" rx="8" fill="#3F86DB" />
      <circle cx="94" cy="18" r="11" fill="#fff" stroke="#DCE6F2" strokeWidth="2" />
    </g>
  ),
  wizard: (
    <g>
      <path d="M58 56l44-82 30 82z" fill="#5E3DB8" />
      <ellipse cx="96" cy="56" rx="62" ry="11" fill="#4B2EA6" />
      <path d="M86 24l2 5 5 1-4 3 1 5-4-3-5 3 1-5-4-3 5-1z" fill="#FFD45C" />
      <circle cx="108" cy="40" r="3" fill="#FFD45C" />
      <circle cx="100" cy="4" r="2.5" fill="#FFD45C" />
    </g>
  ),
  cowboy: (
    <g>
      <path d="M58 46c0-28 14-30 36-20 22-10 36-8 36 20z" fill="#B5794A" />
      <rect x="58" y="38" width="72" height="8" fill="#6B3A1A" />
      <path d="M20 46c16 14 132 14 148 0-2 12-24 18-74 18S22 58 20 46z" fill="#9A6338" />
    </g>
  ),
  chef: (
    <g>
      <rect x="56" y="30" width="76" height="26" rx="6" fill="#fff" stroke="#DCD6E4" strokeWidth="2.5" />
      <circle cx="68" cy="24" r="18" fill="#fff" stroke="#DCD6E4" strokeWidth="2.5" />
      <circle cx="120" cy="24" r="18" fill="#fff" stroke="#DCD6E4" strokeWidth="2.5" />
      <circle cx="94" cy="14" r="22" fill="#fff" stroke="#DCD6E4" strokeWidth="2.5" />
      <rect x="58" y="32" width="72" height="12" fill="#fff" />
    </g>
  ),
  tophat: (
    <g>
      <rect x="60" y="-8" width="68" height="56" rx="4" fill={INK} />
      <rect x="60" y="30" width="68" height="10" fill="#E9455A" />
      <rect x="38" y="44" width="112" height="12" rx="6" fill={INK} />
      <path d="M66-2v24" stroke="#fff" strokeOpacity=".25" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  cap: (
    <g>
      <path d="M42 60c0-40 104-40 104 0z" fill="#E9455A" />
      <path d="M94 22v38M66 30l10 30M122 30l-10 30" stroke="#C8323F" strokeWidth="2.5" />
      <path d="M44 58c-14 2-30 8-34 16 20-2 36-6 50-12z" fill="#C8323F" />
      <circle cx="94" cy="21" r="5" fill="#C8323F" />
    </g>
  ),
  gradcap: (
    <g>
      <path d="M60 34h68v22H60z" fill={INK} />
      <path d="M94 8l66 20-66 20-66-20z" fill="#3A3D55" />
      <circle cx="94" cy="28" r="4" fill="#FFC93C" />
      <path d="M94 28l46 6v24" stroke="#FFC93C" strokeWidth="3" fill="none" />
      <rect x="135" y="56" width="10" height="12" rx="3" fill="#FFC93C" />
    </g>
  ),
  beret: (
    <g>
      <ellipse cx="86" cy="46" rx="60" ry="18" fill="#E9455A" transform="rotate(-8 86 46)" />
      <path d="M40 54q46 10 96-8" stroke="#C8323F" strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="82" y="22" width="6" height="8" rx="3" fill="#C8323F" />
    </g>
  ),
  pirate: (
    <g>
      <path d="M26 56c10-34 44-26 68-40 24 14 58 6 68 40z" fill={INK} />
      <path d="M30 54h128" stroke="#FFC93C" strokeWidth="4" />
      <circle cx="94" cy="34" r="8" fill="#fff" />
      <path d="M84 46l20-6M84 40l20 6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx="91" cy="33" r="1.8" fill={INK} />
      <circle cx="97" cy="33" r="1.8" fill={INK} />
    </g>
  ),
  viking: (
    <g>
      <path d="M50 46C30 42 20 24 24 8c8 14 20 22 32 24z" fill="#F7E3C0" stroke="#D9BF8E" strokeWidth="2" />
      <path d="M138 46c20-4 30-22 26-38-8 14-20 22-32 24z" fill="#F7E3C0" stroke="#D9BF8E" strokeWidth="2" />
      <path d="M46 60c0-42 96-42 96 0z" fill="#9AA3B5" />
      <rect x="42" y="52" width="104" height="12" rx="5" fill="#C9A06A" />
      <path d="M94 22v30" stroke="#C9A06A" strokeWidth="8" />
      {[56, 76, 112, 132].map((x) => <circle key={x} cx={x} cy="58" r="2.5" fill="#8A5A2B" />)}
    </g>
  ),
  flowercrown: (
    <g>
      <path d="M34 58q60-24 120 0" stroke="#6DBB4A" strokeWidth="5" fill="none" strokeLinecap="round" />
      {flower(44, 52, '#F7A7C4', 7)}
      {flower(70, 44, '#fff', 7)}
      {flower(96, 40, '#9B7BE8', 8)}
      {flower(122, 44, '#FFB547', 7)}
      {flower(146, 52, '#6FB8F0', 7)}
    </g>
  ),
  halo: (
    <g>
      <ellipse cx="94" cy="20" rx="44" ry="10" fill="none" stroke="#FFF2B8" strokeWidth="12" opacity=".6" />
      <ellipse cx="94" cy="20" rx="44" ry="10" fill="none" stroke="#FFD45C" strokeWidth="6" />
    </g>
  ),
  bunny: (
    <g>
      <path d="M58 58C46 16 54-26 66-26s16 42 8 84z" fill="#fff" stroke="#E0D6EE" strokeWidth="3" />
      <path d="M62 50c-6-30-2-60 4-62 6 2 8 32 4 62z" fill="#FBC6DA" />
      <path d="M126 58c12-42 4-84-8-84s-16 42-8 84z" fill="#fff" stroke="#E0D6EE" strokeWidth="3" />
      <path d="M122 50c6-30 2-60-4-62-6 2-8 32-4 62z" fill="#FBC6DA" />
    </g>
  ),
  cat: (
    <g>
      <path d="M36 66l10-52 36 38z" fill="#3A3D55" />
      <path d="M44 56l5-28 18 20z" fill="#F7A7C4" />
      <path d="M152 66l-10-52-36 38z" fill="#3A3D55" />
      <path d="M144 56l-5-28-18 20z" fill="#F7A7C4" />
    </g>
  ),
  antlers: (
    <g stroke="#A8724A" strokeWidth="7" strokeLinecap="round" fill="none">
      <path d="M62 52C56 34 44 22 40 0M52 30L30 22M46 16l12-12" />
      <path d="M126 52c6-18 18-30 22-52M136 30l22-8M142 16l-12-12" />
    </g>
  ),
  headphones: (
    <g>
      <path d="M32 84C32 20 156 20 156 84" stroke="#3A3D55" strokeWidth="10" fill="none" strokeLinecap="round" />
      <rect x="18" y="72" width="26" height="42" rx="12" fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" />
      <rect x="144" y="72" width="26" height="42" rx="12" fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" />
    </g>
  ),
  bow: (
    <g>
      <path d="M122 48L98 32l2 32z" fill="#F27DA6" stroke="#D24E83" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M122 48l24-16-2 32z" fill="#F27DA6" stroke="#D24E83" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="122" cy="48" r="8" fill="#E25A8E" />
    </g>
  ),
  propeller: (
    <g>
      <path d="M42 60c0-40 104-40 104 0z" fill="#FFC93C" />
      <path d="M94 22v38" stroke="#fff" strokeWidth="0" />
      <path d="M42 60c0-40 52-38 52-38v38z" fill="#6FB8F0" />
      <path d="M94 22c26 0 52 8 52 38H94z" fill="#F27D8E" />
      <rect x="91" y="6" width="6" height="18" fill="#6B7488" />
      <path d="M62 6c10-6 22-2 32 2 10-4 22-8 32-2-10 6-22 4-32 0-10 4-22 6-32 0z" fill="#7CCB6B" stroke="#4E9A2E" strokeWidth="2" />
      <circle cx="94" cy="7" r="4" fill="#E9455A" />
    </g>
  ),
  bucket: (
    <g>
      <path d="M52 54c2-32 82-32 84 0z" fill="#F5B342" />
      <path d="M36 54h116l12 14H24z" fill="#E8A23E" />
      <path d="M60 40h68" stroke="#D9922A" strokeWidth="3" strokeDasharray="5 5" />
    </g>
  ),
  starglasses: (
    <g>
      {glassesBridge}
      <path d={star5(72, 96, 24)} fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" strokeLinejoin="round" />
      <path d={star5(118, 94, 24)} fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" strokeLinejoin="round" />
      <path d={star5(72, 96, 12)} fill="#C9B6F3" />
      <path d={star5(118, 94, 12)} fill="#C9B6F3" />
    </g>
  ),
  heartglasses: (
    <g>
      {glassesBridge}
      <path d={heartPath(72, 98, 1.9)} fill="#F27D8E" stroke="#D24E6A" strokeWidth="3" />
      <path d={heartPath(118, 96, 1.9)} fill="#F27D8E" stroke="#D24E6A" strokeWidth="3" />
      <ellipse cx="64" cy="86" rx="4" ry="3" fill="#fff" opacity=".7" />
      <ellipse cx="110" cy="84" rx="4" ry="3" fill="#fff" opacity=".7" />
    </g>
  ),
  specs: (
    <g>
      {glassesBridge}
      <circle cx="73" cy="96" r="19" fill="#fff" fillOpacity=".3" stroke="#8A5A2B" strokeWidth="5" />
      <circle cx="117" cy="94" r="19" fill="#fff" fillOpacity=".3" stroke="#8A5A2B" strokeWidth="5" />
    </g>
  ),
  shades: (
    <g>
      <path d="M54 89L34 84M136 87l18-5M90 90q5-4 10-1" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M54 85h36q3 0 2 4l-3 12q-2 7-9 7H64q-7 0-9-7l-3-12q0-4 2-4z" fill={INK} />
      <path d="M100 83h36q3 0 2 4l-3 12q-2 7-9 7h-16q-7 0-9-7l-3-12q0-4 2-4z" fill={INK} />
      <path d="M60 100l10-12M106 98l10-12" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    </g>
  ),
  monocle: (
    <g>
      <circle cx="117" cy="94" r="20" fill="#fff" fillOpacity=".25" stroke="#D9921A" strokeWidth="5" />
      <path d="M135 104c6 14 2 34-8 50" stroke="#D9921A" strokeWidth="2.5" fill="none" strokeDasharray="4 3" />
    </g>
  ),
  goggles: (
    <g>
      <path d="M30 94h128" stroke="#3F86DB" strokeWidth="9" />
      <circle cx="73" cy="96" r="19" fill="#BFE6FF" fillOpacity=".75" stroke="#3F86DB" strokeWidth="6" />
      <circle cx="117" cy="94" r="19" fill="#BFE6FF" fillOpacity=".75" stroke="#3F86DB" strokeWidth="6" />
      <path d="M64 90l6-6M108 88l6-6" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  '3d': (
    <g>
      <rect x="48" y="80" width="94" height="32" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
      <rect x="54" y="85" width="36" height="22" rx="4" fill="#F2545B" opacity=".85" />
      <rect x="100" y="85" width="36" height="22" rx="4" fill="#3FC4E0" opacity=".85" />
      <path d="M48 90H34M142 90h14" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  mask: (
    <g>
      <path d="M44 84c12-12 38-8 51 4 13-12 39-16 51-4 0 20-24 32-51 18-27 14-51 2-51-18z" fill="#9B7BE8" stroke="#5E3DB8" strokeWidth="3" />
      <ellipse cx="73" cy="94" rx="11" ry="8" fill="#14121F" />
      <ellipse cx="117" cy="92" rx="11" ry="8" fill="#14121F" />
      <circle cx="70" cy="91" r="2.6" fill="#fff" />
      <circle cx="114" cy="89" r="2.6" fill="#fff" />
      <path d="M146 80c8-10 18-12 22-8M146 84c10-4 18 0 20 6" stroke="#FFC93C" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  ),
  mustache: (
    <path d="M96 112c-8-8-24-6-30 4 8-2 16 4 30 0 14 4 22-2 30 0-6-10-22-12-30-4z" fill="#5A3A22" />
  ),
  bowtie: (
    <g>
      <path d="M94 162l-24-12v24zM94 162l24-12v24z" fill="#E9455A" stroke="#C8323F" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="88" y="156" width="12" height="12" rx="3" fill="#C8323F" />
    </g>
  ),
  scarf: (
    <g>
      <rect x="28" y="146" width="132" height="18" rx="9" fill="#6FB8F0" />
      <path d="M52 146v18M76 146v18M100 146v18M124 146v18" stroke="#fff" strokeWidth="5" />
      <rect x="118" y="156" width="18" height="34" rx="6" fill="#6FB8F0" />
      <path d="M118 168h18M118 178h18" stroke="#fff" strokeWidth="4" />
    </g>
  ),
  bandana: (
    <g>
      <path d="M34 146h120l-60 36z" fill="#F27D8E" />
      {[[70, 154], [94, 160], [118, 154], [94, 170]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="#fff" />)}
    </g>
  ),
  sweatband: (
    <g>
      <rect x="28" y="58" width="132" height="16" rx="6" fill="#fff" stroke="#E0D6EE" strokeWidth="2" />
      <path d="M28 66h132" stroke="#E9455A" strokeWidth="4" />
    </g>
  ),
  helmet: (
    <g>
      <circle cx="94" cy="104" r="88" fill="#DDF0FF" fillOpacity=".3" stroke="#fff" strokeWidth="6" />
      <path d="M40 56c10-20 30-32 52-34" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" opacity=".9" />
      <rect x="70" y="186" width="48" height="12" rx="4" fill="#9AA3B5" />
    </g>
  ),
}
