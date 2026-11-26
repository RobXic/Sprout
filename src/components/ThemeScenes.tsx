import type { CSSProperties, ReactNode } from 'react'
import { ThemeSymbol } from './ShopArt'
import type { ThemeArtSpec } from './shopData'

/*
 * Each kind of theme gets its own living scene, so themes look clearly different:
 * hearts float, oceans have fish and bubbles, snow falls in layers, space has a ringed planet
 * and a rocket, and so on. Everything is decorative (aria-hidden) and behind the screens.
 */

export type SceneKind = ThemeArtSpec['symbol']

/** A heading font for each kind of scene (Google Fonts; loaded only when the theme is in use). */
// eslint-disable-next-line react-refresh/only-export-components
export const SCENE_FONT: Record<SceneKind, { family: string; css: string }> = {
  heart: { family: 'Chewy', css: 'Chewy' },
  moon: { family: 'Comfortaa', css: 'Comfortaa:wght@700' },
  sun: { family: 'Baloo 2', css: 'Baloo+2:wght@700' },
  fish: { family: 'Fredoka', css: 'Fredoka:wght@600' },
  flower: { family: 'Patrick Hand', css: 'Patrick+Hand' },
  snowflake: { family: 'Sniglet', css: 'Sniglet:wght@800' },
  leaf: { family: 'Caveat Brush', css: 'Caveat+Brush' },
  star: { family: 'Comfortaa', css: 'Comfortaa:wght@700' },
  rainbow: { family: 'Bubblegum Sans', css: 'Bubblegum+Sans' },
  pine: { family: 'Patrick Hand', css: 'Patrick+Hand' },
  cactus: { family: 'Rye', css: 'Rye' },
  drop: { family: 'Fredoka', css: 'Fredoka:wght@600' },
  planet: { family: 'Orbitron', css: 'Orbitron:wght@700' },
  mushroom: { family: 'Grandstander', css: 'Grandstander:wght@700' },
  lemon: { family: 'Chewy', css: 'Chewy' },
  cloud: { family: 'Baloo 2', css: 'Baloo+2:wght@700' },
  aurora: { family: 'Comfortaa', css: 'Comfortaa:wght@700' },
}

/** A repeatable pseudo-random number in [0, 1), so scenes look the same every time. */
const r = (i: number, k = 0) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453
  return x - Math.floor(x)
}

type Range = [number, number]
/** A field of moving bits, each with its own spot, size, speed and phase (CSS does the motion). */
function Field({ n, cls, seed = 0, size = [10, 20], dur = [6, 12], top = [0, 100], left = [0, 100], children }: { n: number; cls: string; seed?: number; size?: Range; dur?: Range; top?: Range; left?: Range; children?: (i: number) => ReactNode }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const s = size[0] + r(i, seed + 1) * (size[1] - size[0])
        const d = dur[0] + r(i, seed + 2) * (dur[1] - dur[0])
        return (
          <span
            key={i}
            className={`sc-p ${cls}`}
            style={{
              left: `${left[0] + r(i, seed) * (left[1] - left[0])}%`,
              top: `${top[0] + r(i, seed + 3) * (top[1] - top[0])}%`,
              width: s,
              height: s,
              '--dur': `${d}s`,
              '--delay': `${-r(i, seed + 4) * d}s`,
              '--drift': `${(r(i, seed + 5) - 0.5) * 90}px`,
              '--rot': `${(r(i, seed + 6) - 0.5) * 720}deg`,
              '--o': 0.45 + r(i, seed + 7) * 0.55,
            } as CSSProperties}
          >
            {children?.(i)}
          </span>
        )
      })}
    </>
  )
}

/** The theme's own symbol, drawn small. */
function Sym({ art }: { art: ThemeArtSpec }) {
  return (
    <svg viewBox="52 6 56 56" aria-hidden="true">
      <ThemeSymbol symbol={art.symbol} color={art.color} sky={art.sky} />
    </svg>
  )
}

const CLOUD = 'M22 52a17 17 0 0 1 3-33 24 24 0 0 1 44-7 20 20 0 0 1 33 15 15 15 0 0 1-3 25z'
function Cloud({ fill = '#fff', className, style }: { fill?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 120 60" aria-hidden="true">
      <path d={CLOUD} fill={fill} />
    </svg>
  )
}

/** Ground hills in the theme's colours (most scenes stand on them). */
function Hills({ art, height = 120, opacity = 1 }: { art: ThemeArtSpec; height?: number; opacity?: number }) {
  return (
    <svg className="sc-ground" style={{ height, opacity }} viewBox="0 0 390 120" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 52c60-30 120-6 190-20s140-16 200 4v84H0z" fill={art.hill2} opacity=".6" />
      <path d="M0 66c70-26 140 0 210-14s120-10 180-20v88H0z" fill={art.hill1} />
    </svg>
  )
}

/** The theme's signature, big, in the open space at the top right of every screen. */
function Hero({ art, kind }: { art: ThemeArtSpec; kind: string }) {
  return <div className={`sc-hero sc-hero--${kind}`}><Sym art={art} /></div>
}

const star4 = 'M12 0q1.5 10.5 12 12-10.5 1.5-12 12-1.5-10.5-12-12 10.5-1.5 12-12z'

export default function ThemeScene({ art, dark }: { art: ThemeArtSpec; dark: boolean }) {
  const c = art.color
  switch (art.symbol) {
    case 'heart':
      return (
        <>
          <div className="sc-bigheart" style={{ color: c }}><Sym art={art} /></div>
          <Hero art={art} kind="beat" />
          <Field n={10} cls="sc-bokeh" seed={3} size={[30, 70]} dur={[8, 14]} />
          <Field n={18} cls="sc-rise sc-wobble" seed={1} size={[16, 34]} dur={[7, 13]} top={[60, 110]}>{() => <Sym art={art} />}</Field>
          <Hills art={art} height={90} />
        </>
      )

    case 'moon':
      return (
        <>
          <Field n={45} cls="sc-twinkle sc-dot" seed={2} size={[2, 4]} dur={[2, 5]} top={[0, 65]} />
          <div className="sc-moon"><span className="sc-moon__halo" /><Sym art={art} /></div>
          <span className="sc-shoot" style={{ '--sd': '0s', top: '12%', left: '70%' } as CSSProperties} />
          <span className="sc-shoot" style={{ '--sd': '4.5s', top: '24%', left: '40%' } as CSSProperties} />
          <Hills art={art} height={110} />
          <Field n={14} cls="sc-firefly" seed={9} size={[5, 8]} dur={[5, 9]} top={[62, 92]} />
        </>
      )

    case 'sun':
      return (
        <>
          <div className="sc-sun"><span className="sc-sun__rays" style={{ '--ray': c } as CSSProperties} /><Sym art={art} /></div>
          <Cloud className="sc-cloud sc-cloud--a" />
          <Cloud className="sc-cloud sc-cloud--b" />
          <Cloud className="sc-cloud sc-cloud--c" />
          {[0, 1, 2].map((i) => (
            <span key={i} className="sc-fly" style={{ '--fy': `${30 + i * 16}%`, '--fd': `${13 + i * 4}s`, '--fdl': `${-i * 5}s` } as CSSProperties}>
              <svg viewBox="0 0 30 24" className="sc-butterfly" aria-hidden="true">
                <g className="sc-wing"><ellipse cx="9" cy="9" rx="8" ry="7" fill={i % 2 ? '#F27D8E' : '#9B7BE8'} /><ellipse cx="10" cy="18" rx="5" ry="4.5" fill={i % 2 ? '#FFB4C2' : '#C8B0FF'} /></g>
                <g className="sc-wing sc-wing--r"><ellipse cx="21" cy="9" rx="8" ry="7" fill={i % 2 ? '#F27D8E' : '#9B7BE8'} /><ellipse cx="20" cy="18" rx="5" ry="4.5" fill={i % 2 ? '#FFB4C2' : '#C8B0FF'} /></g>
                <rect x="14" y="5" width="2.4" height="15" rx="1.2" fill="#3A2E4A" />
              </svg>
            </span>
          ))}
          <Field n={12} cls="sc-twinkle sc-dot sc-dot--gold" seed={5} size={[3, 6]} dur={[2, 4]} top={[30, 80]} />
          <Hills art={art} height={110} />
          <svg className="sc-grass" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true">
            {Array.from({ length: 48 }, (_, i) => (
              <path key={i} className="sc-blade" style={{ animationDelay: `${-r(i, 4) * 3}s` }} d={`M${i * 8.2} 40q${2 + r(i) * 3} -${14 + r(i, 2) * 20} ${4 + r(i, 3) * 6} -${22 + r(i, 1) * 16}q-1 ${12} 2 ${22 + r(i, 1) * 16}z`} fill={art.hill2} />
            ))}
          </svg>
        </>
      )

    case 'fish':
      return (
        <>
          <svg className="sc-wave sc-wave--back" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V0H0z" fill="#fff" opacity=".35" /></svg>
          <svg className="sc-wave" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22q50-14 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V0H0z" fill="#fff" opacity=".5" /></svg>
          <Hero art={art} kind="swim" />
          {[12, 36, 60, 82].map((x, i) => <span key={i} className="sc-beam" style={{ left: `${x}%`, animationDelay: `${-i * 1.7}s` }} />)}
          <Field n={20} cls="sc-bubble" seed={4} size={[6, 18]} dur={[6, 11]} top={[70, 110]} />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={`sc-fish ${i % 2 ? 'is-back' : ''}`} style={{ top: `${28 + i * 14}%`, '--fd': `${11 + i * 3}s`, '--fdl': `${-i * 4}s`, width: 34 + (i % 2) * 14, height: 34 + (i % 2) * 14 } as CSSProperties}>
              <Sym art={i % 2 ? { ...art, color: art.hill1 } : art} />
            </span>
          ))}
          <svg className="sc-ground" style={{ height: 70 }} viewBox="0 0 390 70" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40q100-20 200 0t190-6v36H0z" fill="#F4E2B8" /></svg>
          {[6, 18, 30, 72, 84, 94].map((x, i) => (
            <svg key={i} className="sc-weed" style={{ left: `${x}%`, height: 90 + (i % 3) * 30, animationDelay: `${-i * 0.6}s` }} viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true">
              <path d="M10 100C2 80 18 66 10 50S2 22 10 0" stroke={i % 2 ? '#3FAF7F' : '#5BC28E'} strokeWidth="6" fill="none" strokeLinecap="round" />
            </svg>
          ))}
        </>
      )

    case 'flower':
      return (
        <>
          <Field n={8} cls="sc-bokeh" seed={6} size={[30, 60]} dur={[9, 14]} />
          {(['l', 'r'] as const).map((side) => (
            <svg key={side} className={`sc-branch sc-branch--${side}`} viewBox="0 0 200 120" aria-hidden="true">
              <path d="M0 10C40 20 70 40 110 44s70 20 90 40" stroke="#7A4E36" strokeWidth="7" fill="none" strokeLinecap="round" />
              <path d="M70 34c10 14 30 18 40 30" stroke="#7A4E36" strokeWidth="4" fill="none" strokeLinecap="round" />
              {[[30, 18], [62, 30], [96, 44], [120, 62], [150, 58], [178, 76], [108, 66]].map(([x, y], i) => (
                <g key={i} transform={`translate(${x} ${y}) scale(${0.9 + (i % 3) * 0.2})`}>
                  {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-7" rx="5" ry="7" fill={c} opacity=".9" transform={`rotate(${a})`} />)}
                  <circle r="3" fill="#FFE27A" />
                </g>
              ))}
            </svg>
          ))}
          <Field n={24} cls="sc-petal" seed={2} size={[10, 18]} dur={[8, 14]} top={[-10, 0]}>
            {(i) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 0C16 6 16 14 10 20 4 14 4 6 10 0z" fill={i % 3 ? c : '#fff'} opacity=".95" /></svg>}
          </Field>
          <Hills art={art} height={90} />
        </>
      )

    case 'snowflake':
      return (
        <>
          <span className="sc-frost" />
          <svg className="sc-icicles" viewBox="0 0 390 40" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M0 0h390v8${Array.from({ length: 20 }, (_, i) => `l-${9.75} ${8 + r(i) * 26}l-${9.75} -${8 + r(i) * 26}`).join('')}z`} fill="#fff" opacity=".9" />
          </svg>
          <Hero art={art} kind="spin" />
          <Field n={30} cls="sc-snow sc-snow--far" seed={1} size={[2, 4]} dur={[10, 16]} top={[-10, 0]} />
          <Field n={22} cls="sc-snow" seed={2} size={[4, 7]} dur={[7, 11]} top={[-10, 0]} />
          <Field n={8} cls="sc-snow sc-snow--near" seed={3} size={[16, 26]} dur={[6, 9]} top={[-10, 0]}>{() => <Sym art={art} />}</Field>
          <svg className="sc-ground" style={{ height: 110 }} viewBox="0 0 390 110" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 50c50-24 110-14 160 0s120 18 230-12v72H0z" fill="#fff" opacity=".8" />
            <path d="M0 74c70-16 150 6 230-6s110-18 160-6v48H0z" fill="#fff" />
          </svg>
        </>
      )

    case 'leaf':
      return (
        <>
          <Hero art={art} kind="sway" />
          {[0, 1, 2].map((i) => <span key={i} className="sc-gust" style={{ top: `${20 + i * 22}%`, animationDelay: `${-i * 2.6}s` }} />)}
          <svg className="sc-ground" style={{ height: 150 }} viewBox="0 0 390 150" preserveAspectRatio="none" aria-hidden="true">
            {[[40, 70, 34], [100, 60, 26], [300, 64, 36], [356, 76, 24]].map(([x, y, rr], i) => (
              <g key={i} className="sc-tree" style={{ animationDelay: `${-i}s` }}>
                <rect x={x - 4} y={y} width="8" height={150 - y} fill="#7A4E28" />
                <circle cx={x} cy={y} r={rr} fill={i % 2 ? art.hill2 : c} />
              </g>
            ))}
            <path d="M0 96c80-24 160 8 240-6s110-14 150-4v64H0z" fill={art.hill1} />
          </svg>
          <Field n={20} cls="sc-tumble" seed={4} size={[16, 30]} dur={[8, 13]} top={[-10, 0]}>{() => <Sym art={art} />}</Field>
        </>
      )

    case 'star':
      return (
        <>
          <Field n={60} cls="sc-twinkle sc-dot" seed={1} size={[1.5, 3.5]} dur={[1.8, 4.5]} />
          <svg className="sc-constellation" viewBox="0 0 200 120" aria-hidden="true">
            <polyline points="10,80 46,52 80,64 112,26 150,40 186,14" fill="none" stroke={dark ? '#fff' : c} strokeOpacity=".55" strokeWidth="1.2" pathLength="100" />
            {[[10, 80], [46, 52], [80, 64], [112, 26], [150, 40], [186, 14]].map(([x, y], i) => (
              <path key={i} className="sc-cstar" style={{ animationDelay: `${i * 0.4}s` }} d={star4} transform={`translate(${x - 6} ${y - 6}) scale(.5)`} fill={dark ? '#fff' : c} />
            ))}
          </svg>
          <Field n={7} cls="sc-twinkle sc-spin" seed={6} size={[16, 30]} dur={[3, 5]} top={[30, 85]}>{() => <Sym art={art} />}</Field>
          <span className="sc-shoot" style={{ '--sd': '1s', top: '8%', left: '80%' } as CSSProperties} />
          <span className="sc-shoot" style={{ '--sd': '3.5s', top: '30%', left: '55%' } as CSSProperties} />
          <span className="sc-shoot" style={{ '--sd': '6.5s', top: '18%', left: '95%' } as CSSProperties} />
        </>
      )

    case 'rainbow':
      return (
        <>
          <svg className="sc-rainbow" viewBox="0 0 300 160" aria-hidden="true">
            {['#F27D8E', '#FF9A6B', '#FFD45C', '#7CCB6B', '#6FB8F0', '#9B7BE8'].map((col, i) => (
              <path key={col} d={`M${20 + i * 12} 160a${130 - i * 12} ${130 - i * 12} 0 0 1 ${260 - i * 24} 0`} stroke={col} strokeWidth="12" fill="none" />
            ))}
          </svg>
          <Cloud className="sc-cloud sc-cloud--bob sc-cloud--l" />
          <Cloud className="sc-cloud sc-cloud--bob sc-cloud--r" />
          <Field n={30} cls="sc-confetti" seed={3} size={[6, 10]} dur={[5, 9]} top={[-10, 0]}>
            {(i) => <i style={{ background: ['#F27D8E', '#FFD45C', '#7CCB6B', '#6FB8F0', '#9B7BE8'][i % 5] }} />}
          </Field>
          <Hills art={art} height={90} />
        </>
      )

    case 'pine': {
      const pines = (h: number, n: number) =>
        Array.from({ length: n }, (_, i) => {
          const x = (i * 800) / n
          const hh = h * (0.7 + r(i, h) * 0.5)
          return `M${x} 120l${16} -${hh} ${16} ${hh}z`
        }).join('')
      return (
        <>
          <svg className="sc-mountains" viewBox="0 0 390 140" preserveAspectRatio="none" aria-hidden="true"><path d="M0 140L70 40l50 50 60-70 80 90 50-40 80 70z" fill="#fff" opacity=".45" /></svg>
          <Hero art={art} kind="sway" />
          <span className="sc-fog" style={{ top: '48%' }} />
          <span className="sc-fog sc-fog--b" style={{ top: '62%' }} />
          {[0, 1, 2].map((i) => (
            <span key={i} className="sc-bird" style={{ '--fy': `${12 + i * 9}%`, '--fd': `${14 + i * 3}s`, '--fdl': `${-i * 4}s` } as CSSProperties}>
              <svg viewBox="0 0 24 10" aria-hidden="true"><path className="sc-bird__w" d="M0 8Q6 0 12 7Q18 0 24 8" stroke="#3A4A3E" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
            </span>
          ))}
          <svg className="sc-pines sc-pines--far" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true"><path d={pines(70, 26)} fill={art.hill1} opacity=".7" /></svg>
          <svg className="sc-pines" viewBox="0 0 800 120" preserveAspectRatio="none" aria-hidden="true"><path d={pines(100, 20)} fill={c} /></svg>
        </>
      )
    }

    case 'cactus':
      return (
        <>
          <div className="sc-dusksun" style={{ background: `radial-gradient(circle, #FFF1C8 0, #FFD07A 35%, ${art.hill1} 58%, transparent 70%)` }} />
          {[0, 1, 2, 3].map((i) => <span key={i} className="sc-heat" style={{ left: `${10 + i * 22}%`, animationDelay: `${-i * 1.3}s` }} />)}
          <svg className="sc-ground" style={{ height: 200 }} viewBox="0 0 390 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 90c90-40 170-20 240 0s110 10 150-10v120H0z" fill={art.hill1} opacity=".7" />
            <path d="M0 130c70-30 160-10 230 4s120 4 160-10v76H0z" fill={art.hill2} />
          </svg>
          {[[14, 70, 46], [80, 64, 58], [58, 76, 30]].map(([x, b, s], i) => (
            <span key={i} className="sc-cactus" style={{ left: `${x}%`, bottom: `${200 - b * 2}px`, width: s, height: s }}><Sym art={art} /></span>
          ))}
          <span className="sc-weed-roll">
            <svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="#A8794A" strokeWidth="2"><circle cx="20" cy="20" r="16" /><path d="M6 14q14 10 28 0M8 28q12-12 24 0M14 6q4 16 12 28M26 6q-8 14-12 28" /></g></svg>
          </span>
        </>
      )

    case 'drop':
      return (
        <>
          <Cloud className="sc-cloud sc-cloud--dark sc-cloud--a" fill={dark ? '#4A5873' : '#9FB1C9'} />
          <Cloud className="sc-cloud sc-cloud--dark sc-cloud--b" fill={dark ? '#3E4B66' : '#B6C6DB'} />
          <div className="sc-raincloud">
            <Cloud fill={dark ? '#5A6886' : '#8FA3BF'} />
            <Field n={10} cls="sc-rain sc-rain--short" seed={9} size={[1, 2]} dur={[0.5, 0.8]} top={[55, 60]} left={[15, 85]} />
          </div>
          <span className="sc-flash" />
          <Field n={46} cls="sc-rain" seed={1} size={[1, 2]} dur={[0.7, 1.1]} top={[-20, 0]} />
          <Field n={10} cls="sc-glassdrop" seed={7} size={[7, 12]} dur={[7, 12]} top={[5, 60]} />
          <Hills art={art} height={80} />
          <Field n={7} cls="sc-ripple" seed={3} size={[30, 50]} dur={[2, 3]} top={[90, 96]} />
        </>
      )

    case 'planet':
      return (
        <>
          <Field n={44} cls="sc-warp" seed={2} size={[2, 3.5]} dur={[3, 6]} top={[45, 46]} left={[49, 50]} />
          <Field n={30} cls="sc-twinkle sc-dot" seed={5} size={[1.5, 3]} dur={[2, 4]} />
          <div className="sc-planet">
            <Sym art={art} />
            <span className="sc-orbit"><i /></span>
          </div>
          <span className="sc-rocket">
            <svg viewBox="0 0 40 70" aria-hidden="true">
              <path className="sc-flame" d="M14 54q6 18 12 0z" fill="#FFB547" />
              <path d="M20 2c10 10 12 26 10 44H10C8 28 10 12 20 2z" fill="#F3F1FA" />
              <circle cx="20" cy="22" r="5" fill="#6FB8F0" stroke="#3A4080" strokeWidth="2" />
              <path d="M10 34L2 48h9zM30 34l8 14h-9z" fill="#F27D8E" />
            </svg>
          </span>
        </>
      )

    case 'mushroom':
      return (
        <>
          <Hero art={art} kind="bounce" />
          <Field n={22} cls="sc-spore" seed={3} size={[4, 9]} dur={[7, 13]} top={[40, 100]} />
          <Hills art={art} height={110} />
          {[[8, 40], [26, 30], [70, 46], [88, 32], [52, 24]].map(([x, s], i) => (
            <span key={i} className="sc-shroom" style={{ left: `${x}%`, width: s, height: s, animationDelay: `${-i * 0.5}s` }}><Sym art={art} /></span>
          ))}
          <Field n={10} cls="sc-firefly" seed={8} size={[4, 7]} dur={[5, 9]} top={[45, 85]} />
        </>
      )

    case 'lemon':
      return (
        <>
          <Hero art={art} kind="spin" />
          <Field n={36} cls="sc-fizz" seed={1} size={[4, 11]} dur={[3, 6]} top={[80, 110]} />
          {[[12, 30, 54], [72, 18, 46], [40, 58, 60], [84, 66, 40]].map(([x, y, s], i) => (
            <span key={i} className="sc-slice" style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${-i * 2}s` }}><Sym art={art} /></span>
          ))}
          {[[24, 44], [62, 36], [50, 78]].map(([x, y], i) => <span key={i} className="sc-ice" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-i * 1.4}s` }} />)}
        </>
      )

    case 'cloud':
      return (
        <>
          <span className="sc-balloon">
            <svg viewBox="0 0 40 60" aria-hidden="true">
              <path d="M20 2C8 2 2 12 2 20c0 10 10 18 14 24h8c4-6 14-14 14-24 0-8-6-18-18-18z" fill={art.hill1 === '#FFFFFF' ? '#F27D8E' : art.hill1} />
              <path d="M20 2c-5 6-6 26-4 42M20 2c5 6 6 26 4 42" stroke="#fff" strokeOpacity=".6" strokeWidth="2" fill="none" />
              <path d="M16 44l1 8M24 44l-1 8" stroke="#7A4E28" strokeWidth="1.5" />
              <rect x="15" y="51" width="10" height="7" rx="2" fill="#A8794A" />
            </svg>
          </span>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Cloud key={i} className={`sc-cloud sc-cloud--layer sc-cloud--l${i % 3}`} style={{ top: `${8 + i * 13}%`, animationDelay: `${-i * 7}s` } as CSSProperties} fill={i % 3 === 2 ? art.hill2 : '#fff'} />
          ))}
          <svg className="sc-ground" style={{ height: 90 }} viewBox="0 0 390 90" preserveAspectRatio="none" aria-hidden="true">
            <path d={`M0 90V40${Array.from({ length: 8 }, () => `a26 22 0 0 1 ${48.75} 0`).join('')}V90z`} fill="#fff" />
          </svg>
        </>
      )

    case 'aurora':
      return (
        <>
          <Field n={40} cls="sc-twinkle sc-dot" seed={4} size={[1.5, 3]} dur={[2, 4]} top={[0, 60]} />
          <span className="sc-aurora" />
          <span className="sc-aurora sc-aurora--b" />
          <span className="sc-aurora sc-aurora--c" />
          <svg className="sc-ground" style={{ height: 170 }} viewBox="0 0 390 170" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 170V90l60-50 50 40 70-70 80 80 50-40 80 60v60z" fill={art.hill1} />
            <path d="M60 40l-14 12 10 2 6-6 8 8 10-4zM180 10l-18 18 12 0 8-8 10 10 12-4zM310 50l-12 10 10 0 4-4 8 6z" fill="#fff" opacity=".9" />
            <path d="M0 170v-40c90-20 200 10 390-10v50z" fill={art.hill2} />
          </svg>
        </>
      )
  }
}
