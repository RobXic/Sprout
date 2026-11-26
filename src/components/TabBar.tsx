import { useLocation, useNavigate } from 'react-router-dom'
import { useToast } from './Toast'

type Tab = 'home' | 'shop' | 'draw' | 'ranks' | 'profile'

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'draw', label: 'Draw' },
  { id: 'ranks', label: 'Ranks' },
  { id: 'profile', label: 'Profile' },
]

const ROUTES: Partial<Record<Tab, string>> = { home: '/home', shop: '/shop', draw: '/draw', ranks: '/ranks', profile: '/profile' }

/** Bottom navigation between the app's main screens. */
export default function TabBar({ active, onDraw }: { active: Tab; onDraw?: () => void }) {
  const toast = useToast()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  return (
    <nav className="tabbar" aria-label="Main">
      <span className="tabbar__deco" aria-hidden="true" />
      {TABS.map((t) => {
        const current = t.id === active
        const go = () => {
          const route = ROUTES[t.id]
          // Switching tabs replaces the history entry, like a phone's tab bar.
          if (route) return pathname !== route && navigate(route, { replace: true })
          if (t.id === 'draw' && onDraw) return onDraw()
          toast(`${t.label} is coming soon!`)
        }
        return (
          <button key={t.id} type="button" className={`tab tab--${t.id} ${current ? 'is-active' : ''}`} aria-current={current ? 'page' : undefined} onClick={go}>
            <span className="tab__icon"><TabIcon id={t.id} active={current} /></span>
            <span className="tab__label">{t.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

function TabIcon({ id, active }: { id: Tab; active: boolean }) {
  const p = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
  switch (id) {
    case 'home':
      return (
        <svg {...p}>
          <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5h-6v5.5H5.5A1.5 1.5 0 0 1 4 19z" fill={active ? 'currentColor' : 'none'} />
        </svg>
      )
    case 'shop':
      return (
        <svg {...p}>
          <rect x="4" y="8" width="16" height="12.5" rx="3" />
          <path d="M8.5 8V7a3.5 3.5 0 0 1 7 0v1" />
        </svg>
      )
    case 'draw':
      return (
        <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
          <rect x="4" y="7" width="13" height="18" rx="3" transform="rotate(-14 10 16)" fill="#2F6B1C" stroke="#1F4D12" strokeWidth="1.6" />
          <rect x="11" y="5" width="14" height="19" rx="3" transform="rotate(8 18 14)" fill="#F4FFD6" stroke="#1F4D12" strokeWidth="1.8" />
          <path d="M18.4 9.5q0 4.3 3.2 4.3-3.2 0-3.2 4.3 0-4.3-3.2-4.3 3.2 0 3.2-4.3z" transform="rotate(8 18 14)" fill="#2F6B1C" />
        </svg>
      )
    case 'ranks':
      return (
        <svg {...p}>
          <path d="M8 4h8v5a4 4 0 0 1-8 0z" />
          <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v3.5M8.5 20h7M10 16.5h4l.5 3.5h-5z" />
        </svg>
      )
    case 'profile':
      return (
        <svg {...p}>
          <circle cx="12" cy="8.5" r="4" />
          <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
        </svg>
      )
  }
}
