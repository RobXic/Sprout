import type { ReactNode } from 'react'
import { Mascot } from './Illustrations'
import { COURSE_GLYPHS } from './ShopArtCourse'
import { ACCESSORIES, heartPath } from './ShopArtCosmetic'
import { SEED } from './SeedIcon'
import { PALETTES, type ShopArt as Art, type ThemeArtSpec, type WidgetArtSpec } from './shopData'

/** Four-point twinkle. */
const twinkle = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r}Q${cx} ${cy} ${cx + r} ${cy}Q${cx} ${cy} ${cx} ${cy + r}Q${cx} ${cy} ${cx - r} ${cy}Q${cx} ${cy} ${cx} ${cy - r}Z`

const star5 = (cx: number, cy: number, r: number) =>
  'M' +
  Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2
    const rr = i % 2 ? r * 0.48 : r
    return `${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`
  }).join('L') +
  'Z'

/** Illustration for a Shop card: a 160×80 tile. Decorative (the card has the title). */
export default function ShopArt({ art }: { art: Art }) {
  return (
    <svg className="shop-art" viewBox="0 0 160 80" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      {art.kind === 'course' && <CourseArt glyph={COURSE_GLYPHS[art.glyph]} palette={PALETTES[art.palette]} />}
      {art.kind === 'theme' && <ThemeArt {...art} />}
      {art.kind === 'widget' && <WidgetArt {...art} />}
      {art.kind === 'cosmetic' && <CosmeticArt acc={ACCESSORIES[art.acc]} palette={PALETTES[art.palette]} face={art.face} />}
    </svg>
  )
}

function SoftBackdrop({ palette }: { palette: readonly [string, string] }) {
  return (
    <>
      <rect width="160" height="80" fill={palette[0]} />
      <circle cx="132" cy="6" r="36" fill={palette[1]} />
      <path d="M0 60c30-12 56 6 92-4 26-7 48-2 68-8v32H0z" fill={palette[1]} />
    </>
  )
}

function CourseArt({ glyph, palette }: { glyph: ReactNode; palette: readonly [string, string] }) {
  return (
    <>
      <SoftBackdrop palette={palette} />
      <path className="twinkle" style={{ transformOrigin: '22px 20px' }} d={twinkle(22, 20, 6)} fill="#fff" />
      <path d={twinkle(140, 62, 4.5)} fill="#fff" />
      <g className="shop-art__subject">{glyph}</g>
    </>
  )
}

/* ---------- themes: a little scene with a symbol in the sky ---------- */

export function ThemeSymbol({ symbol, color, sky }: { symbol: ThemeArtSpec['symbol']; color: string; sky: string }) {
  const c = color
  switch (symbol) {
    case 'heart':
      return (
        <g>
          <path d={heartPath(80, 36, 2)} fill={c} />
          <ellipse cx="70" cy="26" rx="4" ry="2.6" fill="#fff" opacity=".6" transform="rotate(-30 70 26)" />
        </g>
      )
    case 'moon':
      return (
        <g>
          <circle cx="80" cy="34" r="17" fill={c} />
          <circle cx="89" cy="27" r="15" fill={sky} />
        </g>
      )
    case 'sun':
      return (
        <g>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i * Math.PI) / 4
            return <path key={i} d={`M${80 + Math.cos(a) * 17} ${34 + Math.sin(a) * 17}L${80 + Math.cos(a) * 23} ${34 + Math.sin(a) * 23}`} stroke={c} strokeWidth="3.5" strokeLinecap="round" />
          })}
          <circle cx="80" cy="34" r="12" fill={c} />
        </g>
      )
    case 'cloud':
      return (
        <g fill={c}>
          <circle cx="68" cy="38" r="10" />
          <circle cx="82" cy="31" r="14" />
          <circle cx="96" cy="38" r="10" />
          <rect x="58" y="36" width="48" height="12" rx="6" />
        </g>
      )
    case 'flower':
      return (
        <g>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={80 + Math.cos(((a - 90) * Math.PI) / 180) * 10} cy={34 + Math.sin(((a - 90) * Math.PI) / 180) * 10} r="8" fill={c} />
          ))}
          <circle cx="80" cy="34" r="6.5" fill={c === '#FFC93C' ? '#B5651D' : '#FFD45C'} />
        </g>
      )
    case 'snowflake':
      return (
        <g stroke={c} strokeWidth="3.4" strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <g key={a} transform={`rotate(${a} 80 34)`}>
              <path d="M80 14v40M74 18l6 5 6-5M74 50l6-5 6 5" fill="none" />
            </g>
          ))}
        </g>
      )
    case 'leaf':
      return (
        <g transform="rotate(-20 80 34)">
          <path d="M80 14c16 8 18 30 0 42-18-12-16-34 0-42z" fill={c} />
          <path d="M80 18v36M80 30l7-5M80 38l-7-5M80 46l7-5" stroke="#fff" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      )
    case 'star':
      return <path d={star5(80, 34, 18)} fill={c} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeLinejoin="round" />
    case 'rainbow':
      return (
        <g fill="none" strokeWidth="6">
          <path d="M54 46a26 26 0 0 1 52 0" stroke="#F27D8E" />
          <path d="M60 46a20 20 0 0 1 40 0" stroke="#FFC93C" />
          <path d="M66 46a14 14 0 0 1 28 0" stroke="#6FB8F0" />
          <g fill="#fff" stroke="none">
            <circle cx="52" cy="48" r="7" /><circle cx="60" cy="48" r="6" />
            <circle cx="100" cy="48" r="6" /><circle cx="108" cy="48" r="7" />
          </g>
        </g>
      )
    case 'pine':
      return (
        <g fill={c}>
          <rect x="77" y="50" width="6" height="8" fill="#8A5A2B" />
          <path d="M80 12l14 18H66zM80 22l18 20H62zM80 32l22 20H58z" />
        </g>
      )
    case 'cactus':
      return (
        <g fill={c}>
          <rect x="73" y="16" width="14" height="42" rx="7" />
          <path d="M73 40h-8a6 6 0 0 1-6-6v-8a3 3 0 0 1 6 0v6a2 2 0 0 0 2 2h6zM87 34h8a2 2 0 0 0 2-2v-8a3 3 0 0 1 6 0v8a8 8 0 0 1-8 8h-8z" />
          <circle cx="80" cy="16" r="3.5" fill="#F27DA6" />
        </g>
      )
    case 'drop':
      return (
        <g>
          <path d="M80 12c8 12 16 20 16 30a16 16 0 0 1-32 0c0-10 8-18 16-30z" fill={c} />
          <path d="M72 40a8 8 0 0 0 6 8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity=".7" />
        </g>
      )
    case 'planet':
      return (
        <g>
          <circle cx="80" cy="34" r="14" fill={c} />
          <ellipse cx="80" cy="34" rx="26" ry="7" fill="none" stroke="#F7A7C4" strokeWidth="3.5" transform="rotate(-18 80 34)" />
          <path d="M70 28a12 12 0 0 1 8-6" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".6" fill="none" />
        </g>
      )
    case 'mushroom':
      return (
        <g>
          <path d="M72 38h16l2 18H70z" fill="#FFF4E0" />
          <path d="M58 40c0-16 10-26 22-26s22 10 22 26z" fill={c} />
          <circle cx="70" cy="30" r="3.5" fill="#fff" />
          <circle cx="84" cy="24" r="3" fill="#fff" />
          <circle cx="92" cy="34" r="3.5" fill="#fff" />
        </g>
      )
    case 'lemon':
      return (
        <g>
          <ellipse cx="80" cy="36" rx="18" ry="14" fill={c} transform="rotate(-20 80 36)" />
          <path d="M92 22c6-8 14-8 18-4-6 6-12 6-18 4z" fill="#6DBB4A" />
          <path d="M68 32a10 10 0 0 1 8-8" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".7" fill="none" />
        </g>
      )
    case 'fish':
      return (
        <g>
          <path d="M96 34l14-10v20z" fill={c} />
          <ellipse cx="80" cy="34" rx="18" ry="12" fill={c} />
          <circle cx="72" cy="31" r="2.6" fill="#2F2B45" />
          <path d="M84 26q4 8 0 16" stroke="#fff" strokeWidth="2" fill="none" opacity=".6" />
          <circle cx="56" cy="22" r="3" fill="none" stroke="#fff" strokeWidth="1.6" />
          <circle cx="60" cy="14" r="2" fill="none" stroke="#fff" strokeWidth="1.4" />
        </g>
      )
    case 'aurora':
      return (
        <g fill="none" strokeLinecap="round" opacity=".9">
          <path d="M10 30c30-20 50 10 80-6s50-10 64 0" stroke={c} strokeWidth="8" />
          <path d="M14 42c30-16 54 6 82-6s44-8 58 2" stroke="#B49BF0" strokeWidth="6" />
          <path d="M20 22c26-10 44 4 70-4" stroke="#9AE8F0" strokeWidth="4" />
        </g>
      )
  }
}

function ThemeArt(t: ThemeArtSpec) {
  const dark = parseInt(t.sky.slice(1, 3), 16) < 80
  return (
    <>
      <rect width="160" height="80" fill={t.sky} />
      <circle cx="130" cy="8" r="38" fill={t.glow} />
      {dark && [[18, 14], [44, 26], [120, 20], [146, 34], [30, 44], [104, 10]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.2" fill="#fff" opacity=".8" />)}
      <path d="M0 56c40-16 70 2 110-10 20-6 38-2 50-6v40H0z" fill={t.hill1} />
      <path d="M0 66c30-8 60 4 100-4 26-5 46 0 60-4v22H0z" fill={t.hill2} />
      {t.leaves && (
        <g>
          <path d="M8 80c0-18 10-30 26-34-2 16-10 28-26 34z" fill="#6DBB4A" />
          <path d="M28 80c4-14 14-22 28-22-4 12-14 20-28 22z" fill="#8FD85A" />
          <path d="M152 80c0-16-8-28-22-32 0 14 8 26 22 32z" fill="#6DBB4A" />
          <path d="M132 80c-2-12-12-20-24-20 2 10 12 18 24 20z" fill="#8FD85A" />
        </g>
      )}
      <path className="twinkle" style={{ transformOrigin: '30px 22px' }} d={twinkle(30, 22, 6)} fill="#fff" opacity=".9" />
      <path d={twinkle(122, 46, 4.5)} fill="#fff" opacity=".9" />
      <g className="shop-art__subject">
        <ThemeSymbol symbol={t.symbol} color={t.color} sky={t.sky} />
      </g>
    </>
  )
}

/* ---------- widgets: a widget mock-up floating on a soft tile ---------- */

function WidgetIcon({ icon, color }: { icon: WidgetArtSpec['icon']; color: string }) {
  const s = { stroke: color, strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' } as const
  switch (icon) {
    case 'cards':
      return (
        <g>
          <rect x="44" y="26" width="14" height="19" rx="3" fill={color} opacity=".35" transform="rotate(-14 51 35)" />
          <rect x="48" y="28" width="15" height="20" rx="3" fill="#fff" stroke={color} strokeWidth="2.2" transform="rotate(8 55 38)" />
          <path d="M55.6 33.4q0 4.2 3 4.2-3 0-3 4.2 0-4.2-3-4.2 3 0 3-4.2z" fill={color} />
        </g>
      )
    case 'wave':
      return <path d="M44 32q4-4 8 0t8 0M44 38q4-4 8 0t8 0M44 44q4-4 8 0t8 0" {...s} />
    case 'leaf':
      return (
        <g>
          <path d="M45 46c0-10 6-16 16-17 0 10-6 16-16 17z" fill={color} opacity=".3" />
          <path d="M45 46c0-10 6-16 16-17 0 10-6 16-16 17zM45 46l9-9" {...s} />
        </g>
      )
    case 'book':
      return <path d="M53 31c-3-2-7-3-10-2v15c3-1 7 0 10 2 3-2 7-3 10-2V29c-3-1-7 0-10 2zM53 31v15" {...s} />
    case 'drop':
      return <path d="M53 27c4 6 8 9 8 14a8 8 0 0 1-16 0c0-5 4-8 8-14z" fill={color} opacity=".85" />
    case 'stretch':
      return (
        <g>
          <circle cx="53" cy="27" r="3" fill={color} />
          <path d="M53 31v9M45 28l8 5 8-5M53 40l-5 7M53 40l5 7" {...s} />
        </g>
      )
    default:
      return null
  }
}

function WidgetArt(w: WidgetArtSpec) {
  const p = PALETTES[w.palette]
  const white = w.tint.toUpperCase() === '#FFFFFF'
  const soft = (o: number) => ({ fill: w.ink, opacity: o })
  const box = { x: 26, y: 13, w: 108, h: 50 }
  const square = w.layout === 'ring' || w.layout === 'buddy'
  const b = square ? { x: 50, y: 8, w: 60, h: 60 } : box

  let content: ReactNode = null
  switch (w.layout) {
    case 'shortcut':
      content = (
        <>
          <rect x="37" y="22" width="32" height="32" rx="9" {...soft(0.14)} />
          <g transform="translate(0 1)"><WidgetIcon icon={w.icon} color={w.ink} /></g>
          <text x="76" y="44" fontSize="14" fontWeight="700" fontFamily="Poppins, sans-serif" fill={w.ink}>{w.label}</text>
        </>
      )
      break
    case 'progress':
      content = (
        <>
          {w.icon === 'drop' ? (
            <path d="M52 22c6 8 11 12 11 19a11 11 0 0 1-22 0c0-7 5-11 11-19z" fill={w.ink} opacity=".9" />
          ) : (
            <g>
              <path d="M44 44h16l-2 10H46z" fill="#F5B342" />
              <path d="M52 44c0-8-6-12-12-12 0 7 5 12 12 12zM52 44c0-9 6-14 13-14 0 8-6 14-13 14z" fill="#7CCB6B" />
            </g>
          )}
          <rect x="74" y="24" width="48" height="6" rx="3" {...soft(0.9)} />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={78 + i * 11} cy="42" r="3.5" {...soft(i < 3 ? 0.95 : 0.4)} />)}
        </>
      )
      break
    case 'streak':
      content = (
        <>
          <path d="M52 20c1 6 9 9 9 17a9 9 0 0 1-18 0c0-4 3-7 4.5-8.5 0 3 1.2 4.5 3 4.5-1-4-.5-9 1.5-13z" fill={white ? '#FF7A2F' : w.ink} />
          <path d="M52 34c1.6 2.7 4.4 3.6 4.4 7a4.4 4.4 0 0 1-8.8 0c0-2.7 2.3-4.3 4.4-7z" fill={white ? '#FFC53D' : w.tint} opacity=".9" />
          <text x="72" y="44" fontSize="22" fontWeight="700" fontFamily="Poppins, sans-serif" fill={w.ink}>12</text>
          <text x="100" y="44" fontSize="9" fontWeight="600" fontFamily="Poppins, sans-serif" fill={w.ink} opacity=".7">days</text>
        </>
      )
      break
    case 'ring': {
      const r = 17
      const len = 2 * Math.PI * r
      content = (
        <>
          <circle cx="80" cy="36" r={r} fill="none" stroke={w.ink} strokeOpacity=".18" strokeWidth="6" />
          <circle cx="80" cy="36" r={r} fill="none" stroke={w.ink} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${len * 0.68} ${len}`} transform="rotate(-90 80 36)" />
          <text x="80" y="40" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="Poppins, sans-serif" fill={w.ink}>68%</text>
          <rect x="66" y="57" width="28" height="4" rx="2" {...soft(0.3)} />
        </>
      )
      break
    }
    case 'checklist':
      content = (
        <>
          {[22, 34, 46].map((y, i) => (
            <g key={y}>
              <rect x="38" y={y} width="9" height="9" rx="2.5" fill={i < 2 ? w.ink : 'none'} stroke={w.ink} strokeWidth="1.8" />
              {i < 2 && <path d={`M40 ${y + 4.6}l2 2 3.6-3.8`} stroke="#fff" strokeWidth="1.6" fill="none" strokeLinecap="round" />}
              <rect x="54" y={y + 2.5} width={i === 1 ? 44 : 60} height="4" rx="2" {...soft(i < 2 ? 0.3 : 0.6)} />
            </g>
          ))}
        </>
      )
      break
    case 'calendar':
      content = (
        <>
          <rect x="35" y="19" width="90" height="6" rx="3" {...soft(0.85)} />
          {Array.from({ length: 21 }, (_, i) => (
            <rect key={i} x={35 + (i % 7) * 13} y={30 + Math.floor(i / 7) * 10} width="10" height="7" rx="2" {...soft([1, 2, 4, 6, 9, 10, 12, 15, 16].includes(i) ? 0.9 : 0.18)} />
          ))}
        </>
      )
      break
    case 'quote':
      content = (
        <>
          <text x="34" y="46" fontSize="34" fontWeight="700" fontFamily="Georgia, serif" fill={w.ink}>“</text>
          <rect x="58" y="24" width="64" height="4.5" rx="2.25" {...soft(0.55)} />
          <rect x="58" y="33" width="56" height="4.5" rx="2.25" {...soft(0.55)} />
          <rect x="58" y="42" width="40" height="4.5" rx="2.25" {...soft(0.55)} />
          <rect x="96" y="52" width="26" height="3.5" rx="1.75" {...soft(0.3)} />
        </>
      )
      break
    case 'mood':
      content = (
        <>
          {[
            { x: 54, fill: '#9FD4F5', mouth: 'M50 42q4-3 8 0' },
            { x: 80, fill: '#FFD45C', mouth: 'M76 41q4 4 8 0' },
            { x: 106, fill: '#F7A7C4', mouth: 'M101 40q5 6 10 0' },
          ].map((f, i) => (
            <g key={f.x}>
              {i === 1 && <circle cx={f.x} cy="37" r="14" fill="none" stroke={w.ink} strokeWidth="2.4" />}
              <circle cx={f.x} cy="37" r="10.5" fill={f.fill} />
              <circle cx={f.x - 3.5} cy="34" r="1.6" fill="#2F2B45" />
              <circle cx={f.x + 3.5} cy="34" r="1.6" fill="#2F2B45" />
              <path d={f.mouth} stroke="#2F2B45" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            </g>
          ))}
        </>
      )
      break
    case 'clock':
      content = (
        <>
          <circle cx="55" cy="38" r="15" fill="none" stroke={w.ink} strokeWidth="3" />
          <path d="M55 30v8l5 4" stroke={w.ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <text x="76" y="44" fontSize="16" fontWeight="700" fontFamily="Poppins, sans-serif" fill={w.ink}>10:00</text>
        </>
      )
      break
    case 'seeds':
      content = (
        <>
          <g transform="translate(40 24) scale(1.15)">
            <path d={SEED.outline} fill="#F9CF62" stroke="#C4892B" strokeWidth="1.8" strokeLinejoin="round" />
            <path d={SEED.vein} fill="none" stroke="#C4892B" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <text x="74" y="42" fontSize="18" fontWeight="700" fontFamily="Poppins, sans-serif" fill={w.ink}>720</text>
          <text x="75" y="53" fontSize="8.5" fontWeight="600" fontFamily="Poppins, sans-serif" fill={w.ink} opacity=".7">Seeds</text>
        </>
      )
      break
    case 'buddy':
      content = <Mascot mood="love" x={58} y={13} width={44} />
      break
    case 'card':
      content = (
        <>
          <rect x="36" y="19" width="26" height="36" rx="5" fill="#F3EEFE" stroke={w.ink} strokeWidth="2" transform="rotate(-6 49 37)" />
          <path d="M49 30q0 6 4.5 6-4.5 0-4.5 6 0-6-4.5-6 4.5 0 4.5-6z" fill={w.ink} transform="rotate(-6 49 37)" />
          <rect x="72" y="24" width="30" height="5" rx="2.5" {...soft(0.85)} />
          <rect x="72" y="34" width="50" height="4" rx="2" {...soft(0.3)} />
          <rect x="72" y="42" width="40" height="4" rx="2" {...soft(0.3)} />
        </>
      )
      break
  }

  return (
    <>
      <rect width="160" height="80" fill={p[0]} />
      <circle cx="20" cy="70" r="34" fill={p[1]} />
      <circle cx="146" cy="6" r="30" fill={p[1]} />
      <path className="twinkle" style={{ transformOrigin: '18px 18px' }} d={twinkle(18, 18, 5.5)} fill="#fff" />
      <g className="shop-art__subject">
        <rect x={b.x} y={b.y + 4} width={b.w} height={b.h} rx="13" fill="#000" opacity=".1" />
        <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="13" fill={w.tint} stroke={white ? '#E6E0F2' : 'none'} strokeWidth="1.5" />
        {content}
      </g>
    </>
  )
}

/* ---------- cosmetics: Sprout wearing the accessory ---------- */

function CosmeticArt({ acc, palette, face }: { acc: ReactNode; palette: readonly [string, string]; face: 'excited' | 'wink' | 'love' }) {
  // Sprout is drawn in a 200×230 box; scale it into the tile and overlay the accessory in the same box.
  const box = { x: 38.6, y: 4, width: 88 }
  const h = (box.width * 230) / 200
  return (
    <>
      <rect width="160" height="80" fill={palette[0]} />
      <ellipse cx="80" cy="56" rx="54" ry="42" fill={palette[1]} />
      <path className="twinkle" style={{ transformOrigin: '24px 26px' }} d={twinkle(24, 26, 6)} fill="#fff" />
      <path d={twinkle(136, 34, 5)} fill="#fff" />
      <g className="shop-art__subject">
        {/* heart eyes + a big smile reads better at this size than the kiss face */}
        <Mascot mood={face} x={box.x} y={box.y} width={box.width} expression={face === 'love' ? 'happy' : 'idle'} />
        <svg x={box.x} y={box.y} width={box.width} height={h} viewBox="0 0 200 230" overflow="visible">
          {acc}
        </svg>
      </g>
    </>
  )
}
