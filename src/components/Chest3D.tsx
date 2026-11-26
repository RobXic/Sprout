import type { CSSProperties, Ref } from 'react'
import { BigChest, CHEST_COLORS } from './Illustrations'
import type { Rarity } from './chests'

/*
 * The Seed Chest as a real 3D object, so it can spin all the way round:
 * the illustrated front, a back, two side faces, and thin slices in between
 * that give it solid thickness from any angle. Sizes use container units (cqw)
 * so the depth scales with the chest.
 */

const DEPTH = 30 // cqw (the chest's drawing is 100cqw wide)
const SLICES = 34 // more, thinner layers: smooth sides instead of steps
/** How far each layer is pulled in near the front and back, so the edges curve like a rounded box. */
const ROUND = 0.4 // share of the depth (at each end) that curves
const INSET = 0.075 // how much smaller the very front and back are
const scaleAt = (u: number) => {
  const a = Math.abs(u)
  if (a <= 1 - ROUND) return 1
  const d = (a - (1 - ROUND)) / ROUND
  return 1 - INSET * (1 - Math.sqrt(1 - d * d))
}
const SIDE = DEPTH * 0.86 // side panels cover the straight middle of the depth, inside the rounded ends
const LID = 'M36 92 V66 C36 40 54 30 80 30 H120 C146 30 164 40 164 66 V92 Z'

/** Mix a hex colour toward black (f < 0) or white (f > 0). */
function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16)
  const t = f < 0 ? 0 : 255
  const k = Math.abs(f)
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (t - v) * k))
  return `rgb(${c.join(',')})`
}

/** One thin cross-section of the chest (the same outline as the front, in flat side colours). */
function Slice({ rarity, open, back, u = 0, lidless }: { rarity: Rarity; open?: boolean; back?: boolean; u?: number; lidless?: boolean }) {
  const c = CHEST_COLORS[rarity]
  // lighter near the front and back (the rounded edge catching light), darker along the sides
  const f = back ? -0.05 : -0.08 - 0.14 * (1 - Math.abs(u))
  const stroke = back ? { stroke: c.dark, strokeWidth: 3, strokeLinejoin: 'round' as const } : {}
  return (
    <svg className={`big-chest big-chest--slice ${open ? 'is-open' : ''}`} viewBox="0 0 200 180" overflow="visible" aria-hidden="true">
      <rect x="36" y="90" width="128" height="62" rx="18" fill={shade(c.body, f)} {...stroke} />
      {!lidless && (
        <g className="big-chest__lid">
          <path d={LID} fill={shade(c.lid, f)} {...stroke} />
        </g>
      )}
      <rect x={back ? 31 : 36} y="84.5" width={back ? 138 : 128} height="14" rx="7" fill={shade(c.band, f)} {...(back ? { stroke: c.bandDark, strokeWidth: 3 } : {})} />
      {/* open and lidless: looking down into the chest you see its dark inside */}
      {lidless && !back && <rect x="42" y="82" width="116" height="6" rx="3" fill={shade(c.dark, -0.35)} />}
    </svg>
  )
}

/**
 * A side of the chest, covering only the straight part of the side: the body's corners (top and
 * bottom) and the lid's dome curve inward, and the layers draw those, so nothing pokes out.
 */
function Side({ rarity, lidless }: { rarity: Rarity; lidless?: boolean }) {
  const c = CHEST_COLORS[rarity]
  const w = (SIDE / DEPTH) * 60
  return (
    <svg className="big-chest big-chest--side" viewBox={`0 0 ${w} 180`} preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="96" width={w} height="39" rx="9" fill={shade(c.body, -0.22)} />
      <rect x={w / 2 - 11} y="112" width="22" height="9" rx="4.5" fill={shade(c.band, -0.32)} />
      {!lidless && (
        <g className="big-chest__lid">
          <rect x="0" y="68" width={w} height="24" rx="7" fill={shade(c.lid, -0.22)} />
        </g>
      )}
      <rect x="0" y="85" width={w} height="13" rx="6.5" fill={shade(c.band, -0.22)} />
    </svg>
  )
}

/** The open lid, upright on its back hinge: a solid slab whose front shows the lid's dark, glowing inside. */
const LID_UP = 'M36 88 V48 C36 31 50 22 68 22 H132 C150 22 164 31 164 48 V88 Z'
function LidUp({ rarity }: { rarity: Rarity }) {
  const c = CHEST_COLORS[rarity]
  const zs = [-DEPTH / 2, -DEPTH / 2 + 2, -DEPTH / 2 + 4, -DEPTH / 2 + 6, -DEPTH / 2 + 7.5]
  return (
    <div className="chest3d__lidup" style={{ '--hz': -DEPTH / 2 } as CSSProperties}>
      {zs.map((z, i) => {
        const inner = i === zs.length - 1
        const outer = i === 0
        return (
          <div key={i} className="chest3d__layer" style={{ '--z': z, '--s': 0.97 } as CSSProperties}>
            <svg className="big-chest" viewBox="0 0 200 180" overflow="visible" aria-hidden="true">
              {inner && (
                <defs>
                  <linearGradient id={`lidglow-${rarity}`} x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0" stopColor="#FFE9A8" stopOpacity=".75" />
                    <stop offset=".6" stopColor="#FFE9A8" stopOpacity="0" />
                  </linearGradient>
                </defs>
              )}
              <path d={LID_UP} fill={inner ? shade(c.dark, -0.15) : shade(c.lid, outer ? 0 : -0.18)} stroke={outer || inner ? c.dark : 'none'} strokeWidth="4" strokeLinejoin="round" />
              <path d="M54 26h18v62H54zM128 26h18v62h-18z" fill={inner ? shade(c.band, -0.35) : shade(c.band, outer ? 0 : -0.18)} />
              {inner && <path d={LID_UP} fill={`url(#lidglow-${rarity})`} />}
            </svg>
          </div>
        )
      })}
    </div>
  )
}

export default function Chest3D({ rarity, open, lidUp, spinRef, className = '' }: { rarity: Rarity; open?: boolean; lidUp?: boolean; spinRef?: Ref<HTMLDivElement>; className?: string }) {
  // lidUp: the chest sits open with its lid standing at the back (the reward screen)
  return (
    <div className={`chest3d ${lidUp ? 'chest3d--lidup' : ''} ${className}`}>
      <div className="chest3d__shadow" aria-hidden="true" />
      <div className="chest3d__spin" ref={spinRef}>
        <div className="chest3d__obj">
          <div className="chest3d__jelly">
            <div className="chest3d__layer" style={{ '--z': -DEPTH / 2, '--s': scaleAt(-1) } as CSSProperties}>
              <div className="chest3d__back"><Slice rarity={rarity} open={open} back lidless={lidUp} /></div>
            </div>
            {Array.from({ length: SLICES }, (_, i) => (
              <div key={i} className="chest3d__layer" style={{ '--z': -DEPTH / 2 + ((i + 1) * DEPTH) / (SLICES + 1), '--s': scaleAt(-1 + (2 * (i + 1)) / (SLICES + 1)) } as CSSProperties}>
                <Slice rarity={rarity} open={open} u={-1 + (2 * (i + 1)) / (SLICES + 1)} lidless={lidUp} />
              </div>
            ))}
            <div className="chest3d__side chest3d__side--l" style={{ '--sw': SIDE } as CSSProperties}><Side rarity={rarity} lidless={lidUp} /></div>
            <div className="chest3d__side chest3d__side--r" style={{ '--sw': SIDE } as CSSProperties}><Side rarity={rarity} lidless={lidUp} /></div>
            {lidUp && <LidUp rarity={rarity} />}
            <div className="chest3d__layer chest3d__front" style={{ '--z': DEPTH / 2, '--s': scaleAt(1) } as CSSProperties}>
              <BigChest rarity={rarity} open={open} shadow={false} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
