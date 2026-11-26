import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import TabBar from '../components/TabBar'
import BackButton from '../components/BackButton'
import ShopCard from '../components/ShopCard'
import SeedsChip from '../components/SeedsChip'
import { useStuck } from '../components/useStuck'
import { useProfile } from '../components/Profile'
import { useToast } from '../components/Toast'
import { themeById } from '../components/themes'
import { SHOP_CATEGORIES, itemsIn } from '../components/shopData'

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'seeds', label: 'With Seeds' },
  { id: 'bloom', label: 'Bloom' },
  { id: 'owned', label: 'Owned' },
] as const
type Filter = (typeof FILTERS)[number]['id']

/** "Explore More": every item in one Shop category. */
export default function ShopCategoryPage() {
  const { category } = useParams()
  const meta = SHOP_CATEGORIES.find((c) => c.id === category)
  const { profile, update } = useProfile()
  const toast = useToast()
  const applied = themeById(profile.theme)
  const [filter, setFilter] = useState<Filter>('all')
  const [sentinel, stuck] = useStuck()
  if (!meta) return <Navigate to="/shop" replace />

  const all = itemsIn(meta.id)
  const shown = all.filter((i) =>
    filter === 'seeds' ? !i.bloom : filter === 'bloom' ? i.bloom : filter === 'owned' ? profile.owned.includes(i.id) : true,
  )

  return (
    <>
      <main className="screen home shop shop-list">
        <div ref={sentinel} className="home__sentinel" aria-hidden="true" />
        <header className={`home__top shop-list__top ${stuck ? 'is-stuck' : ''}`}>
          <BackButton fallback="/shop" />
          <p className="shop-list__mini" aria-hidden={!stuck}>{meta.title}</p>
          <SeedsChip />
        </header>

        <h1 className="shop-list__title">{meta.title}</h1>
        <p className="shop-section__sub">{meta.sub}</p>
        {meta.id === 'themes' && (
          <div className="theme-bar">
            <span>
              Theme in use: <strong>{applied ? applied.title : 'Sprout (default)'}</strong>
            </span>
            {applied && (
              <button
                type="button"
                className="link link--strong"
                onClick={() => {
                  update({ theme: undefined })
                  toast('Back to the default Sprout theme')
                }}
              >
                Use default
              </button>
            )}
          </div>
        )}

        <div className="shop-filters" role="group" aria-label="Filter">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" className={`shop-chip ${filter === f.id ? 'is-on' : ''}`} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
              {f.label}
            </button>
          ))}
        </div>
        <p className="shop-list__count" role="status">
          {shown.length} {shown.length === 1 ? meta.noun.replace(/s$/, '') : meta.noun}
        </p>

        {shown.length ? (
          <div className="shop-grid">
            {shown.map((item) => <ShopCard key={item.id} item={item} />)}
          </div>
        ) : (
          <p className="shop-empty">Nothing here yet. Buy something with your Seeds and it’ll show up here.</p>
        )}
      </main>
      <TabBar active="shop" />
    </>
  )
}
