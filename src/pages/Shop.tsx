import FreezeCard from '../components/FreezeCard'
import { useNavigate } from 'react-router-dom'
import TabBar from '../components/TabBar'
import ShopCard, { BloomIcon } from '../components/ShopCard'
import SeedsChip from '../components/SeedsChip'
import { Mascot, Sparkle } from '../components/Illustrations'
import { ACCESSORIES } from '../components/ShopArtCosmetic'
import { useStuck } from '../components/useStuck'
import { SHOP_CATEGORIES, itemsIn, type ShopCategory } from '../components/shopData'

// Sections whose mock shows a line under the heading.
const WITH_SUB: ShopCategory[] = ['courses', 'widgets']

export default function Shop() {
  const navigate = useNavigate()
  const [sentinel, stuck] = useStuck()

  const jumpTo = (id: ShopCategory) => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`shop-${id}`)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }

  return (
    <>
      <main className="screen home shop">
        <div ref={sentinel} className="home__sentinel" aria-hidden="true" />
        <header className={`home__top ${stuck ? 'is-stuck' : ''}`}>
          <h1 className="shop__title">Shop</h1>
          <SeedsChip />
        </header>

        <section className="bloom" aria-labelledby="bloom-title">
          <div className="bloom__text">
            <h2 id="bloom-title" className="bloom__title">Sprout Bloom</h2>
            <p className="bloom__sub">Shop exclusive courses, themes, and widgets with membership.</p>
            <button type="button" className="bloom__btn" onClick={() => navigate('/bloom')}>
              <BloomIcon /> Explore Bloom
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
          <BloomArt />
        </section>

        <FreezeCard />

        <nav className="shop-chips" aria-label="Shop sections">
          {SHOP_CATEGORIES.map((c) => (
            <button key={c.id} type="button" className="shop-chip" onClick={() => jumpTo(c.id)}>{c.chip}</button>
          ))}
        </nav>

        {SHOP_CATEGORIES.map((c) => (
          <section key={c.id} id={`shop-${c.id}`} className="shop-section" aria-labelledby={`shop-${c.id}-title`}>
            <div className="shop-section__head">
              <h2 id={`shop-${c.id}-title`} className="shop-section__title">{c.title}</h2>
              <button type="button" className="explore" onClick={() => navigate(`/shop/${c.id}`)} aria-label={`Explore more ${c.noun}`}>
                Explore More <Chevron />
              </button>
            </div>
            {WITH_SUB.includes(c.id) && <p className="shop-section__sub">{c.sub}</p>}
            <div className="shop-grid">
              {itemsIn(c.id).slice(0, 2).map((item) => <ShopCard key={item.id} item={item} />)}
            </div>
          </section>
        ))}
      </main>
      <TabBar active="shop" />
    </>
  )
}

export function Chevron() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7" />
    </svg>
  )
}

/** Sprout in a flower crown, for the Bloom banner. */
function BloomArt() {
  const box = { x: 32, y: 14, width: 78 }
  return (
    <svg className="bloom__art" viewBox="0 0 140 110" aria-hidden="true">
      <ellipse cx="72" cy="100" rx="44" ry="7" fill="#D9CCF7" />
      <Sparkle x={14} y={70} r={8} delay={0} />
      <Sparkle x={126} y={84} r={6} delay={0.8} />
      <path className="twinkle" style={{ transformOrigin: '122px 24px' }} d="M122 14q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10z" fill="#FFC72C" stroke="#EE9B16" strokeWidth="1.4" />
      <g className="bloom__buddy">
        <Mascot mood="excited" x={box.x} y={box.y} width={box.width} />
        <svg x={box.x} y={box.y} width={box.width} height={(box.width * 230) / 200} viewBox="0 0 200 230" overflow="visible">
          {ACCESSORIES.flowercrown}
        </svg>
      </g>
    </svg>
  )
}
